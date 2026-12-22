import { jsPDF } from 'jspdf';
import { getTemplateById } from './resumeTemplates.js';

/**
 * Sanitizes characters not supported by standard PDF Type1 fonts.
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

const TEMPLATE_CONFIGS = {
  'executive-navy': {
    font: 'helvetica',
    headerStyle: 'banner',
    headerBg: [15, 23, 42],
    accent: [37, 99, 235],
    accentLight: [56, 189, 248],
    pillBg: [239, 246, 255],
    pillBorder: [191, 219, 254],
    pillText: [29, 78, 216],
    sectionStyle: 'bar',
    sectionBg: [241, 245, 249],
    techBoxBg: [248, 250, 252],
    techBoxBorder: [226, 232, 240],
    bulletShape: 'circle'
  },
  'ats-classic': {
    font: 'times',
    headerStyle: 'ats-centered',
    headerBg: [255, 255, 255],
    accent: [15, 23, 42],
    accentLight: [71, 85, 105],
    pillBg: [255, 255, 255],
    pillBorder: [203, 213, 225],
    pillText: [15, 23, 42],
    sectionStyle: 'underline',
    sectionBg: [255, 255, 255],
    techBoxBg: [255, 255, 255],
    techBoxBorder: [203, 213, 225],
    bulletShape: 'square'
  },
  'clean-accent-stripe': {
    font: 'helvetica',
    headerStyle: 'top-stripe',
    headerBg: [255, 255, 255],
    accent: [79, 70, 229],
    accentLight: [99, 102, 241],
    pillBg: [238, 242, 255],
    pillBorder: [199, 210, 254],
    pillText: [67, 56, 202],
    sectionStyle: 'underline-accent',
    sectionBg: [238, 242, 255],
    techBoxBg: [248, 250, 252],
    techBoxBorder: [224, 231, 255],
    bulletShape: 'circle'
  },
  'emerald-architect': {
    font: 'helvetica',
    headerStyle: 'banner',
    headerBg: [6, 78, 59],
    accent: [5, 150, 105],
    accentLight: [52, 211, 153],
    pillBg: [236, 253, 245],
    pillBorder: [167, 243, 208],
    pillText: [4, 120, 87],
    sectionStyle: 'bar',
    sectionBg: [236, 253, 245],
    techBoxBg: [240, 253, 244],
    techBoxBorder: [187, 247, 208],
    bulletShape: 'circle'
  },
  'royal-crimson': {
    font: 'times',
    headerStyle: 'editorial-left',
    headerBg: [255, 255, 255],
    accent: [159, 18, 57],
    accentLight: [225, 29, 72],
    pillBg: [255, 241, 242],
    pillBorder: [254, 205, 211],
    pillText: [159, 18, 57],
    sectionStyle: 'underline-accent',
    sectionBg: [255, 241, 242],
    techBoxBg: [255, 248, 249],
    techBoxBorder: [254, 205, 211],
    bulletShape: 'square'
  },
  'tech-mono-dark': {
    font: 'helvetica',
    monoBadges: true,
    headerStyle: 'terminal-dark',
    headerBg: [9, 13, 22],
    accent: [124, 58, 237],
    accentLight: [56, 189, 248],
    pillBg: [245, 243, 255],
    pillBorder: [221, 214, 254],
    pillText: [109, 40, 217],
    sectionStyle: 'bar',
    sectionBg: [243, 244, 246],
    techBoxBg: [245, 243, 255],
    techBoxBorder: [221, 214, 254],
    bulletShape: 'square'
  },
  'nordic-slate': {
    font: 'helvetica',
    headerStyle: 'asymmetric',
    headerBg: [248, 250, 252],
    accent: [2, 132, 199],
    accentLight: [51, 65, 85],
    pillBg: [240, 249, 255],
    pillBorder: [186, 230, 253],
    pillText: [3, 105, 161],
    sectionStyle: 'underline-accent',
    sectionBg: [241, 245, 249],
    techBoxBg: [248, 250, 252],
    techBoxBorder: [226, 232, 240],
    bulletShape: 'circle'
  },
  'cobalt-boxed': {
    font: 'helvetica',
    headerStyle: 'inset-card',
    headerBg: [30, 58, 138],
    accent: [37, 99, 235],
    accentLight: [147, 197, 253],
    pillBg: [239, 246, 255],
    pillBorder: [147, 197, 253],
    pillText: [30, 64, 175],
    sectionStyle: 'bar',
    sectionBg: [239, 246, 255],
    techBoxBg: [248, 250, 252],
    techBoxBorder: [191, 219, 254],
    bulletShape: 'circle'
  }
};

function drawAvatarOnDoc(doc, avatarImage, imgX, imgY, imgSize) {
  if (!avatarImage) return false;
  try {
    const imgFormat = avatarImage.includes('image/png') ? 'PNG' : 'JPEG';
    doc.setFillColor(30, 41, 59);
    doc.roundedRect(imgX - 2, imgY - 2, imgSize + 4, imgSize + 4, 8, 8, 'F');
    doc.addImage(avatarImage, imgFormat, imgX, imgY, imgSize, imgSize);
    return true;
  } catch {
    return false;
  }
}

function addRunningFooters(doc, profile, pdfSettings, marginX, pageWidth, pageHeight, contentWidth, cfg, skipRunningHeader = false) {
  const totalPages = doc.internal.getNumberOfPages();
  const baseFont = cfg.font || 'helvetica';
  const accent = cfg.accent || [37, 99, 235];
  const headerBg = cfg.headerBg || [15, 23, 42];
  const isLightHeader = headerBg[0] > 200 && headerBg[1] > 200 && headerBg[2] > 200;

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    if (i > 1 && !skipRunningHeader) {
      if (isLightHeader) {
        doc.setFillColor(248, 250, 252);
        doc.rect(0, 0, pageWidth, 28, 'F');
        doc.setDrawColor(...accent);
        doc.setLineWidth(1.2);
        doc.line(0, 27.5, pageWidth, 27.5);

        doc.setFont(baseFont, 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.text(safePdfText(profile.fullName || 'MANOJ KUMAR SHARMA').toUpperCase(), marginX, 18);

        doc.setFont(baseFont, 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(...accent);
        doc.text(safePdfText(profile.title || ''), 185, 18);

        doc.setFont(baseFont, 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(71, 85, 105);
        doc.text(safePdfText(`${profile.email || ''}  |  ${profile.phone || ''}`), marginX + contentWidth, 18, { align: 'right' });
      } else {
        doc.setFillColor(...headerBg);
        doc.rect(0, 0, pageWidth, 28, 'F');
        doc.setFillColor(...(cfg.accentLight || [56, 189, 248]));
        doc.rect(0, 26.5, pageWidth, 1.5, 'F');

        doc.setFont(baseFont, 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(255, 255, 255);
        doc.text(safePdfText(profile.fullName || 'MANOJ KUMAR SHARMA').toUpperCase(), marginX, 18);

        doc.setFont(baseFont, 'normal');
        doc.setFontSize(9.0);
        doc.setTextColor(...(cfg.accentLight || [56, 189, 248]));
        doc.text(safePdfText(profile.title || ''), 185, 18);

        doc.setFont(baseFont, 'normal');
        doc.setFontSize(8.3);
        doc.setTextColor(226, 232, 240);
        doc.text(safePdfText(`${profile.email || ''}  |  ${profile.phone || ''}`), marginX + contentWidth, 18, { align: 'right' });
      }
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.6);
    doc.line(marginX, pageHeight - 24, marginX + contentWidth, pageHeight - 24);

    doc.setFont(baseFont, 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(148, 163, 184);
    doc.text(
      safePdfText(pdfSettings.footerText || `${profile.fullName} · ${profile.title} · Official CV`),
      marginX,
      pageHeight - 12
    );

    doc.setFont(baseFont, 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(100, 116, 139);
    doc.text(`Page ${i} of ${totalPages}`, marginX + contentWidth, pageHeight - 12, { align: 'right' });
  }
}

/**
 * Renders the 2-Column Split Sidebar Template ("modern-sidebar")
 */
function buildSidebarPdf(db) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const sidebarW = 182;
  const mainX = sidebarW + 18;
  const mainWidth = pageWidth - mainX - 28;
  const bottomLimit = pageHeight - 36;
  const accent = [13, 148, 136]; // Teal 600
  const sidebarBg = [30, 41, 59]; // Slate 800

  const profile = db.profile || {};
  const about = db.about || {};
  const skills = db.skills || {};
  const experience = Array.isArray(db.experience) ? db.experience : [];
  const projects = Array.isArray(db.projects) ? db.projects : [];
  const education = Array.isArray(db.education) ? db.education : [];
  const pdfSettings = db.pdfSettings || {};

  function paintSidebarBg() {
    doc.setFillColor(...sidebarBg);
    doc.rect(0, 0, sidebarW, pageHeight, 'F');
    doc.setFillColor(...accent);
    doc.rect(sidebarW - 3, 0, 3, pageHeight, 'F');
  }

  // Paint Page 1 sidebar
  paintSidebarBg();
  let sy = 36;
  const sMargin = 16;
  const sContentW = sidebarW - sMargin * 2 - 2;

  if (profile.avatarImage && pdfSettings.includeAvatar !== false) {
    if (drawAvatarOnDoc(doc, profile.avatarImage, sMargin, sy, 68)) {
      sy += 82;
    }
  } else {
    doc.setFillColor(...accent);
    doc.roundedRect(sMargin, sy, 42, 42, 8, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text(safePdfText(profile.brandMark || 'MK'), sMargin + 21, sy + 26, { align: 'center' });
    sy += 56;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(255, 255, 255);
  const nameLines = doc.splitTextToSize(safePdfText(profile.fullName || '').toUpperCase(), sContentW);
  doc.text(nameLines, sMargin, sy);
  sy += nameLines.length * 17 + 4;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(94, 234, 212);
  const roleLines = doc.splitTextToSize(safePdfText(profile.title || ''), sContentW);
  doc.text(roleLines, sMargin, sy);
  sy += roleLines.length * 11 + 12;

  function addSidebarSection(title) {
    doc.setDrawColor(51, 65, 85);
    doc.setLineWidth(0.8);
    doc.line(sMargin, sy, sMargin + sContentW, sy);
    sy += 13;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(94, 234, 212);
    doc.text(safePdfText(title).toUpperCase(), sMargin, sy);
    sy += 13;
  }

  addSidebarSection('Contact');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(226, 232, 240);
  [profile.email, profile.phone, profile.fullLocation || profile.shortLocation].forEach((val) => {
    if (!val) return;
    const lines = doc.splitTextToSize(safePdfText(val), sContentW);
    doc.text(lines, sMargin, sy);
    sy += lines.length * 10.5 + 4;
  });
  sy += 6;

  addSidebarSection('Core Skills');
  (skills.pdfSkills || []).forEach((sk) => {
    if (sy > pageHeight - 130) return;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(safePdfText(sk.category), sMargin, sy);
    sy += 10.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(203, 213, 225);
    const listLines = doc.splitTextToSize(safePdfText(sk.list), sContentW);
    doc.text(listLines, sMargin, sy);
    sy += listLines.length * 10 + 5;
  });
  sy += 4;

  if (sy < pageHeight - 90) {
    addSidebarSection('Education');
    education.forEach((edu) => {
      if (sy > pageHeight - 36) return;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(255, 255, 255);
      const degLines = doc.splitTextToSize(safePdfText(edu.degree), sContentW);
      doc.text(degLines, sMargin, sy);
      sy += degLines.length * 10.5 + 1;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(203, 213, 225);
      const instLines = doc.splitTextToSize(safePdfText(edu.institution), sContentW);
      doc.text(instLines, sMargin, sy);
      sy += instLines.length * 9.5 + 1;

      doc.setTextColor(94, 234, 212);
      doc.text(safePdfText(`${edu.year} · ${edu.score}`), sMargin, sy);
      sy += 14;
    });
  }

  // Right Main Column Flow
  let y = 38;
  function checkMainBreak(needed) {
    if (y + needed > bottomLimit) {
      doc.addPage();
      paintSidebarBg();
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(255, 255, 255);
      doc.text(safePdfText(profile.fullName || '').toUpperCase(), sMargin, 34);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(94, 234, 212);
      doc.text('Continued...', sMargin, 48);
      y = 38;
      return true;
    }
    return false;
  }

  function addMainHeader(title) {
    checkMainBreak(44);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(title).toUpperCase(), mainX, y);
    doc.setDrawColor(...accent);
    doc.setLineWidth(1.4);
    doc.line(mainX, y + 5, mainX + mainWidth, y + 5);
    y += 20;
  }

  function addMainBullet(text) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.6);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(safePdfText(text), mainWidth - 14);
    checkMainBreak(lines.length * 10.8 + 3);
    doc.setFillColor(...accent);
    doc.circle(mainX + 4, y - 2.6, 1.5, 'F');
    doc.text(lines, mainX + 11, y);
    y += lines.length * 10.8 + 2.5;
  }

  addMainHeader('Professional Summary');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.9);
  doc.setTextColor(51, 65, 85);
  const sumLines = doc.splitTextToSize(safePdfText(about.pdfSummary || ''), mainWidth);
  doc.text(sumLines, mainX, y);
  y += sumLines.length * 11.4 + 12;

  addMainHeader('Work Experience & Flagship Projects');
  const assignedIds = new Set();

  experience.forEach((exp, expIdx) => {
    checkMainBreak(52);
    if (expIdx > 0) {
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.5);
      doc.line(mainX, y - 4, mainX + mainWidth, y - 4);
      y += 4;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(exp.company || ''), mainX, y);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...accent);
    doc.text(safePdfText(exp.pdfDuration || exp.year || ''), mainX + mainWidth, y, { align: 'right' });
    y += 12.5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(71, 85, 105);
    doc.text(safePdfText(exp.pdfRole || exp.role || ''), mainX, y);
    y += 11.5;

    if (exp.pdfClient) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.2);
      doc.setTextColor(100, 116, 139);
      doc.text(safePdfText(exp.pdfClient), mainX, y);
      y += 13;
    } else {
      y += 3;
    }

    (exp.bullets || []).forEach((b) => addMainBullet(b));

    const compProjs = projects.filter((p) => p.companyId === exp.id);
    compProjs.forEach((proj, pIdx) => {
      assignedIds.add(proj.id);
      checkMainBreak(42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.1);
      doc.setTextColor(15, 23, 42);
      doc.text(safePdfText(proj.pdfTitle || `Project ${pIdx + 1}: ${proj.title}`), mainX + 3, y);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.0);
      doc.setTextColor(100, 116, 139);
      doc.text(safePdfText(proj.period || ''), mainX + mainWidth, y, { align: 'right' });
      y += 11.5;

      const techStr = safePdfText(proj.pdfTech || (proj.stack || []).join(', '));
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      const tLines = doc.splitTextToSize('TECH: ' + techStr, mainWidth - 12);
      const boxH = tLines.length * 10 + 5;
      doc.setFillColor(240, 253, 250);
      doc.setDrawColor(153, 246, 228);
      doc.roundedRect(mainX + 3, y - 8.5, mainWidth - 3, boxH, 2, 2, 'FD');
      doc.setTextColor(15, 118, 110);
      doc.text(tLines, mainX + 7, y);
      y = y - 8.5 + boxH + 11;

      (proj.bullets || []).forEach((b) => addMainBullet(b));
      y += 3;
    });
    y += 4;
  });

  const extraProjs = projects.filter((p) => !assignedIds.has(p.id));
  if (extraProjs.length > 0) {
    extraProjs.forEach((proj) => {
      checkMainBreak(42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.1);
      doc.setTextColor(15, 23, 42);
      doc.text(safePdfText(proj.pdfTitle || proj.title), mainX + 3, y);
      y += 12;
      (proj.bullets || []).forEach((b) => addMainBullet(b));
      y += 3;
    });
  }

  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(100, 116, 139);
    doc.text(`Page ${i} of ${totalPages}`, mainX + mainWidth, pageHeight - 12, { align: 'right' });
  }

  return doc;
}

/**
 * Renders Executive Dual-Strip Template ("compact-two-column")
 */
function buildDualTopPdf(db) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 36;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 40;
  const headerBg = [31, 41, 55]; // Charcoal 800
  const accent = [217, 119, 6]; // Amber 600

  const profile = db.profile || {};
  const about = db.about || {};
  const skills = db.skills || {};
  const experience = Array.isArray(db.experience) ? db.experience : [];
  const projects = Array.isArray(db.projects) ? db.projects : [];
  const education = Array.isArray(db.education) ? db.education : [];
  const pdfSettings = db.pdfSettings || {};

  // Charcoal + Gold Banner
  doc.setFillColor(...headerBg);
  doc.rect(0, 0, pageWidth, 94, 'F');
  doc.setFillColor(...accent);
  doc.rect(0, 91, pageWidth, 3, 'F');

  let headerTextW = contentWidth;
  if (profile.avatarImage && pdfSettings.includeAvatar !== false) {
    if (drawAvatarOnDoc(doc, profile.avatarImage, pageWidth - marginX - 60, 15, 60)) {
      headerTextW = contentWidth - 74;
    }
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20.5);
  doc.setTextColor(255, 255, 255);
  doc.text(safePdfText(profile.fullName || '').toUpperCase(), marginX, 34);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(251, 191, 36);
  doc.text(safePdfText(pdfSettings.bannerRole || profile.title || '').toUpperCase(), marginX, 51);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(243, 244, 246);
  const cLines = doc.splitTextToSize(
    safePdfText(`${profile.email || ''}  |  ${profile.phone || ''}  |  ${profile.fullLocation || ''}`),
    headerTextW
  );
  doc.text(cLines[0] || '', marginX, 70);

  // Dual Top Strip (Left: Summary, Right: Education & Core Stack Card)
  const leftW = 290;
  const rightX = marginX + leftW + 18;
  const rightW = contentWidth - leftW - 18;
  let leftY = 116;
  let rightY = 116;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(31, 41, 55);
  doc.text('EXECUTIVE SUMMARY', marginX, leftY);
  doc.setDrawColor(...accent);
  doc.setLineWidth(1.2);
  doc.line(marginX, leftY + 4, marginX + leftW, leftY + 4);
  leftY += 17;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.7);
  doc.setTextColor(55, 65, 81);
  const sumLines = doc.splitTextToSize(safePdfText(about.pdfSummary || ''), leftW);
  doc.text(sumLines, marginX, leftY);
  leftY += sumLines.length * 11.2 + 8;

  // Right Box: Education + Skills snapshot
  const boxTop = rightY - 10;
  let cardContentY = rightY + 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(180, 83, 9);
  doc.text('EDUCATION & STACK', rightX + 10, cardContentY);
  cardContentY += 13;

  education.forEach((edu) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(31, 41, 55);
    const dLines = doc.splitTextToSize(safePdfText(edu.degree), rightW - 20);
    doc.text(dLines, rightX + 10, cardContentY);
    cardContentY += dLines.length * 10;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(75, 85, 99);
    doc.text(safePdfText(`${edu.year} · ${edu.score}`), rightX + 10, cardContentY);
    cardContentY += 12;
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(180, 83, 9);
  doc.text('KEY TECHNOLOGIES:', rightX + 10, cardContentY);
  cardContentY += 10;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(55, 65, 81);
  const stackLines = doc.splitTextToSize(safePdfText(profile.coreStackSummary || ''), rightW - 20);
  doc.text(stackLines, rightX + 10, cardContentY);
  cardContentY += stackLines.length * 10 + 4;

  // Draw card border behind right column (draw rect then redraw text OR compute height first; let's draw border with FD? No, draw box first? Better: draw border around it with 'S' stroke only!)
  doc.setDrawColor(253, 230, 138);
  doc.setLineWidth(0.9);
  doc.roundedRect(rightX, boxTop, rightW, cardContentY - boxTop + 2, 4, 4, 'S');
  rightY = cardContentY + 6;

  let y = Math.max(leftY, rightY) + 10;

  function checkBreak(needed) {
    if (y + needed > bottomLimit) {
      doc.addPage();
      y = 52;
      return true;
    }
    return false;
  }

  function addSection(title) {
    checkBreak(48);
    doc.setFillColor(254, 243, 199);
    doc.roundedRect(marginX, y, contentWidth, 20, 3, 3, 'F');
    doc.setFillColor(...accent);
    doc.roundedRect(marginX, y, 4, 20, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(31, 41, 55);
    doc.text(safePdfText(title).toUpperCase(), marginX + 11, y + 13.5);
    y += 34;
  }

  function addBullet(txt) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.7);
    doc.setTextColor(55, 65, 81);
    const lines = doc.splitTextToSize(safePdfText(txt), contentWidth - 20);
    checkBreak(lines.length * 11 + 3);
    doc.setFillColor(...accent);
    doc.circle(marginX + 8, y - 2.8, 1.6, 'F');
    doc.text(lines, marginX + 14, y);
    y += lines.length * 11 + 2.5;
  }

  addSection('Technical Competencies');
  (skills.pdfSkills || []).forEach((sk) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(31, 41, 55);
    const itemLines = doc.splitTextToSize(safePdfText(sk.list || ''), contentWidth - 138);
    checkBreak(itemLines.length * 11.5 + 3);
    doc.text(safePdfText(sk.category || ''), marginX + 4, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(55, 65, 81);
    doc.text(itemLines, marginX + 138, y);
    y += Math.max(itemLines.length * 11.5, 13.5) + 2.5;
  });
  y += 6;

  addSection('Work Experience & Flagship Projects');
  const assigned = new Set();
  experience.forEach((exp, idx) => {
    checkBreak(54);
    if (idx > 0) {
      doc.setDrawColor(229, 231, 235);
      doc.line(marginX, y - 5, marginX + contentWidth, y - 5);
      y += 4;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(31, 41, 55);
    doc.text(safePdfText(exp.pdfHeader || exp.company), marginX, y);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.4);
    doc.setTextColor(180, 83, 9);
    doc.text(safePdfText(exp.pdfDuration || exp.year), marginX + contentWidth, y, { align: 'right' });
    y += 13;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(75, 85, 99);
    doc.text(safePdfText(exp.pdfRole || exp.role), marginX, y);
    y += 12;
    if (exp.pdfClient) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.4);
      doc.setTextColor(107, 114, 128);
      doc.text(safePdfText(exp.pdfClient), marginX, y);
      y += 13;
    } else {
      y += 3;
    }
    (exp.bullets || []).forEach((b) => addBullet(b));

    projects
      .filter((p) => p.companyId === exp.id)
      .forEach((proj, pIdx) => {
        assigned.add(proj.id);
        checkBreak(44);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.4);
        doc.setTextColor(31, 41, 55);
        doc.text(safePdfText(proj.pdfTitle || `Project ${pIdx + 1}: ${proj.title}`), marginX + 6, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(107, 114, 128);
        doc.text(safePdfText(proj.period || ''), marginX + contentWidth, y, { align: 'right' });
        y += 12.5;
        const techStr = safePdfText(proj.pdfTech || (proj.stack || []).join(', '));
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        const tLines = doc.splitTextToSize('TECH: ' + techStr, contentWidth - 20);
        const boxH = tLines.length * 10.5 + 5;
        doc.setFillColor(255, 251, 235);
        doc.setDrawColor(253, 230, 138);
        doc.roundedRect(marginX + 6, y - 9, contentWidth - 6, boxH, 2, 2, 'FD');
        doc.setTextColor(146, 64, 14);
        doc.text(tLines, marginX + 10, y);
        y = y - 9 + boxH + 11.5;
        (proj.bullets || []).forEach((b) => addBullet(b));
        y += 3.5;
      });
    y += 5;
  });

  const extra = projects.filter((p) => !assigned.has(p.id));
  if (extra.length > 0) {
    extra.forEach((proj) => {
      checkBreak(42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.4);
      doc.setTextColor(31, 41, 55);
      doc.text(safePdfText(proj.pdfTitle || proj.title), marginX + 6, y);
      y += 13;
      (proj.bullets || []).forEach((b) => addBullet(b));
      y += 3;
    });
  }

  addRunningFooters(doc, profile, pdfSettings, marginX, pageWidth, pageHeight, contentWidth, {
    font: 'helvetica',
    headerBg,
    accent,
    accentLight: [251, 191, 36]
  });
  return doc;
}

/**
 * Unified Builder supporting all 10 Templates
 */
export function buildResumePdf(db, templateIdOverride = null) {
  if (!db) return null;

  const chosenId = templateIdOverride || db?.pdfSettings?.templateId || 'executive-navy';
  const tplMeta = getTemplateById(chosenId);

  if (tplMeta.id === 'modern-sidebar') {
    return buildSidebarPdf(db);
  }
  if (tplMeta.id === 'compact-two-column') {
    return buildDualTopPdf(db);
  }

  const cfg = TEMPLATE_CONFIGS[tplMeta.id] || TEMPLATE_CONFIGS['executive-navy'];
  const font = cfg.font || 'helvetica';
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 36;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 40;

  const profile = db.profile || {};
  const about = db.about || {};
  const skills = db.skills || {};
  const experience = Array.isArray(db.experience) ? db.experience : [];
  const projects = Array.isArray(db.projects) ? db.projects : [];
  const education = Array.isArray(db.education) ? db.education : [];
  const pdfSettings = db.pdfSettings || {};

  let y = 122;

  // =========================================================================
  // RENDER HEADER BY TEMPLATE HEADER STYLE
  // =========================================================================
  const hasAvatar = profile.avatarImage && pdfSettings.includeAvatar !== false;
  let headerTextW = contentWidth;

  if (cfg.headerStyle === 'ats-centered') {
    // 100% Clean White Centered ATS Header
    doc.setFont(font, 'bold');
    doc.setFontSize(20);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(profile.fullName || '').toUpperCase(), pageWidth / 2, 38, { align: 'center' });

    doc.setFont(font, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    doc.text(safePdfText(pdfSettings.bannerRole || profile.title || '').toUpperCase(), pageWidth / 2, 55, {
      align: 'center'
    });

    doc.setFont(font, 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(51, 65, 85);
    doc.text(
      safePdfText(`${profile.email || ''}  |  ${profile.phone || ''}  |  ${profile.fullLocation || ''}`),
      pageWidth / 2,
      71,
      { align: 'center' }
    );

    doc.setFontSize(8.8);
    doc.setTextColor(71, 85, 105);
    doc.text(safePdfText(`Core Stack: ${profile.coreStackSummary || ''}`), pageWidth / 2, 85, {
      align: 'center'
    });

    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(1.5);
    doc.line(marginX, 95, marginX + contentWidth, 95);
    doc.setLineWidth(0.5);
    doc.line(marginX, 98, marginX + contentWidth, 98);
    y = 118;
  } else if (cfg.headerStyle === 'top-stripe') {
    // Top Indigo Stripe + Clean Split Header
    doc.setFillColor(...cfg.accent);
    doc.rect(0, 0, pageWidth, 6, 'F');

    if (hasAvatar && drawAvatarOnDoc(doc, profile.avatarImage, pageWidth - marginX - 60, 18, 60)) {
      headerTextW = contentWidth - 74;
    }

    doc.setFont(font, 'bold');
    doc.setFontSize(21);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(profile.fullName || '').toUpperCase(), marginX, 34);

    doc.setFont(font, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...cfg.accent);
    doc.text(safePdfText(pdfSettings.bannerRole || profile.title || '').toUpperCase(), marginX, 51);

    doc.setFont(font, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    const cLines = doc.splitTextToSize(
      safePdfText(`${profile.email || ''}  ·  ${profile.phone || ''}  ·  ${profile.fullLocation || ''}`),
      headerTextW
    );
    doc.text(cLines[0] || '', marginX, 68);

    doc.setFontSize(8.6);
    doc.setTextColor(100, 116, 139);
    const sLines = doc.splitTextToSize(safePdfText(`Stack: ${profile.coreStackSummary || ''}`), headerTextW);
    doc.text(sLines[0] || '', marginX, 82);

    doc.setDrawColor(...cfg.accent);
    doc.setLineWidth(1.2);
    doc.line(marginX, 94, marginX + contentWidth, 94);
    y = 114;
  } else if (cfg.headerStyle === 'editorial-left') {
    // Editorial Burgundy Serif with Left Accent Bar
    doc.setFillColor(...cfg.accent);
    doc.rect(marginX, 20, 4, 68, 'F');

    if (hasAvatar && drawAvatarOnDoc(doc, profile.avatarImage, pageWidth - marginX - 60, 20, 60)) {
      headerTextW = contentWidth - 82;
    }

    doc.setFont(font, 'bold');
    doc.setFontSize(21);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(profile.fullName || '').toUpperCase(), marginX + 14, 38);

    doc.setFont(font, 'bold');
    doc.setFontSize(11.2);
    doc.setTextColor(...cfg.accent);
    doc.text(safePdfText(pdfSettings.bannerRole || profile.title || ''), marginX + 14, 55);

    doc.setFont(font, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    const cLines = doc.splitTextToSize(
      safePdfText(`${profile.email || ''}  |  ${profile.phone || ''}  |  ${profile.fullLocation || ''}`),
      headerTextW - 14
    );
    doc.text(cLines[0] || '', marginX + 14, 71);

    doc.setFontSize(8.6);
    const sLines = doc.splitTextToSize(safePdfText(`Core Stack: ${profile.coreStackSummary || ''}`), headerTextW - 14);
    doc.text(sLines[0] || '', marginX + 14, 84);

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.8);
    doc.line(marginX, 98, marginX + contentWidth, 98);
    y = 118;
  } else if (cfg.headerStyle === 'asymmetric') {
    // Nordic Asymmetric Clean Header
    doc.setFillColor(...cfg.headerBg);
    doc.rect(0, 0, pageWidth, 98, 'F');
    doc.setDrawColor(...cfg.accent);
    doc.setLineWidth(1.5);
    doc.line(0, 98, pageWidth, 98);

    doc.setFont(font, 'bold');
    doc.setFontSize(19.5);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(profile.fullName || '').toUpperCase(), marginX, 38);

    doc.setFont(font, 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...cfg.accent);
    doc.text(safePdfText(profile.title || ''), marginX, 55);

    doc.setFont(font, 'normal');
    doc.setFontSize(8.4);
    doc.setTextColor(71, 85, 105);
    doc.text(safePdfText(profile.coreStackSummary || ''), marginX, 74);

    // Right-aligned contact stack
    doc.setFont(font, 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(30, 41, 59);
    doc.text(safePdfText(profile.email || ''), marginX + contentWidth, 34, { align: 'right' });
    doc.text(safePdfText(profile.phone || ''), marginX + contentWidth, 48, { align: 'right' });
    doc.text(safePdfText(profile.shortLocation || ''), marginX + contentWidth, 62, { align: 'right' });
    y = 120;
  } else if (cfg.headerStyle === 'inset-card') {
    // Inset Rounded Cobalt Card Header
    doc.setFillColor(...cfg.headerBg);
    doc.roundedRect(marginX, 16, contentWidth, 84, 8, 8, 'F');

    let cardTextW = contentWidth - 28;
    if (hasAvatar && drawAvatarOnDoc(doc, profile.avatarImage, marginX + contentWidth - 72, 26, 58)) {
      cardTextW = contentWidth - 96;
    }

    doc.setFont(font, 'bold');
    doc.setFontSize(19.5);
    doc.setTextColor(255, 255, 255);
    doc.text(safePdfText(profile.fullName || '').toUpperCase(), marginX + 16, 42);

    doc.setFont(font, 'bold');
    doc.setFontSize(10.8);
    doc.setTextColor(...cfg.accentLight);
    doc.text(safePdfText(pdfSettings.bannerRole || profile.title || '').toUpperCase(), marginX + 16, 58);

    doc.setFont(font, 'normal');
    doc.setFontSize(8.7);
    doc.setTextColor(239, 246, 255);
    const cLines = doc.splitTextToSize(
      safePdfText(`${profile.email || ''}  |  ${profile.phone || ''}  |  ${profile.shortLocation || ''}`),
      cardTextW
    );
    doc.text(cLines[0] || '', marginX + 16, 74);

    doc.setFontSize(8.2);
    doc.setTextColor(191, 219, 254);
    const sLines = doc.splitTextToSize(safePdfText(profile.coreStackSummary || ''), cardTextW);
    doc.text(sLines[0] || '', marginX + 16, 87);
    y = 122;
  } else if (cfg.headerStyle === 'terminal-dark') {
    // Developer Terminal Dark Header
    doc.setFillColor(...cfg.headerBg);
    doc.rect(0, 0, pageWidth, 102, 'F');
    doc.setFillColor(...cfg.accent);
    doc.rect(0, 99, pageWidth, 3, 'F');

    // Traffic dots
    doc.setFillColor(239, 68, 68);
    doc.circle(marginX + 4, 15, 3, 'F');
    doc.setFillColor(245, 158, 11);
    doc.circle(marginX + 14, 15, 3, 'F');
    doc.setFillColor(16, 185, 129);
    doc.circle(marginX + 24, 15, 3, 'F');

    doc.setFont('courier', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('~/portfolio/resume.json', marginX + 36, 17.5);

    if (hasAvatar && drawAvatarOnDoc(doc, profile.avatarImage, pageWidth - marginX - 60, 20, 60)) {
      headerTextW = contentWidth - 74;
    }

    doc.setFont(font, 'bold');
    doc.setFontSize(20.5);
    doc.setTextColor(255, 255, 255);
    doc.text(safePdfText(profile.fullName || '').toUpperCase(), marginX, 42);

    doc.setFont('courier', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...cfg.accentLight);
    doc.text(safePdfText(`> ${pdfSettings.bannerRole || profile.title || ''}`), marginX, 58);

    doc.setFont(font, 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(226, 232, 240);
    const cLines = doc.splitTextToSize(
      safePdfText(`${profile.email || ''}  |  ${profile.phone || ''}  |  ${profile.fullLocation || ''}`),
      headerTextW
    );
    doc.text(cLines[0] || '', marginX, 74);

    doc.setFont('courier', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(167, 139, 250);
    const sLines = doc.splitTextToSize(safePdfText(`// ${profile.coreStackSummary || ''}`), headerTextW);
    doc.text(sLines[0] || '', marginX, 88);
    y = 122;
  } else {
    // Full-bleed Executive Banner ('banner': executive-navy, emerald-architect)
    doc.setFillColor(...cfg.headerBg);
    doc.rect(0, 0, pageWidth, 100, 'F');

    doc.setFillColor(...cfg.accentLight);
    doc.rect(0, 97, pageWidth, 3, 'F');

    doc.setFillColor(...cfg.accent);
    doc.rect(0, 0, 5, 97, 'F');

    if (hasAvatar && drawAvatarOnDoc(doc, profile.avatarImage, pageWidth - marginX - 64, 17, 64)) {
      headerTextW = contentWidth - 80;
    }

    doc.setFont(font, 'bold');
    doc.setFontSize(21);
    doc.setTextColor(255, 255, 255);
    doc.text(safePdfText(profile.fullName || '').toUpperCase(), marginX, 35);

    doc.setFont(font, 'bold');
    doc.setFontSize(11.5);
    doc.setTextColor(...cfg.accentLight);
    doc.text(safePdfText(pdfSettings.bannerRole || profile.title || '').toUpperCase(), marginX, 53);

    doc.setFont(font, 'normal');
    doc.setFontSize(9);
    doc.setTextColor(241, 245, 249);
    const contactStr = safePdfText(
      `Email: ${profile.email || ''}   |   Phone: ${profile.phone || ''}   |   Location: ${
        profile.fullLocation || profile.shortLocation || ''
      }`
    );
    const contactLines = doc.splitTextToSize(contactStr, headerTextW);
    doc.text(contactLines[0] || contactStr, marginX, 71);

    doc.setFont(font, 'normal');
    doc.setFontSize(8.6);
    doc.setTextColor(203, 213, 225);
    const stackLines = doc.splitTextToSize(safePdfText(`Core Stack: ${profile.coreStackSummary || ''}`), headerTextW);
    doc.text(stackLines[0] || '', marginX, 85);
    y = 122;
  }

  // =========================================================================
  // BODY HELPERS WITH GUARANTEED CLEARANCE
  // =========================================================================
  function checkBreak(neededHeight) {
    if (y + neededHeight > bottomLimit) {
      doc.addPage();
      y = 52;
      return true;
    }
    return false;
  }

  function addSectionHeader(title) {
    checkBreak(52);
    const text = safePdfText(title).toUpperCase();

    if (cfg.sectionStyle === 'underline' || cfg.sectionStyle === 'underline-accent') {
      doc.setFont(font, 'bold');
      doc.setFontSize(10.8);
      doc.setTextColor(...(cfg.sectionStyle === 'underline-accent' ? cfg.accent : [15, 23, 42]));
      doc.text(text, marginX, y + 12);

      doc.setDrawColor(...(cfg.sectionStyle === 'underline-accent' ? cfg.accent : [30, 41, 55]));
      doc.setLineWidth(cfg.sectionStyle === 'underline-accent' ? 1.3 : 0.9);
      doc.line(marginX, y + 17, marginX + contentWidth, y + 17);
      y += 33; // 16pt pure clearance below underline
    } else {
      doc.setFillColor(...cfg.sectionBg);
      doc.roundedRect(marginX, y, contentWidth, 22, 3, 3, 'F');

      doc.setFillColor(...cfg.accent);
      doc.roundedRect(marginX, y, 4, 22, 2, 2, 'F');

      doc.setFont(cfg.monoBadges ? 'courier' : font, 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(text, marginX + 12, y + 14.5);
      y += 37; // 22pt box + 15pt clear whitespace
    }
  }

  function addBullet(bulletText, indent = 14) {
    if (!bulletText) return;
    doc.setFont(font, 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(safePdfText(bulletText), contentWidth - indent - 6);
    const lineH = 11.2;
    checkBreak(lines.length * lineH + 3);

    doc.setFillColor(...cfg.accent);
    if (cfg.bulletShape === 'square') {
      doc.rect(marginX + indent - 7.5, y - 4.4, 3, 3, 'F');
    } else {
      doc.circle(marginX + indent - 6, y - 2.8, 1.7, 'F');
    }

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

    doc.setFont(font, 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(companyName), marginX, y);

    if (durationText) {
      const dur = safePdfText(durationText);
      doc.setFont(cfg.monoBadges ? 'courier' : font, 'bold');
      doc.setFontSize(8.3);
      const pillW = doc.getTextWidth(dur) + 16;
      const pillX = marginX + contentWidth - pillW;

      if (cfg.sectionStyle === 'underline') {
        doc.setTextColor(71, 85, 105);
        doc.text(dur, marginX + contentWidth, y, { align: 'right' });
      } else {
        doc.setFillColor(...cfg.pillBg);
        doc.setDrawColor(...cfg.pillBorder);
        doc.setLineWidth(0.6);
        doc.roundedRect(pillX, y - 10.5, pillW, 15, 3, 3, 'FD');
        doc.setTextColor(...cfg.pillText);
        doc.text(dur, pillX + pillW / 2, y - 0.3, { align: 'center' });
      }
    }
    y += 14;

    if (roleText) {
      doc.setFont(font, 'bold');
      doc.setFontSize(9.2);
      doc.setTextColor(...cfg.accent);
      doc.text(safePdfText(roleText), marginX, y);
      y += 12;
    }

    if (clientText) {
      doc.setFont(font, 'italic');
      doc.setFontSize(8.6);
      doc.setTextColor(100, 116, 139);
      doc.text(safePdfText(clientText), marginX, y);
      y += 14;
    } else {
      y += 4;
    }
  }

  function addProjectHeader(projTitle, projDates, projTech) {
    checkBreak(48);
    doc.setFont(font, 'bold');
    doc.setFontSize(9.6);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(projTitle), marginX + 6, y);

    if (projDates) {
      doc.setFont(font, 'normal');
      doc.setFontSize(8.4);
      doc.setTextColor(71, 85, 105);
      doc.text(safePdfText(projDates), marginX + contentWidth, y, { align: 'right' });
    }
    y += 13;

    if (projTech) {
      doc.setFont(cfg.monoBadges ? 'courier' : font, 'bold');
      doc.setFontSize(8.0);
      const techLines = doc.splitTextToSize(safePdfText('TECH: ' + projTech), contentWidth - 20);
      const techLineH = 10.5;
      const boxHeight = techLines.length * techLineH + 6;
      const boxTop = y - 9.5;
      const boxBottom = boxTop + boxHeight;

      if (cfg.sectionStyle === 'underline') {
        doc.setTextColor(71, 85, 105);
        doc.text(techLines, marginX + 6, y);
        y += techLines.length * techLineH + 4;
      } else {
        doc.setFillColor(...cfg.techBoxBg);
        doc.setDrawColor(...cfg.techBoxBorder);
        doc.setLineWidth(0.5);
        doc.roundedRect(marginX + 6, boxTop, contentWidth - 6, boxHeight, 2, 2, 'FD');

        doc.setTextColor(...cfg.pillText);
        doc.text(techLines, marginX + 11, y);
        y = boxBottom + 12;
      }
    } else {
      y += 3;
    }
  }

  // 1. SUMMARY
  addSectionHeader('Professional Summary');
  doc.setFont(font, 'normal');
  doc.setFontSize(9.1);
  doc.setTextColor(51, 65, 85);
  const sumText = safePdfText(
    about.pdfSummary || (Array.isArray(about.paragraphs) ? about.paragraphs.join(' ') : '')
  );
  const sumLines = doc.splitTextToSize(sumText, contentWidth);
  checkBreak(sumLines.length * 12 + 8);
  doc.text(sumLines, marginX, y);
  y += sumLines.length * 12 + 10;

  // 2. SKILLS
  addSectionHeader('Technical Expertise & Core Competencies');
  (skills.pdfSkills || []).forEach((sk) => {
    doc.setFont(font, 'bold');
    doc.setFontSize(9.0);
    doc.setTextColor(15, 23, 42);
    const itemLines = doc.splitTextToSize(safePdfText(sk.list || ''), contentWidth - 138);
    checkBreak(itemLines.length * 12.2 + 4);
    doc.text(safePdfText(sk.category || ''), marginX + 4, y);

    doc.setFont(font, 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(itemLines, marginX + 138, y);
    y += Math.max(itemLines.length * 12.2, 14) + 3;
  });
  y += 8;

  // 3. WORK EXPERIENCE & PROJECTS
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
      (proj.bullets || []).forEach((b) => addBullet(b));
      y += 4;
    });

    if (expIndex < experience.length - 1) {
      y += 6;
    }
  });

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

  // 4. EDUCATION
  addSectionHeader('Academic Credentials');
  education.forEach((edu, idx) => {
    checkBreak(38);
    doc.setFont(font, 'bold');
    doc.setFontSize(10.2);
    doc.setTextColor(15, 23, 42);
    doc.text(safePdfText(edu.degree || ''), marginX + 2, y);

    doc.setFont(font, 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(...cfg.pillText);
    const metaRight = safePdfText(`Year: ${edu.year || ''}${edu.score ? ` · ${edu.score}` : ''}`);
    doc.text(metaRight, marginX + contentWidth, y, { align: 'right' });
    y += 14;

    doc.setFont(font, 'normal');
    doc.setFontSize(9.0);
    doc.setTextColor(71, 85, 105);
    doc.text(safePdfText(edu.institution || ''), marginX + 2, y);
    y += idx < education.length - 1 ? 18 : 10;
  });

  addRunningFooters(doc, profile, pdfSettings, marginX, pageWidth, pageHeight, contentWidth, cfg);
  return doc;
}

export function openResumePdfInNewTab(db, templateIdOverride = null) {
  const doc = buildResumePdf(db, templateIdOverride);
  if (!doc) return false;
  const blob = doc.output('blob');
  const blobUrl = URL.createObjectURL(blob);
  window.open(blobUrl, '_blank');
  return true;
}

export function downloadResumePdf(db, customName = null, templateIdOverride = null) {
  const doc = buildResumePdf(db, templateIdOverride);
  if (!doc) return null;

  const defaultBase = (db?.profile?.resumeFileName || 'Manoj_Kumar_Sharma_Sr_Software_Engineer_Resume.pdf').replace(/\.pdf$/i, '');
  const chosen = customName ? customName.trim().replace(/[^a-zA-Z0-9_\-\s]/g, '').replace(/\s+/g, '_') : defaultBase;
  const finalFilename = `${chosen || defaultBase}.pdf`;
  doc.save(finalFilename);
  return finalFilename;
}
