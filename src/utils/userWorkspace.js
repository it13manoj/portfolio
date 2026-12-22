import { generateSalt, hashPassword, verifyPassword } from './crypto.js';

export function slugifyUsername(input) {
  return String(input || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function createStarterPortfolio({ fullName, email, title }) {
  const safeName = (fullName || 'New Candidate').trim();
  const initials = safeName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'CV';
  const safeTitle = (title || 'Software Engineer').trim();
  const safeEmail = (email || 'user@example.com').trim();
  const slug = slugifyUsername(safeName) || 'candidate';

  return {
    profile: {
      brandMark: initials,
      fullName: safeName,
      title: safeTitle,
      availabilityBadge: `Open to ${safeTitle} Opportunities`,
      experienceYears: '3+',
      heroSubtitle: `Results-driven ${safeTitle} building reliable software systems, clean user interfaces, and scalable cloud-backed applications.`,
      phone: '+91 90000 00000',
      phoneRaw: '+919000000000',
      email: safeEmail,
      shortLocation: 'India',
      fullLocation: 'India',
      currentEngagement: 'Available Immediately',
      avatarImage: '',
      coreStackSummary: 'JavaScript · React.js · Node.js · REST APIs · SQL · Git',
      resumeFileName: `${safeName.replace(/\s+/g, '_')}_Resume.pdf`,
      heroStats: [
        { id: 'st-1', target: 3, decimal: 0, suffix: '+', label: 'Years Experience' },
        { id: 'st-2', target: 5, decimal: 0, suffix: '+', label: 'Projects Delivered' },
        { id: 'st-3', target: 99, decimal: 0, suffix: '%', label: 'Code Quality' },
        { id: 'st-4', target: 100, decimal: 0, suffix: '%', label: 'ATS Ready' }
      ],
      orbitTags: [
        { id: 'o-1', icon: 'fab fa-react', label: 'React.js' },
        { id: 'o-2', icon: 'fab fa-node-js', label: 'Node.js' },
        { id: 'o-3', icon: 'fas fa-database', label: 'SQL' },
        { id: 'o-4', icon: 'fab fa-git-alt', label: 'Git' }
      ]
    },
    about: {
      paragraphs: [
        `Passionate ${safeTitle} focused on delivering clean, maintainable code, responsive web experiences, and dependable backend APIs.`,
        'Experienced collaborating across cross-functional engineering teams from architecture through production launch.'
      ],
      highlights: [
        { id: 'h-1', icon: 'fas fa-code', text: 'Clean Modular Architecture' },
        { id: 'h-2', icon: 'fas fa-bolt', text: 'Fast Responsive Interfaces' },
        { id: 'h-3', icon: 'fas fa-shield-halved', text: 'Secure REST APIs' },
        { id: 'h-4', icon: 'fas fa-users', text: 'Agile Collaboration' }
      ],
      pdfSummary: `Motivated ${safeTitle} with experience designing full-stack web applications, RESTful services, and database-driven enterprise solutions. Strong problem-solving skills and commitment to high-quality engineering.`
    },
    skills: {
      cards: [
        {
          id: 'sk-u1',
          icon: 'fab fa-react',
          years: '3+ yrs',
          title: 'Frontend Engineering',
          description: 'React.js, modern JavaScript (ES6+), responsive CSS3, and accessible UI systems.'
        },
        {
          id: 'sk-u2',
          icon: 'fab fa-node-js',
          years: '3+ yrs',
          title: 'Backend & APIs',
          description: 'RESTful API design, authentication workflows, relational databases, and performance tuning.'
        }
      ],
      gauges: [
        { id: 'g-u1', label: 'Frontend & UI Engineering', percentage: 90 },
        { id: 'g-u2', label: 'Backend APIs & Databases', percentage: 86 }
      ],
      techCloud: [
        { id: 'tu-1', icon: 'fab fa-react', label: 'React.js' },
        { id: 'tu-2', icon: 'fab fa-js', label: 'JavaScript' },
        { id: 'tu-3', icon: 'fab fa-node-js', label: 'Node.js' },
        { id: 'tu-4', icon: 'fas fa-database', label: 'SQL' },
        { id: 'tu-5', icon: 'fab fa-git-alt', label: 'Git' }
      ],
      pdfSkills: [
        { id: 'psu-1', category: 'Languages & Core:', list: 'JavaScript (ES6+), TypeScript, SQL, HTML5, CSS3' },
        { id: 'psu-2', category: 'Frameworks & Tools:', list: 'React.js, Node.js, Express, REST APIs, Git' }
      ]
    },
    terminal: {
      java: {
        label: `${slug}.js`,
        icon: 'fab fa-js',
        code: `const engineer = {\n  name: "${safeName}",\n  role: "${safeTitle}",\n  available: true,\n  stack: ["React", "Node.js", "SQL"]\n};`
      },
      yml: {
        label: 'deploy.yml',
        icon: 'fas fa-cubes',
        code: `service:\n  name: ${slug}-portfolio\n  status: production\n  atsReady: true`
      },
      json: {
        label: 'profile.json',
        icon: 'fas fa-chart-line',
        code: `{\n  "name": "${safeName}",\n  "role": "${safeTitle}",\n  "email": "${safeEmail}"\n}`
      }
    },
    architecture: {
      statusText: 'Portfolio & Resume Workspace Active',
      hintText: 'Click nodes below to inspect topology',
      nodes: [
        {
          id: 'ua-0',
          badge: 'Tier 1 · UI',
          icon: 'fas fa-laptop-code',
          title: 'Web Frontend',
          subtitle: 'React.js Responsive UI',
          metric: '100% Mobile Ready',
          metricIcon: 'fas fa-mobile-screen',
          tier: 'TIER 1 · WEB CLIENT',
          inspectorTitle: 'Responsive React Web Application',
          specs: ['Stack: React.js, Modern CSS Grid, Accessible UI'],
          filename: 'App.jsx',
          code: `export default function App() {\n  return <Portfolio owner="${safeName}" />;\n}`
        },
        {
          id: 'ua-1',
          badge: 'Tier 2 · API',
          icon: 'fas fa-cubes',
          title: 'Application Logic',
          subtitle: 'REST Services & Auth',
          metric: 'Fast JSON API',
          metricIcon: 'fas fa-bolt',
          tier: 'TIER 2 · SERVICE LAYER',
          inspectorTitle: 'RESTful Service Layer',
          specs: ['Architecture: Modular endpoints & validation'],
          filename: 'server.js',
          code: `// Sample REST endpoint\napp.get('/api/profile', (req, res) => res.json({ status: 'ok' }));`
        }
      ]
    },
    experience: [
      {
        id: 'exp-u1',
        year: '2024 – Present',
        company: 'Current Organization',
        role: `${safeTitle} — Full-Stack Web Applications`,
        tag: 'Current',
        current: true,
        pdfHeader: `Current Organization — ${safeTitle}`,
        pdfDuration: '2024 – Present',
        pdfRole: safeTitle,
        pdfClient: 'India · Software Engineering',
        bullets: [
          'Developed responsive frontend features and integrated RESTful backend APIs.',
          'Collaborated with product teams to improve reliability and user experience.'
        ]
      }
    ],
    projects: [
      {
        id: 'proj-u1',
        num: '01',
        companyId: 'exp-u1',
        title: 'Featured Portfolio Project',
        pdfTitle: 'Project 1: Featured Portfolio Project',
        role: safeTitle,
        team: 'Team: 3',
        period: '2024 – Present',
        categories: ['frontend', 'enterprise'],
        description: 'Sample flagship project — edit or replace this inside your Admin Panel.',
        bullets: [
          'Implemented clean UI components and modular REST API integration.',
          'Improved page load speed and mobile responsiveness across devices.'
        ],
        stack: ['React.js', 'Node.js', 'SQL'],
        pdfTech: 'React.js, Node.js, SQL · Team: 3',
        image: ''
      }
    ],
    education: [
      {
        id: 'edu-u1',
        icon: 'fas fa-university',
        degree: 'Bachelor of Technology (B.Tech)',
        institution: 'University / Institute Name',
        year: '2022',
        score: 'First Class'
      }
    ],
    pdfSettings: {
      templateId: 'executive-navy',
      accentColor: 'auto',
      fontFamily: 'auto',
      density: 'standard',
      sectionOrder: 'summary-skills-experience-education',
      showSummary: true,
      showSkills: true,
      showExperience: true,
      showEducation: true,
      bannerRole: safeTitle.toUpperCase(),
      footerText: `${safeName} · ${safeTitle} · Official CV`,
      includeAvatar: true
    },
    uiSettings: {
      defaultTheme: 'light',
      defaultAccent: 'blue'
    }
  };
}

export async function authenticateAnyUser(identifier, password, db) {
  const clean = String(identifier || '').trim().toLowerCase();
  if (!clean || !password) return null;

  // 1. Check Super Admin (Primary Portfolio Owner - Manoj)
  const primaryAuth = db?.auth || {};
  const matchesPrimary =
    clean === String(primaryAuth.username || 'admin').toLowerCase() ||
    (primaryAuth.email && clean === String(primaryAuth.email).toLowerCase());

  if (matchesPrimary) {
    const ok = await verifyPassword(password, primaryAuth);
    if (ok) {
      return {
        role: 'super_admin',
        userId: 'primary',
        username: primaryAuth.username || 'admin',
        displayName: primaryAuth.displayName || db?.profile?.fullName || 'Admin',
        portfolioSlug: 'primary'
      };
    }
  }

  // 2. Check Registered Sub-Users
  const users = Array.isArray(db?.users) ? db.users : [];
  for (const u of users) {
    const matchesUser =
      clean === String(u.username || '').toLowerCase() ||
      (u.email && clean === String(u.email).toLowerCase());
    if (matchesUser) {
      const ok = await verifyPassword(password, u);
      if (ok) {
        return {
          role: 'user',
          userId: u.id,
          username: u.username,
          displayName: u.displayName || u.username,
          portfolioSlug: u.portfolioSlug || u.username
        };
      }
    }
  }

  return null;
}

export async function registerUserWorkspace(db, { fullName, username, email, title, password }) {
  const slug = slugifyUsername(username);
  if (!slug || slug.length < 3) {
    throw new Error('Username must be at least 3 alphanumeric characters.');
  }
  if (!password || password.length < 4) {
    throw new Error('Password must be at least 4 characters.');
  }

  const primaryUser = String(db?.auth?.username || 'admin').toLowerCase();
  const existingUsers = Array.isArray(db?.users) ? db.users : [];
  if (
    slug === primaryUser ||
    slug === 'primary' ||
    slug === 'admin' ||
    existingUsers.some(
      (u) =>
        String(u.username).toLowerCase() === slug ||
        String(u.portfolioSlug).toLowerCase() === slug
    )
  ) {
    throw new Error(`Username "${slug}" is already taken. Choose a different username.`);
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const userId = 'usr-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);

  const newUserRecord = {
    id: userId,
    username: slug,
    portfolioSlug: slug,
    displayName: (fullName || slug).trim(),
    email: (email || '').trim(),
    passwordHash,
    salt,
    role: 'user',
    createdAt: new Date().toISOString(),
    lastPasswordChange: new Date().toISOString()
  };

  const starterPortfolio = createStarterPortfolio({ fullName, email, title });

  const nextDb = {
    ...db,
    users: [...existingUsers, newUserRecord],
    userPortfolios: {
      ...(db?.userPortfolios || {}),
      [userId]: starterPortfolio
    }
  };

  const sessionUser = {
    role: 'user',
    userId,
    username: slug,
    displayName: newUserRecord.displayName,
    portfolioSlug: slug
  };

  return { nextDb, sessionUser, newUserRecord };
}

export function resolveUserBySlug(db, slug) {
  if (!slug) return null;
  const clean = slug.toLowerCase();
  const users = Array.isArray(db?.users) ? db.users : [];
  return (
    users.find(
      (u) =>
        String(u.portfolioSlug || '').toLowerCase() === clean ||
        String(u.username || '').toLowerCase() === clean ||
        String(u.id || '').toLowerCase() === clean
    ) || null
  );
}

/**
 * Extracts a normalized portfolio view object (same shape as primary db)
 * for a given userId, falling back safely to the primary portfolio.
 */
export function getWorkspacePortfolioView(db, userId) {
  if (!userId || userId === 'primary') {
    return db;
  }
  const userPortfolio = db?.userPortfolios?.[userId];
  if (!userPortfolio) return db;
  const userRecord = (db?.users || []).find((u) => u.id === userId);
  return {
    ...userPortfolio,
    auth: userRecord || db.auth
  };
}
