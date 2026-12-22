export const RESUME_TEMPLATES = [
  {
    id: 'executive-navy',
    name: 'Executive Navy',
    badge: 'Default',
    description: 'Full-bleed dark navy header, sky cyan accents, and sleek rounded section bars.',
    layout: 'single',
    font: 'helvetica',
    previewColors: ['#0f172a', '#2563eb', '#38bdf8']
  },
  {
    id: 'ats-classic',
    name: 'ATS Minimalist Classic',
    badge: 'ATS 100%',
    description: 'Pure white header, Times serif typography, horizontal rules, zero color clutter.',
    layout: 'ats',
    font: 'times',
    previewColors: ['#ffffff', '#0f172a', '#475569']
  },
  {
    id: 'modern-sidebar',
    name: 'Modern Split Sidebar',
    badge: '2-Column',
    description: 'Left slate sidebar for contact, skills & education; wide right column for experience.',
    layout: 'sidebar',
    font: 'helvetica',
    previewColors: ['#1e293b', '#0d9488', '#f8fafc']
  },
  {
    id: 'clean-accent-stripe',
    name: 'Minimalist Indigo Stripe',
    badge: 'Modern',
    description: 'Crisp white top with bold indigo accent bar, split header contact & clean underlined titles.',
    layout: 'stripe',
    font: 'helvetica',
    previewColors: ['#4f46e5', '#eef2ff', '#1e1b4b']
  },
  {
    id: 'emerald-architect',
    name: 'Emerald Cloud Architect',
    badge: 'Cloud',
    description: 'Deep forest emerald header, crisp mint highlights, and left-accent company cards.',
    layout: 'single',
    font: 'helvetica',
    previewColors: ['#064e3b', '#10b981', '#ecfdf5']
  },
  {
    id: 'royal-crimson',
    name: 'Editorial Burgundy Serif',
    badge: 'Editorial',
    description: 'Refined serif headings, deep crimson top border, and clean timeless hierarchy.',
    layout: 'editorial',
    font: 'times',
    previewColors: ['#9f1239', '#fff1f2', '#1f2937']
  },
  {
    id: 'tech-mono-dark',
    name: 'Developer Terminal Mono',
    badge: 'Tech / Dev',
    description: 'Dark IDE-styled header with monospace tech badges and electric violet accents.',
    layout: 'mono',
    font: 'helvetica',
    previewColors: ['#090d16', '#7c3aed', '#38bdf8']
  },
  {
    id: 'nordic-slate',
    name: 'Nordic Asymmetric Clean',
    badge: 'Minimal',
    description: 'Asymmetric 2-column header, airy typography, sky blue markers & dotted dividers.',
    layout: 'asymmetric',
    font: 'helvetica',
    previewColors: ['#334155', '#0284c7', '#f1f5f9']
  },
  {
    id: 'compact-two-column',
    name: 'Executive Dual-Strip',
    badge: '2-Col Top',
    description: 'Charcoal & gold header with side-by-side Summary & Skills/Education grid above projects.',
    layout: 'dualtop',
    font: 'helvetica',
    previewColors: ['#1f2937', '#d97706', '#fef3c7']
  },
  {
    id: 'cobalt-boxed',
    name: 'Cobalt Carded Modern',
    badge: 'Carded',
    description: 'Inset rounded cobalt header card with crisp bordered project and tech blocks.',
    layout: 'boxed',
    font: 'helvetica',
    previewColors: ['#1e3a8a', '#3b82f6', '#eff6ff']
  }
];

export function getTemplateById(id) {
  return RESUME_TEMPLATES.find((t) => t.id === id) || RESUME_TEMPLATES[0];
}
