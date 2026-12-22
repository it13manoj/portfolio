import { jsPDF } from 'jspdf';
import { getTemplateById } from './resumeTemplates.js';

/**
 * Sanitizes characters not supported by standard PDF Type1 fonts
 * so 100% of text remains cleanly selectable and ATS-parseable.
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

function hexToRgb(hex) {
  if (!hex || typeof hex !== 'string') return null;
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return null;
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return null;
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function mixWithWhite(rgb, amount = 0.9) {
  return [
    Math.round(rgb[0] + (255 - rgb[0]) * amount),
    Math.round(rgb[1] + (255 - rgb[1]) * amount),
    Math.round(rgb[2] + (255 - rgb[2]) * amount)
  ];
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
  'modern-sidebar': {
    font: 'helvetica',
    headerStyle: 'banner',
    headerBg: [30, 41, 59],
    accent: [13, 148, 136],
    accentLight: [94, 234, 212],
    pillBg: [240, 253, 250],
    pillBorder: [153, 246, 228],
    pillText: [15, 118, 110],
    sectionStyle: 'underline-accent',
    sectionBg: [240, 253, 250],
    techBoxBg: [240, 253, 250],
    techBoxBorder: [153, 246, 228],
    bulletShape: 'circle',
    leftRailColor: [30, 41, 59],
    leftRailAccent: [13, 148, 136]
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
  'compact-two-column': {
    font: 'helvetica',
    headerStyle: 'banner',
    headerBg: [31, 41, 55],
    accent: [217, 119, 6],
    accentLight: [251, 191, 36],
    pillBg: [254, 243, 199],
    pillBorder: [253, 230, 138],
    pillText: [146, 64, 14],
    sectionStyle: 'bar',
    sectionBg: [254, 243, 199],
    techBoxBg: [255, 251, 235],
    techBoxBorder: [253, 230, 138],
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
  },
  'obsidian-gold': {
    font: 'helvetica',
    headerStyle: 'banner',
    headerBg: [17, 24, 39],
    accent: [180, 83, 9],
    accentLight: [245, 158, 11],
    pillBg: [254, 249, 235],
    pillBorder: [252, 211, 77],
    pillText: [146, 64, 14],
    sectionStyle: 'underline-accent',
    sectionBg: [254, 249, 235],
    techBoxBg: [255, 251, 235],
    techBoxBorder: [252, 211, 77],
    bulletShape: 'square'
  },
  'swiss-grid-minimal': {
    font: 'helvetica',
    headerStyle: 'top-stripe',
    headerBg: [255, 255, 255],
    accent: [15, 23, 42],
    accentLight: [51, 65, 85],
    pillBg: [241, 245, 249],
    pillBorder: [203, 213, 225],
    pillText: [15, 23, 42],
    sectionStyle: 'underline',
    sectionBg: [248, 250, 252],
    techBoxBg: [248, 250, 252],
    techBoxBorder: [226, 232, 240],
    bulletShape: 'square'
  },
  'oceanic-cyan-rail': {
    font: 'helvetica',
    headerStyle: 'banner',
    headerBg: [12, 74, 110],
    accent: [6, 182, 212],
    accentLight: [103, 232, 249],
    pillBg: [236, 254, 255],
    pillBorder: [165, 243, 252],
    pillText: [14, 116, 144],
    sectionStyle: 'bar',
    sectionBg: [236, 254, 255],
    techBoxBg: [240, 253, 255],
    techBoxBorder: [165, 243, 252],
    bulletShape: 'circle',
    timelineDots: true
  },
  'corporate-graphite': {
    font: 'helvetica',
    headerStyle: 'asymmetric',
    headerBg: [243, 244, 246],
    accent: [55, 65, 81],
    accentLight: [75, 85, 99],
    pillBg: [243, 244, 246],
    pillBorder: [209, 213, 219],
    pillText: [31, 41, 55],
    sectionStyle: 'underline-accent',
    sectionBg: [243, 244, 246],
    techBoxBg: [249, 250, 251],
    techBoxBorder: [229, 231, 235],
    bulletShape: 'circle'
  },
  'midnight-violet-saas': {
    font: 'helvetica',
    headerStyle: 'banner',
    headerBg: [46, 16, 101],
    accent: [124, 58, 237],
    accentLight: [192, 132, 252],
    pillBg: [245, 243, 255],
    pillBorder: [221, 214, 254],
    pillText: [109, 40, 217],
    sectionStyle: 'bar',
    sectionBg: [245, 243, 255],
    techBoxBg: [250, 245, 255],
    techBoxBorder: [233, 213, 255],
    bulletShape: 'circle'
  },
  'sage-botanical-serif': {
    font: 'times',
    headerStyle: 'inset-light-card',
    headerBg: [236, 253, 245],
    accent: [20, 83, 45],
    accentLight: [16, 185, 129],
    pillBg: [240, 253, 244],
    pillBorder: [187, 247, 208],
    pillText: [20, 83, 45],
    sectionStyle: 'underline-accent',
    sectionBg: [236, 253, 245],
    techBoxBg: [240, 253, 244],
    techBoxBorder: [187, 247, 208],
    bulletShape: 'circle'
  },
  'steel-blue-timeline': {
    font: 'helvetica',
    headerStyle: 'inset-card',
    headerBg: [30, 64, 175],
    accent: [37, 99, 235],
    accentLight: [191, 219, 254],
    pillBg: [239, 246, 255],
    pillBorder: [191, 219, 254],
    pillText: [30, 64, 175],
    sectionStyle: 'underline-accent',
    sectionBg: [239, 246, 255],
    techBoxBg: [248, 250, 252],
    techBoxBorder: [219, 234, 254],
    bulletShape: 'circle',
    timelineDots: true
  },
  'terracotta-editorial': {
    font: 'helvetica',
    headerStyle: 'editorial-left',
    headerBg: [255, 255, 255],
    accent: [194, 65, 12],
    accentLight: [249, 115, 22],
    pillBg: [255, 247, 237],
    pillBorder: [254, 215, 170],
    pillText: [154, 52, 18],
    sectionStyle: 'underline-accent',
    sectionBg: [255, 247, 237],
    techBoxBg: [255, 247, 237],
    techBoxBorder: [254, 215, 170],
    bulletShape: 'square'
  },
  'mono-cyber-blueprint': {
    font: 'helvetica',
    monoBadges: true,
    headerStyle: 'terminal-dark',
    headerBg: [15, 23, 42],
    accent: [14, 165, 233],
    accentLight: [56, 189, 248],
    pillBg: [240, 249, 255],
    pillBorder: [186, 230, 253],
    pillText: [3, 105, 161],
    sectionStyle: 'bar',
    sectionBg: [241, 245, 249],
    techBoxBg: [240, 249, 255],
    techBoxBorder: [186, 230, 253],
    bulletShape: 'square'
  },
  'classic-harvard-ats': {
    font: 'times',
    headerStyle: 'ats-centered',
    headerBg: [255, 255, 255],
    accent: [30, 41, 59],
    accentLight: [100, 116, 139],
    pillBg: [255, 255, 255],
    pillBorder: [203, 213, 225],
    pillText: [30, 41, 59],
    sectionStyle: 'underline',
    sectionBg: [255, 255, 255],
    techBoxBg: [255, 255, 255],
    techBoxBorder: [203, 213, 225],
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

function addRunningFooters(doc, profile, pdfSettings, marginX, pageWidth, pageHeight, contentWidth, cfg, font) {
  const totalPages = doc.internal.getNumberOfPages();
  const accent = cfg.accent || [37, 99, 235];
  const headerBg = cfg.headerBg || [15, 23, 42];
  const isLightHeader = headerBg[0] > 200 && headerBg[1] > 200 && headerBg[2] > 200;

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    if (cfg.leftRailColor) {
      doc.setFillColor(...cfg.leftRailColor);
      doc.rect(0, i === 1 ? 100 : 28, 12, pageHeight - (i === 1 ? 100 : 28), 'F');
      doc.setFillColor(...(cfg.leftRailAccent || accent));
      doc.rect(12, i === 1 ? 100 : 28, 3, pageHeight - (i === 1 ? 100 : 28), 'F');
    }

    if (i > 1) {
      if (isLightHeader) {
        doc.setFillColor(248, 250, 252);
        doc.rect(0, 0, pageWidth, 28, 'F');
        doc.setDrawColor(...accent);
        doc.setLineWidth(1.2);
        doc.line(0, 27.5, pageWidth, 27.5);

        doc.setFont(font, 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.text(safePdfText(profile.fullName || 'MANOJ KUMAR SHARMA').toUpperCase(), marginX, 18);

        doc.setFont(font, 'normal');
        doc.setFontSize(8.8);
        doc.setTextColor(...accent);
        doc.text(safePdfText(profile.title || ''), 185, 18);

        doc.setFont(font, 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(71, 85, 105);
        doc.text(safePdfText(`${profile.email || ''}  |  ${profile.phone || ''}`), marginX + contentWidth, 18, { align: 'right' });
      } else {
        doc.setFillColor(...headerBg);
        doc.rect(0, 0, pageWidth, 28, 'F');
        doc.setFillColor(...(cfg.accentLight || [56, 189, 248]));
        doc.rect(0, 26.5, pageWidth, 1.5, 'F');

        doc.setFont(font, 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(255, 255, 255);
        doc.text(safePdfText(profile.fullName || 'MANOJ KUMAR SHARMA').toUpperCase(), marginX, 18);

        doc.setFont(font, 'normal');
        doc.setFontSize(9.0);
        doc.setTextColor(...(cfg.accentLight || [56, 189, 248]));
        doc.text(safePdfText(profile.title || ''), 185, 18);

        doc.setFont(font, 'normal');
        doc.setFontSize(8.3);
        doc.setTextColor(226, 232, 240);
        doc.text(safePdfText(`${profile.email || ''}  |  ${profile.phone || ''}`), marginX + contentWidth, 18, { align: 'right' });
      }
    }

    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.6);
    doc.line(marginX, pageHeight - 24, marginX + contentWidth, pageHeight - 24);

    doc.setFont(font, 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(148, 163, 184);
    doc.text(
      safePdfText(pdfSettings.footerText || `${profile.fullName} · ${profile.title} · Official CV`),
      marginX,
      pageHeight - 12
    );

    doc.setFont(font, 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(100, 116, 139);
    doc.text(`Page ${i} of ${totalPages}`, marginX + contentWidth, pageHeight - 12, { align: 'right' });
  }
}

/**
 * Unified 100% ATS-Compliant Single-Column Linear Builder
 * Supports 20 distinct templates + Accent Color, Font Family, Density & Section Order overrides.
 */
export function buildResumePdf(db, overrides = null) {
  if (!db) return null;

  const pdfSettings = db.pdfSettings || {};
  const overrideObj =
    typeof overrides === 'string'
      ? { templateId: overrides }
      : overrides || {};

  const chosenId = overrideObj.templateId || pdfSettings.templateId || 'executive-navy';
  const tplMeta = getTemplateById(chosenId);
  const baseCfg = TEMPLATE_CONFIGS[tplMeta.id] || TEMPLATE_CONFIGS['executive-navy'];

  // Apply Accent Color Override if user customized it
  const customHex = overrideObj.accentColor ?? pdfSettings.accentColor ?? 'auto';
  const customRgb = customHex && customHex !== 'auto' ? hexToRgb(customHex) : null;
  const cfg = customRgb
    ? {
        ...baseCfg,
        accent: customRgb,
        accentLight: mixWithWhite(customRgb, 0.35),
        pillBg: mixWithWhite(customRgb, 0.9),
        pillBorder: mixWithWhite(customRgb, 0.7),
        pillText: customRgb,
        sectionBg: mixWithWhite(customRgb, 0.92),
        techBoxBg: mixWithWhite(customRgb, 0.94),
        techBoxBorder: mixWithWhite(customRgb, 0.78),
        leftRailAccent: customRgb
      }
    : baseCfg;

  // Apply Font Family Override
  const fontPref = overrideObj.fontFamily ?? pdfSettings.fontFamily ?? 'auto';
  const font = fontPref && fontPref !== 'auto' ? fontPref : cfg.font || 'helvetica';

  // Apply Density Scaling
  const densityPref = overrideObj.density ?? pdfSettings.density ?? 'standard';
  const scale =
    densityPref === 'compact'
      ? { bulletFont: 8.4, lineH: 10.2, bulletGap: 1.8, sectionGap: 33, projGap: 2.5, compGap: 4 }
      : densityPref === 'spacious'
      ? { bulletFont: 9.2, lineH: 12.0, bulletGap: 3.2, sectionGap: 39, projGap: 5.5, compGap: 8 }
      : { bulletFont: 8.8, lineH: 11.2, bulletGap: 2.5, sectionGap: 37, projGap: 4, compGap: 6 };

  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = cfg.leftRailColor ? 42 : 36;
  const contentWidth = pageWidth - marginX - 36;
  const bottomLimit = pageHeight - 40;

  const profile = db.profile || {};
  const about = db.about || {};
  const skills = db.skills || {};
  const experience = Array.isArray(db.experience) ? db.experience : [];
  const projects = Array.isArray(db.projects) ? db.projects : [];
  const education = Array.isArray(db.education) ? db.education : [];

  // Set ATS-Friendly PDF Metadata
  doc.setProperties({
    title: `${safePdfText(profile.fullName || 'Resume')} - ${safePdfText(profile.title || 'CV')}`,
    subject: 'Curriculum Vitae / Resume',
    author: safePdfText(profile.fullName || 'Manoj Kumar Sharma'),
    keywords: safePdfText(profile.coreStackSummary || ''),
    creator: 'Portfolio ATS Resume Builder'
  });

  const showSummary = (overrideObj.showSummary ?? pdfSettings.showSummary) !== false;
  const showSkills = (overrideObj.showSkills ?? pdfSettings.showSkills) !== false;
  const showExperience = (overrideObj.showExperience ?? pdfSettings.showExperience) !== false;
  const showEducation = (overrideObj.showEducation ?? pdfSettings.showEducation) !== false;
  const includeAvatar = (overrideObj.includeAvatar ?? pdfSettings.includeAvatar) !== false;
  const sectionOrder = overrideObj.sectionOrder || pdfSettings.sectionOrder || 'summary-skills-experience-education';

  let y = 122;

  // =========================================================================
  // RENDER HEADER (100% ATS-PARSEABLE SELECTABLE TEXT)
  // =========================================================================
  const hasAvatar = profile.avatarImage && includeAvatar;
  let headerTextW = contentWidth;

  if (cfg.headerStyle === 'ats-centered') {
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

    doc.setDrawColor(...cfg.accent);
    doc.setLineWidth(1.5);
    doc.line(marginX, 95, marginX + contentWidth, 95);
    doc.setLineWidth(0.5);
    doc.line(marginX, 98, marginX + contentWidth, 98);
    y = 118;
  } else if (cfg.headerStyle === 'top-stripe') {
    doc.setFillColor(...cfg.accent);
    doc.rect(0, 0, pageWidth, 6, 'F');

    if (hasAvatar && drawAvatarOnDoc(doc, profile.avatarImage, pageWidth - 36 - 60, 18, 60)) {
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
      safePdfText(`${profile.email || ''}  |  ${profile.phone || ''}  |  ${profile.fullLocation || ''}`),
      headerTextW
    );
    doc.text(cLines[0] || '', marginX, 68);

    doc.setFontSize(8.6);
    doc.setTextColor(100, 116, 139);
    const sLines = doc.splitTextToSize(safePdfText(`Core Stack: ${profile.coreStackSummary || ''}`), headerTextW);
    doc.text(sLines[0] || '', marginX, 82);

    doc.setDrawColor(...cfg.accent);
    doc.setLineWidth(1.2);
    doc.line(marginX, 94, marginX + contentWidth, 94);
    y = 114;
  } else if (cfg.headerStyle === 'editorial-left') {
    doc.setFillColor(...cfg.accent);
    doc.rect(marginX, 20, 4, 68, 'F');

    if (hasAvatar && drawAvatarOnDoc(doc, profile.avatarImage, pageWidth - 36 - 60, 20, 60)) {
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

    doc.setFont(font, 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(30, 41, 59);
    doc.text(safePdfText(profile.email || ''), marginX + contentWidth, 34, { align: 'right' });
    doc.text(safePdfText(profile.phone || ''), marginX + contentWidth, 48, { align: 'right' });
    doc.text(safePdfText(profile.shortLocation || ''), marginX + contentWidth, 62, { align: 'right' });
    y = 120;
  } else if (cfg.headerStyle === 'inset-card' || cfg.headerStyle === 'inset-light-card') {
    const isLight = cfg.headerStyle === 'inset-light-card';
    doc.setFillColor(...cfg.headerBg);
    if (isLight) {
      doc.setDrawColor(...cfg.accent);
      doc.setLineWidth(0.9);
      doc.roundedRect(marginX, 16, contentWidth, 84, 8, 8, 'FD');
    } else {
      doc.roundedRect(marginX, 16, contentWidth, 84, 8, 8, 'F');
    }

    let cardTextW = contentWidth - 28;
    if (hasAvatar && drawAvatarOnDoc(doc, profile.avatarImage, marginX + contentWidth - 72, 26, 58)) {
      cardTextW = contentWidth - 96;
    }

    doc.setFont(font, 'bold');
    doc.setFontSize(19.5);
    doc.setTextColor(...(isLight ? cfg.accent : [255, 255, 255]));
    doc.text(safePdfText(profile.fullName || '').toUpperCase(), marginX + 16, 42);

    doc.setFont(font, 'bold');
    doc.setFontSize(10.8);
    doc.setTextColor(...(isLight ? [51, 65, 85] : cfg.accentLight));
    doc.text(safePdfText(pdfSettings.bannerRole || profile.title || '').toUpperCase(), marginX + 16, 58);

    doc.setFont(font, 'normal');
    doc.setFontSize(8.7);
    doc.setTextColor(...(isLight ? [51, 65, 85] : [239, 246, 255]));
    const cLines = doc.splitTextToSize(
      safePdfText(`${profile.email || ''}  |  ${profile.phone || ''}  |  ${profile.fullLocation || ''}`),
      cardTextW
    );
    doc.text(cLines[0] || '', marginX + 16, 74);

    doc.setFontSize(8.2);
    doc.setTextColor(...(isLight ? [71, 85, 105] : [191, 219, 254]));
    const sLines = doc.splitTextToSize(safePdfText(profile.coreStackSummary || ''), cardTextW);
    doc.text(sLines[0] || '', marginX + 16, 87);
    y = 122;
  } else if (cfg.headerStyle === 'terminal-dark') {
    doc.setFillColor(...cfg.headerBg);
    doc.rect(0, 0, pageWidth, 102, 'F');
    doc.setFillColor(...cfg.accent);
    doc.rect(0, 99, pageWidth, 3, 'F');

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

    if (hasAvatar && drawAvatarOnDoc(doc, profile.avatarImage, pageWidth - 36 - 60, 20, 60)) {
      headerTextW = contentWidth - 74;
    }

    doc.setFont(font, 'bold');
    doc.setFontSize(20.5);
    doc.setTextColor(255, 255, 255);
    doc.text(safePdfText(profile.fullName || '').toUpperCase(), marginX, 42);

    doc.setFont('courier', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...cfg.accentLight);
    doc.text(safePdfText(`${pdfSettings.bannerRole || profile.title || ''}`), marginX, 58);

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
    const sLines = doc.splitTextToSize(safePdfText(`Stack: ${profile.coreStackSummary || ''}`), headerTextW);
    doc.text(sLines[0] || '', marginX, 88);
    y = 122;
  } else {
    doc.setFillColor(...cfg.headerBg);
    doc.rect(0, 0, pageWidth, 100, 'F');

    doc.setFillColor(...cfg.accentLight);
    doc.rect(0, 97, pageWidth, 3, 'F');

    doc.setFillColor(...cfg.accent);
    doc.rect(0, 0, 5, 97, 'F');

    if (hasAvatar && drawAvatarOnDoc(doc, profile.avatarImage, pageWidth - 36 - 64, 17, 64)) {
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
  // BODY HELPERS (100% LINEAR STREAM + MATHEMATICAL CLEARANCE)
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
      y += scale.sectionGap - 4;
    } else {
      doc.setFillColor(...cfg.sectionBg);
      doc.roundedRect(marginX, y, contentWidth, 22, 3, 3, 'F');

      doc.setFillColor(...cfg.accent);
      doc.roundedRect(marginX, y, 4, 22, 2, 2, 'F');

      doc.setFont(cfg.monoBadges ? 'courier' : font, 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(text, marginX + 12, y + 14.5);
      y += scale.sectionGap;
    }
  }

  function addBullet(bulletText, indent = 14) {
    if (!bulletText) return;
    doc.setFont(font, 'normal');
    doc.setFontSize(scale.bulletFont);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(safePdfText(bulletText), contentWidth - indent - 6);
    checkBreak(lines.length * scale.lineH + 3);

    doc.setFillColor(...cfg.accent);
    if (cfg.bulletShape === 'square') {
      doc.rect(marginX + indent - 7.5, y - 4.4, 3, 3, 'F');
    } else {
      doc.circle(marginX + indent - 6, y - 2.8, 1.7, 'F');
    }

    doc.text(lines, marginX + indent, y);
    y += lines.length * scale.lineH + scale.bulletGap;
  }

  function addCompanyHeader(companyName, durationText, roleText, clientText, showDivider = false) {
    checkBreak(58);
    if (showDivider) {
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.6);
      doc.line(marginX, y - 6, marginX + contentWidth, y - 6);
      y += 4;
    }

    if (cfg.timelineDots) {
      doc.setFillColor(...cfg.accent);
      doc.circle(marginX - 8, y - 3.5, 3, 'F');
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

  // =========================================================================
  // DYNAMIC SECTION RENDERERS (ALL USE ATS-RECOGNIZED SECTION HEADERS)
  // =========================================================================
  function renderSummary() {
    if (!showSummary) return;
    addSectionHeader('Professional Summary');
    doc.setFont(font, 'normal');
    doc.setFontSize(scale.bulletFont + 0.3);
    doc.setTextColor(51, 65, 85);
    const sumText = safePdfText(
      about.pdfSummary || (Array.isArray(about.paragraphs) ? about.paragraphs.join(' ') : '')
    );
    const sumLines = doc.splitTextToSize(sumText, contentWidth);
    checkBreak(sumLines.length * (scale.lineH + 0.8) + 8);
    doc.text(sumLines, marginX, y);
    y += sumLines.length * (scale.lineH + 0.8) + 10;
  }

  function renderSkills() {
    if (!showSkills) return;
    addSectionHeader('Technical Skills & Competencies');
    (skills.pdfSkills || []).forEach((sk) => {
      doc.setFont(font, 'bold');
      doc.setFontSize(scale.bulletFont + 0.2);
      doc.setTextColor(15, 23, 42);
      const itemLines = doc.splitTextToSize(safePdfText(sk.list || ''), contentWidth - 138);
      checkBreak(itemLines.length * (scale.lineH + 1) + 4);
      doc.text(safePdfText(sk.category || ''), marginX + 4, y);

      doc.setFont(font, 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(itemLines, marginX + 138, y);
      y += Math.max(itemLines.length * (scale.lineH + 1), 14) + 3;
    });
    y += 8;
  }

  function renderExperience() {
    if (!showExperience) return;
    addSectionHeader('Work Experience & Projects');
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
        y += scale.projGap;
      });

      if (expIndex < experience.length - 1) {
        y += scale.compGap;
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
        y += scale.projGap;
      });
    }
    y += 8;
  }

  function renderEducation() {
    if (!showEducation) return;
    addSectionHeader('Education');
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
  }

  const orderMap = {
    'summary-skills-experience-education': [renderSummary, renderSkills, renderExperience, renderEducation],
    'summary-experience-skills-education': [renderSummary, renderExperience, renderSkills, renderEducation],
    'skills-summary-experience-education': [renderSkills, renderSummary, renderExperience, renderEducation]
  };
  const sequence = orderMap[sectionOrder] || orderMap['summary-skills-experience-education'];
  sequence.forEach((fn) => fn());

  addRunningFooters(doc, profile, pdfSettings, marginX, pageWidth, pageHeight, contentWidth, cfg, font);
  return doc;
}

export function openResumePdfInNewTab(db, overrides = null) {
  const doc = buildResumePdf(db, overrides);
  if (!doc) return false;
  const blob = doc.output('blob');
  const blobUrl = URL.createObjectURL(blob);
  window.open(blobUrl, '_blank');
  return true;
}

export function downloadResumePdf(db, customName = null, overrides = null) {
  const doc = buildResumePdf(db, overrides);
  if (!doc) return null;

  const defaultBase = (db?.profile?.resumeFileName || 'Manoj_Kumar_Sharma_Sr_Software_Engineer_Resume.pdf').replace(/\.pdf$/i, '');
  const chosen = customName ? customName.trim().replace(/[^a-zA-Z0-9_\-\s]/g, '').replace(/\s+/g, '_') : defaultBase;
  const finalFilename = `${chosen || defaultBase}.pdf`;
  doc.save(finalFilename);
  return finalFilename;
}
