import { jsPDF } from 'jspdf';

/**
 * Sanitizes characters not supported by standard PDF Type1 Helvetica font
 * (e.g., Unicode arrows or bullets entered via Admin Panel).
 */
function safePdfText(value) {
  return String(value ?? '')
    .replace(/↔/g, '<->')
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/▸/g, '-')
    .replace(/•/g, '*')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
}

/**
 * Dynamically builds the publication-grade executive vector PDF resume
 * directly from the active JSON database (`db`).
 */
export function buildResumePdf(db) {
  if (!db) return null;

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 36;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 40; // Clear margin above running footer
  let y = 122; // Page 1 starts cleanly below the 100pt executive banner

  const profile = db.profile || {};
  const about = db.about || {};
  const skills = db.skills || {};
  const experience = Array.isArray(db.experience) ? db.experience : [];
  const projects = Array.isArray(db.projects) ? db.projects : [];
  const education = Array.isArray(db.education) ? db.education : [];
  const pdfSettings = db.pdfSettings || {};

  function checkBreak(neededHeight) {
    if (y + neededHeight > bottomLimit) {
      doc.addPage();
      y = 52; // Clean breathing room below 28pt running header on pages 2+
      return true;
    }
    return false;
  }

  // =========================================================================
  // PAGE 1 EXECUTIVE TOP BANNER (Height: 100pt)
  // =========================================================================
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, pageWidth, 100, 'F');

  doc.setFillColor(56, 189, 248); // Sky 400 bottom bar
  doc.rect(0, 97, pageWidth, 3, 'F');

  doc.setFillColor(37, 99, 235); // Blue 600 left accent
  doc.rect(0, 0, 5, 97, 'F');

  // Optional Avatar Image in Banner Top-Right
  let headerTextWidth = contentWidth;
  if (profile.avatarImage && pdfSettings.includeAvatar !== false) {
    try {
      const imgFormat = profile.avatarImage.includes('image/png') ? 'PNG' : 'JPEG';
      const imgSize = 64;
      const imgX = pageWidth - marginX - imgSize;
      const imgY = 17;
      doc.setFillColor(30, 41, 59);
      doc.roundedRect(imgX - 2, imgY - 2, imgSize + 4, imgSize + 4, 8, 8, 'F');
      doc.addImage(profile.avatarImage, imgFormat, imgX, imgY, imgSize, imgSize);
      headerTextWidth = contentWidth - imgSize - 16;
    } catch {
      // Gracefully skip unsupported image formats
    }
  }

  // Candidate Name (21pt Bold White)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(21);
  doc.setTextColor(255, 255, 255);
  doc.text(safePdfText(profile.fullName || 'MANOJ KUMAR SHARMA').toUpperCase(), marginX, 35);

  // Designation (11.5pt Bold Cyan)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(56, 189, 248);
  const bannerRole = safePdfText(
    pdfSettings.bannerRole || profile.title || 'SENIOR SOFTWARE ENGINEER & CLOUD ARCHITECT'
  ).toUpperCase();
  doc.text(bannerRole, marginX, 53);

  // Contact line (9pt Crisp White/Slate)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(241, 245, 249);
  const contactStr = safePdfText(
    `Email: ${profile.email || ''}   |   Phone: ${profile.phone || ''}   |   Location: ${
      profile.fullLocation || profile.shortLocation || ''
    }`
  );
  const contactLines = doc.splitTextToSize(contactStr, headerTextWidth);
  doc.text(contactLines[0] || contactStr, marginX, 71);

  // Core Stack Summary Bar (8.6pt Light Cyan)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.6);
  doc.setTextColor(186, 230, 253);
  const stackLine = safePdfText(`Core Stack: ${profile.coreStackSummary || ''}`);
  const stackLines = doc.splitTextToSize(stackLine, headerTextWidth);
  doc.text(stackLines[0] || stackLine, marginX, 85);

  // =========================================================================
  // LAYOUT HELPERS (WITH MATHEMATICAL CLEARANCE AGAINST ALL OVERLAPS)
  // =========================================================================
  function addSectionHeader(title) {
    // Banner height is 22pt (y .. y+22). Text below needs baseline at y + 36
    // so ascenders (~8pt) sit cleanly 6pt BELOW the banner's bottom border.
    checkBreak(52);
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(marginX, y, contentWidth, 22, 3, 3, 'F');

    doc.setFillColor(37, 99, 235);
    doc.roundedRect(marginX, y, 4, 22, 2, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(title).toUpperCase(), marginX + 12, y + 14.5);

    y += 37; // 22pt box + 15pt clear whitespace before next text baseline
  }

  function addBullet(bulletText, indent = 14) {
    if (!bulletText) return;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(safePdfText(bulletText), contentWidth - indent - 6);
    const lineH = 11.2;
    checkBreak(lines.length * lineH + 3);

    doc.setFillColor(37, 99, 235);
    doc.circle(marginX + indent - 6, y - 2.8, 1.7, 'F');

    doc.text(lines, marginX + indent, y);
    y += lines.length * lineH + 2.5;
  }

  function addCompanyHeader(companyName, durationText, roleText, clientText, showDivider = false) {
    checkBreak(58);
    if (showDivider) {
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.6);
      doc.line(marginX, y - 6, marginX + contentWidth, y - 6);
      y += 4;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(companyName), marginX, y);

    if (durationText) {
      const dur = safePdfText(durationText);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.4);
      const pillW = doc.getTextWidth(dur) + 16;
      const pillX = marginX + contentWidth - pillW;
      doc.setFillColor(239, 246, 255);
      doc.setDrawColor(191, 219, 254);
      doc.setLineWidth(0.6);
      doc.roundedRect(pillX, y - 10.5, pillW, 15, 3, 3, 'FD');

      doc.setTextColor(29, 78, 216);
      doc.text(dur, pillX + pillW / 2, y - 0.3, { align: 'center' });
    }
    y += 14;

    if (roleText) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.2);
      doc.setTextColor(37, 99, 235);
      doc.text(safePdfText(roleText), marginX, y);
      y += 12;
    }

    if (clientText) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.6);
      doc.setTextColor(100, 116, 139);
      doc.text(safePdfText(clientText), marginX, y);
      y += 14; // Clean gap below italic client line
    } else {
      y += 4;
    }
  }

  function addProjectHeader(projTitle, projDates, projTech) {
    checkBreak(48);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.6);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(projTitle), marginX + 6, y);

    if (projDates) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.4);
      doc.setTextColor(71, 85, 105);
      doc.text(safePdfText(projDates), marginX + contentWidth, y, { align: 'right' });
    }
    y += 13;

    if (projTech) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.1);
      const techLines = doc.splitTextToSize(safePdfText('TECH: ' + projTech), contentWidth - 20);
      const techLineH = 10.5;
      const boxHeight = techLines.length * techLineH + 6;
      const boxTop = y - 9.5;
      const boxBottom = boxTop + boxHeight;

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.roundedRect(marginX + 6, boxTop, contentWidth - 6, boxHeight, 2, 2, 'FD');

      doc.setTextColor(30, 64, 175);
      doc.text(techLines, marginX + 11, y);

      // Start next text baseline cleanly 12pt below boxBottom so bullet markers never touch box
      y = boxBottom + 12;
    } else {
      y += 3;
    }
  }

  // =========================================================================
  // 1. PROFESSIONAL SUMMARY
  // =========================================================================
  addSectionHeader('Professional Summary');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.1);
  doc.setTextColor(51, 65, 85);
  const sumText = safePdfText(
    about.pdfSummary || (Array.isArray(about.paragraphs) ? about.paragraphs.join(' ') : '')
  );
  const sumLines = doc.splitTextToSize(sumText, contentWidth);
  checkBreak(sumLines.length * 12 + 8);
  doc.text(sumLines, marginX, y);
  y += sumLines.length * 12 + 10;

  // =========================================================================
  // 2. TECHNICAL EXPERTISE & CORE COMPETENCIES
  // =========================================================================
  addSectionHeader('Technical Expertise & Core Competencies');
  const skillsData = Array.isArray(skills.pdfSkills) ? skills.pdfSkills : [];
  skillsData.forEach((sk) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.0);
    doc.setTextColor(15, 23, 42);
    const itemLines = doc.splitTextToSize(safePdfText(sk.list || ''), contentWidth - 138);
    checkBreak(itemLines.length * 12.2 + 4);
    doc.text(safePdfText(sk.category || ''), marginX + 4, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(itemLines, marginX + 138, y);
    y += Math.max(itemLines.length * 12.2, 14) + 3;
  });
  y += 8;

  // =========================================================================
  // 3. WORK EXPERIENCE & FLAGSHIP PROJECTS
  // =========================================================================
  addSectionHeader('Work Experience & Flagship Projects');

  const assignedProjIds = new Set();

  experience.forEach((exp, expIndex) => {
    addCompanyHeader(
      exp.pdfHeader || `${exp.company} — ${exp.role}`,
      exp.pdfDuration || exp.year,
      exp.pdfRole || exp.role,
      exp.pdfClient || '',
      expIndex > 0
    );

    if (Array.isArray(exp.bullets) && exp.bullets.length > 0) {
      exp.bullets.forEach((b) => addBullet(b));
      y += 2;
    }

    const companyProjects = projects.filter((p) => p.companyId === exp.id);
    companyProjects.forEach((proj, pIdx) => {
      assignedProjIds.add(proj.id);
      const techText =
        proj.pdfTech ||
        `${(proj.stack || []).join(', ')}${proj.team ? ` · ${proj.team}` : ''}`;
      addProjectHeader(
        proj.pdfTitle || `Project ${proj.num || pIdx + 1}: ${proj.title}`,
        proj.period,
        techText
      );
      const bulletsToPrint = Array.isArray(proj.bullets) ? proj.bullets : [];
      bulletsToPrint.forEach((b) => addBullet(b));
      y += 4;
    });

    if (expIndex < experience.length - 1) {
      y += 6;
    }
  });

  // Unassigned projects added via Admin
  const unassigned = projects.filter((p) => !assignedProjIds.has(p.id));
  if (unassigned.length > 0) {
    addCompanyHeader('Additional Projects & Consulting', '', 'Independent / Featured Deliveries', '', true);
    unassigned.forEach((proj, idx) => {
      const techText =
        proj.pdfTech ||
        `${(proj.stack || []).join(', ')}${proj.team ? ` · ${proj.team}` : ''}`;
      addProjectHeader(proj.pdfTitle || `Project ${idx + 1}: ${proj.title}`, proj.period, techText);
      (proj.bullets || []).forEach((b) => addBullet(b));
      y += 4;
    });
  }
  y += 8;

  // =========================================================================
  // 4. ACADEMIC CREDENTIALS
  // =========================================================================
  addSectionHeader('Academic Credentials');
  education.forEach((edu, idx) => {
    checkBreak(38);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(edu.degree || ''), marginX + 2, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(29, 78, 216);
    const metaRight = safePdfText(`Year: ${edu.year || ''}${edu.score ? ` · ${edu.score}` : ''}`);
    doc.text(metaRight, marginX + contentWidth, y, { align: 'right' });
    y += 14;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.0);
    doc.setTextColor(71, 85, 105);
    doc.text(safePdfText(edu.institution || ''), marginX + 2, y);
    y += idx < education.length - 1 ? 18 : 10;
  });

  // =========================================================================
  // RUNNING HEADERS (PAGE 2+) & FOOTERS (ALL PAGES)
  // =========================================================================
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    if (i > 1) {
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pageWidth, 28, 'F');

      doc.setFillColor(56, 189, 248);
      doc.rect(0, 26.5, pageWidth, 1.5, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(255, 255, 255);
      doc.text(safePdfText(profile.fullName || 'MANOJ KUMAR SHARMA').toUpperCase(), marginX, 18);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.0);
      doc.setTextColor(56, 189, 248);
      doc.text(safePdfText(profile.title || 'Sr. Software Engineer & Cloud Architect'), 175, 18);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(203, 213, 225);
      doc.text(
        safePdfText(`${profile.email || ''}  |  ${profile.phone || ''}`),
        marginX + contentWidth,
        18,
        { align: 'right' }
      );
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.6);
    doc.line(marginX, pageHeight - 24, marginX + contentWidth, pageHeight - 24);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      safePdfText(pdfSettings.footerText || `${profile.fullName} · ${profile.title} · Official CV`),
      marginX,
      pageHeight - 12
    );

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Page ${i} of ${totalPages}`, marginX + contentWidth, pageHeight - 12, { align: 'right' });
  }

  return doc;
}

export function openResumePdfInNewTab(db) {
  const doc = buildResumePdf(db);
  if (!doc) return false;
  const blob = doc.output('blob');
  const blobUrl = URL.createObjectURL(blob);
  window.open(blobUrl, '_blank');
  return true;
}

export function downloadResumePdf(db, customName = null) {
  const doc = buildResumePdf(db);
  if (!doc) return null;

  const defaultBase = (db?.profile?.resumeFileName || 'Manoj_Kumar_Sharma_Sr_Software_Engineer_Resume.pdf').replace(/\.pdf$/i, '');
  const chosen = customName ? customName.trim().replace(/[^a-zA-Z0-9_\-\s]/g, '').replace(/\s+/g, '_') : defaultBase;
  const finalFilename = `${chosen || defaultBase}.pdf`;
  doc.save(finalFilename);
  return finalFilename;
}
