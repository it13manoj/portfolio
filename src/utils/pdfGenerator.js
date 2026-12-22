import { jsPDF } from 'jspdf';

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
  let y = 120;

  const profile = db.profile || {};
  const about = db.about || {};
  const skills = db.skills || {};
  const experience = Array.isArray(db.experience) ? db.experience : [];
  const projects = Array.isArray(db.projects) ? db.projects : [];
  const education = Array.isArray(db.education) ? db.education : [];
  const pdfSettings = db.pdfSettings || {};

  function checkBreak(neededHeight) {
    if (y + neededHeight > pageHeight - 38) {
      doc.addPage();
      y = 54;
      return true;
    }
    return false;
  }

  // Page 1 Executive Top Banner (Height: 100pt)
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 100, 'F');

  doc.setFillColor(56, 189, 248);
  doc.rect(0, 97, pageWidth, 3, 'F');

  doc.setFillColor(37, 99, 235);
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
      // Ignore invalid image format in PDF gracefully
    }
  }

  // Candidate Name (22pt Bold White)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text((profile.fullName || 'MANOJ KUMAR SHARMA').toUpperCase(), marginX, 36);

  // Designation (12pt Bold Cyan)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(56, 189, 248);
  const bannerRole = (pdfSettings.bannerRole || profile.title || 'SENIOR SOFTWARE ENGINEER & CLOUD ARCHITECT').toUpperCase();
  doc.text(bannerRole, marginX, 55);

  // Contact line (9.5pt Crisp White/Slate)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  doc.setTextColor(241, 245, 249);
  const contactStr = `Email: ${profile.email || ''}  |  Phone: ${profile.phone || ''}  |  Location: ${profile.fullLocation || profile.shortLocation || ''}`;
  const contactLines = doc.splitTextToSize(contactStr, headerTextWidth);
  doc.text(contactLines[0] || contactStr, marginX, 72);

  // Core Stack Summary Bar (9.0pt Light Cyan)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(186, 230, 253);
  const stackLine = `Core Stack: ${profile.coreStackSummary || ''}`;
  const stackLines = doc.splitTextToSize(stackLine, headerTextWidth);
  doc.text(stackLines[0] || stackLine, marginX, 86);

  function addSectionHeader(title) {
    checkBreak(42);
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(marginX, y, contentWidth, 22, 3, 3, 'F');

    doc.setFillColor(37, 99, 235);
    doc.roundedRect(marginX, y, 4, 22, 2, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(String(title || '').toUpperCase(), marginX + 12, y + 15);
    y += 27;
  }

  function addBullet(bulletText, indent = 14) {
    if (!bulletText) return;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(String(bulletText), contentWidth - indent - 6);
    checkBreak(lines.length * 11.6 + 2.5);

    doc.setFillColor(37, 99, 235);
    doc.circle(marginX + indent - 6, y - 3, 1.8, 'F');

    doc.text(lines, marginX + indent, y);
    y += lines.length * 11.6 + 2.5;
  }

  function addCompanyHeader(companyName, durationText, roleText, clientText) {
    checkBreak(54);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(companyName || '', marginX, y);

    if (durationText) {
      const pillW = doc.getTextWidth(durationText) + 16;
      const pillX = marginX + contentWidth - pillW;
      doc.setFillColor(239, 246, 255);
      doc.setDrawColor(191, 219, 254);
      doc.setLineWidth(0.6);
      doc.roundedRect(pillX, y - 11, pillW, 16, 3, 3, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(29, 78, 216);
      doc.text(durationText, pillX + pillW / 2, y, { align: 'center' });
    }
    y += 15;

    if (roleText) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.8);
      doc.setTextColor(37, 99, 235);
      doc.text(roleText, marginX, y);
      y += 13;
    }

    if (clientText) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9.0);
      doc.setTextColor(100, 116, 139);
      doc.text(clientText, marginX, y);
      y += 13;
    }
  }

  function addProjectHeader(projTitle, projDates, projTech) {
    checkBreak(44);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(15, 23, 42);
    doc.text(projTitle || '', marginX + 6, y);

    if (projDates) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(71, 85, 105);
      doc.text(projDates, marginX + contentWidth, y, { align: 'right' });
    }
    y += 14;

    if (projTech) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      const techLines = doc.splitTextToSize('TECH: ' + projTech, contentWidth - 18);
      const boxHeight = techLines.length * 12 + 6;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.roundedRect(marginX + 6, y - 9, contentWidth - 6, boxHeight, 2, 2, 'FD');

      doc.setTextColor(30, 64, 175);
      doc.text(techLines, marginX + 10, y);
      y += boxHeight + 5;
    }
  }

  // --- SECTION: PROFESSIONAL SUMMARY ---
  addSectionHeader('Professional Summary');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const sumText = about.pdfSummary || (Array.isArray(about.paragraphs) ? about.paragraphs.join(' ') : '');
  const sumLines = doc.splitTextToSize(sumText, contentWidth);
  checkBreak(sumLines.length * 13 + 6);
  doc.text(sumLines, marginX, y);
  y += sumLines.length * 13 + 8;

  // --- SECTION: TECHNICAL EXPERTISE ---
  addSectionHeader('Technical Expertise & Core Competencies');
  const skillsData = Array.isArray(skills.pdfSkills) ? skills.pdfSkills : [];
  skillsData.forEach((sk) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    const itemLines = doc.splitTextToSize(sk.list || '', contentWidth - 140);
    checkBreak(itemLines.length * 13.5 + 3);
    doc.text(sk.category || '', marginX + 4, y);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(itemLines, marginX + 140, y);
    y += Math.max(itemLines.length * 13.5, 15) + 3;
  });
  y += 6;

  // --- SECTION: WORK EXPERIENCE & PROJECTS ---
  addSectionHeader('Work Experience & Flagship Projects');

  const assignedProjIds = new Set();

  experience.forEach((exp, expIndex) => {
    addCompanyHeader(
      exp.pdfHeader || `${exp.company} — ${exp.role}`,
      exp.pdfDuration || exp.year,
      exp.pdfRole || exp.role,
      exp.pdfClient || ''
    );

    if (Array.isArray(exp.bullets) && exp.bullets.length > 0) {
      exp.bullets.forEach((b) => addBullet(b));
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
      y += 2.5;
    });

    if (expIndex < experience.length - 1) {
      y += 2;
    }
  });

  // Render any additional projects whose companyId didn't match an existing experience card
  const unassigned = projects.filter((p) => !assignedProjIds.has(p.id));
  if (unassigned.length > 0) {
    addCompanyHeader('Additional Projects & Consulting', '', 'Independent / Featured Deliveries', '');
    unassigned.forEach((proj, idx) => {
      const techText =
        proj.pdfTech ||
        `${(proj.stack || []).join(', ')}${proj.team ? ` · ${proj.team}` : ''}`;
      addProjectHeader(proj.pdfTitle || `Project ${idx + 1}: ${proj.title}`, proj.period, techText);
      (proj.bullets || []).forEach((b) => addBullet(b));
      y += 5;
    });
  }
  y += 6;

  // --- SECTION: ACADEMIC CREDENTIALS ---
  addSectionHeader('Academic Credentials');
  education.forEach((edu, idx) => {
    checkBreak(42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(edu.degree || '', marginX, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.8);
    doc.setTextColor(29, 78, 216);
    const metaRight = `Year: ${edu.year || ''}${edu.score ? ` · ${edu.score}` : ''}`;
    doc.text(metaRight, marginX + contentWidth, y, { align: 'right' });
    y += 15;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(edu.institution || '', marginX, y);
    y += idx < education.length - 1 ? 20 : 10;
  });

  // Headers & Footers on all pages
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
      doc.text((profile.fullName || 'MANOJ KUMAR SHARMA').toUpperCase(), marginX, 18);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.0);
      doc.setTextColor(56, 189, 248);
      doc.text(profile.title || 'Sr. Software Engineer & Cloud Architect', 175, 18);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(203, 213, 225);
      doc.text(`${profile.email || ''}  |  ${profile.phone || ''}`, marginX + contentWidth, 18, { align: 'right' });
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.6);
    doc.line(marginX, pageHeight - 24, marginX + contentWidth, pageHeight - 24);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      pdfSettings.footerText || `${profile.fullName} · ${profile.title} · Official CV`,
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
