export type Skill = {
  name: string;
  level: number;
};

export type SkillCategory = {
  category: string;
  skills: Skill[];
};

export type Experience = {
  company: string;
  role: string;
  duration: string;
  description: string;
  technologies: string[];
  achievements: string[];
  type: 'current' | 'past';
};

export type Project = {
  id: number;
  title: string;
  description: string;
  image: string;
  tags: string[];
  demoUrl: string;
  repoUrl: string;
  featured?: boolean;
  highlights?: string[];
  metrics?: { label: string; value: string }[];
};

export type Stat = {
  icon: string;
  label: string;
  value: string;
};

export type ContactMethod = {
  icon: string;
  label: string;
  value: string;
  href?: string;
  description?: string;
};

export type SocialLink = {
  icon: string;
  label: string;
  href: string;
  username: string;
  color: string;
};

export type NavItem = {
  name: string;
  href: string;
};

export type ProfileData = {
  name: string;
  tagline: string;
  bio: string;
  role: string;
  experience: string;
  specialization: string;
  coreSkills: string[];
  currentFocus: string;
  stats: Stat[];
  aboutBio: string[];
  coreExpertise: string[];
  experiences: Experience[];
  skillCategories: SkillCategory[];
  quickStats: { label: string; value: string }[];
  projects: Project[];
  contactMethods: ContactMethod[];
  socialLinks: SocialLink[];
  navItems: NavItem[];
  metadata: {
    title: string;
    description: string;
  };
};

export const profileData: ProfileData = {
  name: 'Ayush',
  tagline: 'Building Future-Forward Experiences',
  bio: 'Frontend developer who loves building immersive interfaces, exploring 3D web experiences, and using AI tools to level up my design workflow.',
  role: 'AI Automation Engineer',
  experience: '1+ year',
  specialization: 'Workflow Systems & Integrations',
  coreSkills: [
    'API Orchestration',
    'OAuth 2.0',
    'REST APIs',
    'React',
    'TypeScript',
    'Node.js',
  ],
  currentFocus: 'Building Scalable Automation Platforms',
  stats: [
    { icon: 'Code2', label: 'Year of Experience', value: '1+' },
    { icon: 'Sparkles', label: 'Projects Built', value: '3' },
    { icon: 'Zap', label: 'Technologies and AI tools known', value: '10+' },
    { icon: 'TrendingUp', label: 'Always Learning', value: '100%' },
  ],
  aboutBio: [
    'I am an <strong className="text-foreground">AI Automation Engineer</strong> with hands-on experience building workflow systems and integration platforms. I specialize in designing connector\'s frontend as well as backend logic that enable seamless communication between services.',
    'My work involves developing <strong className="text-foreground">API-driven architectures</strong>, implementing <strong className="text-foreground">OAuth authentication flows</strong>, orchestrating multi-step workflows, and building dynamic configuration interfaces that simplify complex automation logic.',
    'I focus on system thinking — understanding how triggers, actions, APIs, and user interactions connect into a reliable automation pipeline. <strong className="text-foreground">I don\'t just build interfaces; I build systems that make platforms work intelligently and efficiently.</strong>',
  ],
  coreExpertise: [
    'Workflow Automation',
    'API Orchestration',
    'OAuth 2.0',
    'REST APIs',
    'React',
    'TypeScript',
    'Node.js',
    'MongoDB',
    'AI Integrations',
    'System Design Fundamentals',
  ],
  experiences: [
    {
      company: 'Synchormedia Technologies',
      role: 'AI Automation Engineer (Contractual)',
      duration: 'October 2025 - Present',
      description:
        'Building and maintaining an automation and integrations platform by developing scalable connectors and workflow configurations. Responsible for implementing dynamic UI components, handling OAuth authentication flows, integrating third-party APIs, and resolving platform-level frontend issues to ensure seamless user experience.',
      technologies: [
        'React',
        'Next.js',
        'TypeScript',
        'TailwindCSS',
        'Node.js',
        'REST APIs',
        'OAuth',
        'Git',
        'Shadcn UI',
        'AI Integrations',
      ],
      achievements: [
        'Developed 15+ custom OAuth connectors for third-party integrations',
        'Improved platform performance by 40% through optimized React components',
        'Built dynamic workflow builder with drag-and-drop functionality',
        'Reduced integration setup time by 60% with automated configuration',
      ],
      type: 'current',
    },
    {
      company: 'Synchormedia Technologies',
      role: 'Frontend Developer Intern',
      duration: 'March 2025 - September 2025',
      description:
        'Contributed to the development of an automation and integrations platform by building connector configuration interfaces and workflow components. Assisted in implementing OAuth authentication flows, integrating third-party APIs, and resolving frontend issues to improve platform usability and performance.',
      technologies: [
        'React',
        'TypeScript',
        'TailwindCSS',
        'Node.js',
        'REST APIs',
        'OAuth 2.0',
        'Git',
        'AI Integrations',
      ],
      achievements: [
        'Built 10+ reusable UI components using TypeScript and React',
        'Implemented OAuth 2.0 authentication flows for 5+ connectors',
        'Collaborated with backend team to integrate 20+ REST APIs',
        'Fixed 50+ frontend bugs improving overall platform stability',
      ],
      type: 'past',
    },
    {
      company: 'Salesine Technologies',
      role: 'Web Developer Intern',
      duration: 'September 2024 - March 2025',
      description:
        'Contributed to the development of a dynamic LMS platform using Next.js and TailwindCSS, enhancing user experience through responsive design and interactive features.',
      technologies: [
        'Next.js',
        'TailwindCSS',
        'React',
        'GitHub',
        'TypeScript',
        'AI Tools',
        'Prompting',
        'Shadcn UI',
      ],
      achievements: [
        'Developed responsive LMS hero section',
        'Created interactive course cards with hover effects',
        'Collaborated with design team to implement pixel-perfect UI',
      ],
      type: 'past',
    },
  ],
  skillCategories: [
    {
      category: 'Frontend Frameworks',
      skills: [
        { name: 'React', level: 90 },
        { name: 'Next.js', level: 85 },
        { name: 'TypeScript', level: 80 },
      ],
    },
    {
      category: 'Styling & Animation',
      skills: [
        { name: 'TailwindCSS', level: 90 },
        { name: 'Framer Motion', level: 75 },
        { name: 'Shadcn UI', level: 85 },
      ],
    },
    {
      category: 'Backend & Database',
      skills: [
        { name: 'Node.js', level: 70 },
        { name: 'Supabase', level: 75 },
        { name: 'MongoDB', level: 65 },
      ],
    },
    {
      category: 'Tools & Workflow',
      skills: [
        { name: 'Git & GitHub', level: 85 },
        { name: 'REST APIs', level: 80 },
        { name: 'AI Tools', level: 90 },
      ],
    },
  ],
  quickStats: [
    { label: 'Years Experience', value: '1+' },
    { label: 'Repositories', value: '12' },
    { label: 'Technologies', value: '12+' },
    { label: 'Code Commits', value: '500+' },
  ],
  projects: [
    {
      id: 1,
      title: 'Netflix Landing Page',
      description:
        'A pixel-perfect, responsive clone of Netflix\'s landing page showcasing modern frontend development skills with precise layout structure, smooth transitions, and hover effects.',
      image: '/images/projects/netflix.jpg',
      tags: ['HTML', 'CSS', 'Responsive Design'],
      demoUrl: '#',
      repoUrl: 'https://github.com/AyushShanu/netflix-landing-page',
      featured: true,
      highlights: ['Pixel-perfect design', 'Fully responsive', 'Smooth animations'],
    },
    {
      id: 2,
      title: 'OpenDriveX',
      description:
        'A robust cloud storage backend system enabling users to upload, manage, and access files seamlessly through Express.js and MongoDB with Cloudinary integration.',
      image: '/images/projects/onedrive.jpg',
      tags: ['Node.js', 'Express', 'MongoDB', 'Cloudinary'],
      demoUrl: '#',
      repoUrl: 'https://github.com/AyushShanu/drive-project',
      featured: true,
      highlights: ['RESTful API', 'File management', 'Cloud integration'],
    },
    {
      id: 3,
      title: 'Next.js LMS',
      description:
        'Modern Learning Management System frontend built with Next.js and TypeScript, featuring course management, analytics dashboard, and seamless user interactions.',
      image: '/images/projects/lms.jpg',
      tags: ['Next.js', 'TypeScript', 'React', 'Shadcn UI'],
      demoUrl: '#',
      repoUrl: 'https://github.com/AyushShanu/LMs',
      featured: true,
      highlights: ['Dashboard analytics', 'Course management', 'Type-safe'],
    },
    {
      id: 4,
      title: 'Interactive Portfolio',
      description:
        'Immersive web experience featuring parallax scrolling, 3D elements, and advanced animations using GSAP, Lenis, and Three.js for smooth storytelling.',
      image: '/images/projects/portfolio.jpg',
      tags: ['Three.js', 'GSAP', 'Lenis', 'HTML Canvas'],
      demoUrl: '#',
      repoUrl: 'https://github.com/AyushShanu/my-potfolio',
      featured: true,
      highlights: ['3D graphics', 'Parallax effects', 'Smooth scrolling'],
    },
  ],
  contactMethods: [
    {
      icon: 'Mail',
      label: 'Email',
      value: 'dhuliyaayush1601@gmail.com',
      href: 'mailto:dhuliyaayush1601@gmail.com',
    },
    {
      icon: 'Phone',
      label: 'Phone',
      value: '+91 7037911601',
      href: 'tel:+917037911601',
    },
    {
      icon: 'MapPin',
      label: 'Location',
      value: 'India',
      description: 'Open to freelance projects, full-time opportunities, and collaborations',
    },
  ],
  socialLinks: [
    {
      icon: 'Github',
      label: 'GitHub',
      href: 'https://github.com/AyushShanu',
      username: '@AyushShanu',
      color: 'hover:bg-gray-100 dark:hover:bg-gray-800',
    },
    {
      icon: 'Linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/ayush-dhuliya-17a9ba240/',
      username: 'Ayush Dhuliya',
      color: 'hover:bg-blue-50 dark:hover:bg-blue-950',
    },
  ],
  navItems: [
    { name: 'Home', href: '#hero' },
    { name: 'About', href: '#about' },
    { name: 'Projects', href: '#projects' },
    { name: 'Experience', href: '#experience' },
    { name: 'Contact', href: '#contact' },
  ],
  metadata: {
    title: 'Futuristic Developer Portfolio',
    description: 'An interactive 3D portfolio showcasing frontend development, design, and AI integration',
  },
};

export function getProfileData(): ProfileData {
  return profileData;
}