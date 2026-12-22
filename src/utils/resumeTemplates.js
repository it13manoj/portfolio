export const RESUME_TEMPLATES = [
  // 1-10: Core Executive, ATS & Modern Templates
  {
    id: 'executive-navy',
    name: 'Executive Navy',
    badge: 'ATS · Default',
    category: 'executive',
    description: 'Full-bleed dark slate banner, sky cyan line, and rounded navy section bars.',
    layout: 'banner',
    font: 'helvetica',
    previewColors: ['#0f172a', '#2563eb', '#38bdf8']
  },
  {
    id: 'ats-classic',
    name: 'ATS Minimalist Classic',
    badge: 'ATS 100%',
    category: 'classic',
    description: 'Pure white centered header, Times serif typography, horizontal rules, zero color clutter.',
    layout: 'ats-centered',
    font: 'times',
    previewColors: ['#ffffff', '#0f172a', '#475569']
  },
  {
    id: 'modern-sidebar',
    name: 'Modern Teal Left-Rail',
    badge: 'ATS · Rail',
    category: 'modern',
    description: 'Sleek vertical teal & slate accent rail with 100% linear single-column ATS flow.',
    layout: 'left-rail',
    font: 'helvetica',
    previewColors: ['#1e293b', '#0d9488', '#f0fdfa']
  },
  {
    id: 'clean-accent-stripe',
    name: 'Minimalist Indigo Stripe',
    badge: 'ATS · Clean',
    category: 'classic',
    description: 'Crisp white top with bold indigo stripe, clean divider & underlined section headers.',
    layout: 'top-stripe',
    font: 'helvetica',
    previewColors: ['#4f46e5', '#eef2ff', '#1e1b4b']
  },
  {
    id: 'emerald-architect',
    name: 'Emerald Cloud Architect',
    badge: 'ATS · Cloud',
    category: 'executive',
    description: 'Deep forest emerald header, crisp mint highlights, and emerald section bars.',
    layout: 'banner',
    font: 'helvetica',
    previewColors: ['#064e3b', '#059669', '#34d399']
  },
  {
    id: 'royal-crimson',
    name: 'Editorial Burgundy Serif',
    badge: 'ATS · Serif',
    category: 'classic',
    description: 'Refined Times serif headings, deep crimson vertical bar, and timeless hierarchy.',
    layout: 'editorial-left',
    font: 'times',
    previewColors: ['#9f1239', '#fff1f2', '#1f2937']
  },
  {
    id: 'tech-mono-dark',
    name: 'Developer Terminal Mono',
    badge: 'ATS · Tech',
    category: 'modern',
    description: 'Dark IDE-styled header with monospace tech badges and electric violet accents.',
    layout: 'terminal-dark',
    font: 'helvetica',
    previewColors: ['#090d16', '#7c3aed', '#38bdf8']
  },
  {
    id: 'nordic-slate',
    name: 'Nordic Asymmetric Clean',
    badge: 'ATS · Minimal',
    category: 'classic',
    description: 'Asymmetric two-part header, airy slate typography, and sky blue section rules.',
    layout: 'asymmetric',
    font: 'helvetica',
    previewColors: ['#334155', '#0284c7', '#f1f5f9']
  },
  {
    id: 'compact-two-column',
    name: 'Charcoal & Gold Executive',
    badge: 'ATS · Gold',
    category: 'executive',
    description: 'Charcoal header with amber gold stripe, warm gold highlights & clean ATS structure.',
    layout: 'banner',
    font: 'helvetica',
    previewColors: ['#1f2937', '#d97706', '#fbbf24']
  },
  {
    id: 'cobalt-boxed',
    name: 'Cobalt Carded Modern',
    badge: 'ATS · Card',
    category: 'executive',
    description: 'Inset rounded cobalt header card with crisp azure bordered tech blocks.',
    layout: 'inset-card',
    font: 'helvetica',
    previewColors: ['#1e3a8a', '#2563eb', '#93c5fd']
  },

  // 11-20: 10 Additional Distinct ATS-100% Templates
  {
    id: 'obsidian-gold',
    name: 'Obsidian & Gold Leadership',
    badge: 'ATS · Exec',
    category: 'executive',
    description: 'Matte black header with champagne gold double rules for VP/Principal roles.',
    layout: 'banner',
    font: 'helvetica',
    previewColors: ['#111827', '#b45309', '#f59e0b']
  },
  {
    id: 'swiss-grid-minimal',
    name: 'Swiss Typographic Minimal',
    badge: 'ATS 100%',
    category: 'classic',
    description: 'Bold Helvetica Swiss design with oversized name, crisp black rules & zero shading.',
    layout: 'top-stripe',
    font: 'helvetica',
    previewColors: ['#0f172a', '#0f172a', '#e2e8f0']
  },
  {
    id: 'oceanic-cyan-rail',
    name: 'Oceanic Cyan Tech Rail',
    badge: 'ATS · Cloud',
    category: 'modern',
    description: 'Deep ocean blue header with bright cyan left timeline rail along career history.',
    layout: 'timeline-rail',
    font: 'helvetica',
    previewColors: ['#0c4a6e', '#06b6d4', '#ecfeff']
  },
  {
    id: 'corporate-graphite',
    name: 'Corporate Graphite FAANG',
    badge: 'ATS 100%',
    category: 'classic',
    description: 'High-signal FAANG-inspired neutral graphite layout built for rapid recruiter scans.',
    layout: 'asymmetric',
    font: 'helvetica',
    previewColors: ['#374151', '#4b5563', '#f3f4f6']
  },
  {
    id: 'midnight-violet-saas',
    name: 'Midnight Violet SaaS',
    badge: 'ATS · SaaS',
    category: 'executive',
    description: 'Deep indigo-purple banner with radiant violet pills and clean dark-accent hierarchy.',
    layout: 'banner',
    font: 'helvetica',
    previewColors: ['#2e1065', '#7c3aed', '#c084fc']
  },
  {
    id: 'sage-botanical-serif',
    name: 'Sage Editorial Serif',
    badge: 'ATS · Serif',
    category: 'classic',
    description: 'Printer-friendly soft sage header box paired with authoritative dark pine serif text.',
    layout: 'inset-light-card',
    font: 'times',
    previewColors: ['#ecfdf5', '#14532d', '#10b981']
  },
  {
    id: 'steel-blue-timeline',
    name: 'Steel Blue Milestone',
    badge: 'ATS · Rail',
    category: 'modern',
    description: 'Vertical milestone connector dots beside each employer block in linear ATS order.',
    layout: 'timeline-rail',
    font: 'helvetica',
    previewColors: ['#1e40af', '#2563eb', '#eff6ff']
  },
  {
    id: 'terracotta-editorial',
    name: 'Terracotta Modern Print',
    badge: 'ATS · Clean',
    category: 'classic',
    description: 'Clean crisp paper look with warm terracotta left accent bar and crisp section rules.',
    layout: 'editorial-left',
    font: 'helvetica',
    previewColors: ['#c2410c', '#fff7ed', '#431407']
  },
  {
    id: 'mono-cyber-blueprint',
    name: 'Cyber Blueprint Courier',
    badge: 'ATS · Mono',
    category: 'modern',
    description: 'System architect blueprint styling with monospace section tags and clean sans body.',
    layout: 'terminal-dark',
    font: 'helvetica',
    previewColors: ['#0f172a', '#0ea5e9', '#38bdf8']
  },
  {
    id: 'classic-harvard-ats',
    name: 'Harvard Consulting ATS',
    badge: 'ATS 100%',
    category: 'classic',
    description: 'Traditional Ivy/Consulting white-paper serif format with classic uppercase dividers.',
    layout: 'ats-centered',
    font: 'times',
    previewColors: ['#ffffff', '#1e293b', '#94a3b8']
  }
];

export const ACCENT_PRESETS = [
  { id: 'auto', label: 'Template Default', hex: '' },
  { id: 'navy', label: 'Executive Blue', hex: '#2563eb' },
  { id: 'emerald', label: 'Emerald Green', hex: '#059669' },
  { id: 'indigo', label: 'Indigo', hex: '#4f46e5' },
  { id: 'crimson', label: 'Burgundy', hex: '#9f1239' },
  { id: 'amber', label: 'Amber Gold', hex: '#d97706' },
  { id: 'teal', label: 'Teal', hex: '#0d9488' },
  { id: 'violet', label: 'Violet', hex: '#7c3aed' },
  { id: 'slate', label: 'ATS Black/Slate', hex: '#0f172a' }
];

export const SECTION_ORDER_OPTIONS = [
  { id: 'summary-skills-experience-education', label: 'Standard (Summary -> Skills -> Experience -> Education)' },
  { id: 'summary-experience-skills-education', label: 'Experience First (Summary -> Experience -> Skills -> Education)' },
  { id: 'skills-summary-experience-education', label: 'Skills First (Skills -> Summary -> Experience -> Education)' }
];

export function getTemplateById(id) {
  return RESUME_TEMPLATES.find((t) => t.id === id) || RESUME_TEMPLATES[0];
}
