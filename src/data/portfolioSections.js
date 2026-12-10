/**
 * Portfolio sections, camera inspection presets, verified personal content,
 * and Google Drive preview utilities for FUTUREVERSE — Anmol Kumar.
 */

export function extractGoogleDriveId(url) {
  if (!url) return null;
  const match = url.match(/\/file\/d\/([^/]+)/) || url.match(/[?&]id=([^&]+)/);
  return match ? match[1] : null;
}

export function getGoogleDrivePreviewUrls(driveUrl) {
  const driveFileId = extractGoogleDriveId(driveUrl);
  if (!driveFileId) {
    return {
      driveFileId: null,
      originalUrl: driveUrl || '',
      thumbnailUrl: '',
      directUrl: '',
    };
  }
  return {
    driveFileId,
    originalUrl: driveUrl,
    thumbnailUrl: `https://drive.google.com/thumbnail?id=${driveFileId}&sz=w1600`,
    directUrl: `https://lh3.googleusercontent.com/d/${driveFileId}`,
  };
}

export const PROFILE_PHOTO = {
  ...getGoogleDrivePreviewUrls(
    'https://drive.google.com/file/d/1gQOrPE7QuWvcgYVPQtoYzl9iHND2N75W/view?usp=drive_link'
  ),
  localUrl: '/images/anmol-profile.jpg',
  alt: 'Anmol Kumar — Developer Profile Photograph',
};

export const STUDIO_CAMERA_PRESETS = {
  outside: {
    position: [0, 1.68, 7.25],
    target: [0, 1.42, 2.6],
  },
  interiorOverview: {
    position: [0, 1.75, 2.1],
    target: [0, 1.25, -0.55],
  },
  desktopFirstPerson: {
    position: [0.0, 1.32, -1.62],
    target: [-0.02, 1.12, -2.49],
  },
};

export const PORTFOLIO_OBJECTS = {
  welcome: {
    id: 'welcome',
    navLabel: 'Home',
    objectName: 'Welcome Hologram',
    sectionTitle: 'Home',
    tagline: 'FUTUREVERSE // ANMOL KUMAR',
    accent: 'cyan',
    cameraPosition: [0, 2.02, 1.42],
    cameraTarget: [0, 2.24, -0.58],
    greeting: "HELLO, I'M",
    fullName: 'ANMOL KUMAR',
    headline: 'ASPIRING FULL-STACK DEVELOPER',
    subtitleLine: 'BCA STUDENT · SECOND YEAR · BIHAR, INDIA',
    summary:
      "I'm Anmol Kumar, a Bachelor of Computer Applications (BCA) student passionate about programming and software development.",
    bioParagraphs: [
      "I'm Anmol Kumar, a Bachelor of Computer Applications (BCA) student passionate about programming and software development.",
      "Currently, I'm strengthening my foundation in Python, C, and Web Development while exploring modern technologies and building practical projects.",
      'My goal is to become a skilled Full Stack Developer, develop meaningful digital solutions, and continuously grow as a software developer.',
    ],
    journeyCard: {
      title: 'FULL-STACK JOURNEY',
      status: 'Learning & Building',
      goal: 'Becoming a Full Stack Developer',
      period: '2026 – Present',
    },
    focusTechnologies: [
      { name: 'Python', role: 'Programming & Problem Solving', learning: false },
      { name: 'C', role: 'Programming Fundamentals', learning: false },
      { name: 'HTML & CSS', role: 'Web Development', learning: false },
      { name: 'JavaScript', role: 'Currently Learning', learning: true },
      { name: 'Git & GitHub', role: 'Version Control', learning: false },
    ],
    currentlyWorkingOn: [
      'Improving Python Programming',
      'Learning Full Stack Development',
      'Practicing Data Structures & Algorithms',
      'Building Personal Projects',
    ],
    quickStats: [
      { label: 'Education', value: 'BCA Student' },
      { label: 'Core Stack', value: '4+ Programming and Web Technologies' },
      { label: 'Projects', value: '5 Portfolio Projects' },
      { label: 'Approach', value: 'Continuous Learner' },
    ],
    socialLinks: {
      github: 'https://github.com/Anmolkumar108',
      linkedin: 'https://www.linkedin.com/in/anmol-kumar-361b90343/',
      leetcode: 'https://leetcode.com/u/anmolsingh001/',
      email: 'akanmolbhumihar09@gmail.com',
    },
    quickNav: [
      { id: 'projects', label: 'Explore My Projects' },
      { id: 'phone', label: 'Contact Me' },
      { id: 'photo', label: 'About Me' },
      { id: 'bookshelf', label: 'Education' },
      { id: 'keyboard', label: 'Technical Skills' },
      { id: 'trophy', label: 'Achievements' },
      { id: 'certificates', label: 'Certificates' },
    ],
  },

  computer: {
    id: 'computer',
    navLabel: 'Workstation',
    objectName: 'Developer Workstation (3 Monitors)',
    sectionTitle: 'Anmol Kumar Workstation',
    tagline: 'WORKSTATION // ANMOL KUMAR',
    accent: 'cyan',
    cameraPosition: [0.04, 1.28, -1.28],
    cameraTarget: [-0.02, 1.12, -2.49],
    summary:
      'Seated at the triple-monitor developer desk: Monitor 1 (About Me), Monitor 2 (My Projects), and Monitor 3 (Developer Dashboard).',
    highlights: [
      { label: 'Monitor 1 (Left)', value: 'About Anmol Kumar & Journey' },
      { label: 'Monitor 2 (Center)', value: '5 Personal Portfolio Projects' },
      { label: 'Monitor 3 (Right)', value: 'Skills, Education & Contact' },
      { label: 'Workstation', value: 'Seated Mode & Desktop OS' },
    ],
  },

  photo: {
    id: 'photo',
    navLabel: 'About',
    objectName: 'Developer Identity Card & Profile',
    sectionTitle: 'ABOUT ME',
    subtitle: 'Get to Know Me Better',
    tagline: 'IDENTITY // ANMOL KUMAR',
    accent: 'cyan',
    cameraPosition: [-0.85, 1.32, -1.18],
    cameraTarget: [0.05, 1.05, -2.25],
    summary:
      "Hello! I'm Anmol Kumar, a BCA student at Sityog Institute of Technology, affiliated with Aryabhatta Knowledge University (AKU), Patna, Bihar.",
    introParagraphs: [
      "Hello! I'm Anmol Kumar, a BCA student at Sityog Institute of Technology, affiliated with Aryabhatta Knowledge University (AKU), Patna, Bihar.",
      "I'm an aspiring Full Stack Developer with a strong interest in programming, web development, and software engineering.",
      "My journey in technology started with learning programming fundamentals, and since then, I've been continuously exploring new technologies and improving my development skills.",
    ],
    technicalJourney: [
      'I have learned programming fundamentals using Python and C, along with HTML and CSS for web development. I also use Git and GitHub to manage and maintain my coding projects.',
      'I believe in learning by doing. Instead of limiting myself to theoretical knowledge, I focus on practical implementation, solving programming problems, and building real-world projects.',
    ],
    interests: [
      'Full Stack Web Development',
      'Python Programming',
      'Software Development',
      'Data Structures & Algorithms',
      'Exploring New Technologies',
      'Building Innovative Projects',
    ],
    careerGoal: [
      'My primary goal is to become a skilled Full Stack Developer who can build complete, scalable, and user-friendly web applications.',
      "I'm committed to continuously learning, improving my problem-solving abilities, and turning ideas into meaningful digital products.",
    ],
    closingStatement:
      'I believe every great developer starts as a curious learner. My journey is just getting started!',
    aboutCards: [
      {
        title: 'Education',
        value: 'BCA – Sityog Institute of Technology',
        detail: 'Affiliated with Aryabhatta Knowledge University (AKU), Patna • 2025 – 2028 (Second Year)',
      },
      {
        title: 'Development',
        value: 'Aspiring Full Stack Developer',
        detail: 'Learning web technologies and building practical software projects step by step.',
      },
      {
        title: 'Current Focus',
        value: 'Python, Web Development & DSA',
        detail: 'Strengthening Python, C, HTML, CSS, JavaScript, and algorithmic problem solving.',
      },
      {
        title: 'Future Goal',
        value: 'Professional Full Stack Developer',
        detail: 'Building complete, scalable, and user-friendly digital products.',
      },
    ],
    identityCard: {
      name: 'Anmol Kumar',
      degree: 'BCA Student',
      role: 'Aspiring Full Stack Developer',
      location: 'Bihar, India',
      github: 'https://github.com/Anmolkumar108',
      linkedin: 'https://www.linkedin.com/in/anmol-kumar-361b90343/',
    },
  },

  bookshelf: {
    id: 'bookshelf',
    navLabel: 'Education',
    objectName: 'Bookshelf & Degree Frames',
    sectionTitle: 'EDUCATION',
    subtitle: 'My Academic Journey',
    tagline: 'ZONE 03 // ACADEMIC JOURNEY',
    accent: 'purple',
    cameraPosition: [-1.12, 1.62, -1.15],
    cameraTarget: [-3.05, 1.58, -1.15],
    summary:
      'Academic milestones from Matriculation and Intermediate under BSEB to ADCA and Bachelor of Computer Applications (BCA).',
    timeline: [
      {
        id: 'bca',
        index: '01',
        icon: 'graduation',
        title: 'BACHELOR OF COMPUTER APPLICATIONS (BCA)',
        statusBadge: 'Currently Pursuing | 2025 – 2028',
        statusDetail: 'Pursuing – Second Year',
        institution: 'Sityog Institute of Technology',
        affiliation: 'Aryabhatta Knowledge University (AKU), Patna',
        detail:
          "Currently pursuing a Bachelor's degree in Computer Applications, focusing on programming, computer science fundamentals, web development, data structures, and software development.",
        keyAreas: [
          'C Programming',
          'Python Programming',
          'Data Structures & Algorithms',
          'Database Management Systems',
          'Web Development',
          'Software Engineering',
        ],
      },
      {
        id: 'adca',
        index: '02',
        icon: 'diploma',
        title: 'ADCA – ADVANCED DIPLOMA IN COMPUTER APPLICATIONS',
        statusBadge: 'Completed',
        statusDetail: 'Completed',
        institution: 'Computer Training / Coaching Institute',
        affiliation: null,
        detail:
          'Completed an Advanced Diploma in Computer Applications, gaining foundational knowledge of computer applications, office productivity tools, accounting software, and essential IT concepts.',
        keyAreas: [
          'MS Office',
          'Tally',
          'Computer Fundamentals',
          'Office Applications',
          'Basic IT Skills',
        ],
      },
      {
        id: 'class12',
        index: '03',
        icon: 'intermediate',
        title: 'CLASS 12TH – INTERMEDIATE',
        statusBadge: 'BSEB • Passing Year: 2025',
        statusDetail: 'Percentage: 62.2%',
        institution: 'Rajkiyakrit Janta Uchch Vidyalaya, Sirari',
        affiliation: 'Board: BSEB',
        qualification: 'Intermediate',
        percentage: '62.2%',
        year: '2025',
        detail:
          'Successfully completed Senior Secondary Education under the Bihar School Examination Board.',
        keyAreas: ['Intermediate', 'Board: BSEB', 'Percentage: 62.2%'],
      },
      {
        id: 'class10',
        index: '04',
        icon: 'matriculation',
        title: 'CLASS 10TH – MATRICULATION',
        statusBadge: 'BSEB • Passing Year: 2023',
        statusDetail: 'Percentage: 66.8%',
        institution: 'Shri Sitaram Radheshyam High School, Mahsura',
        affiliation: 'Board: BSEB',
        qualification: 'Matriculation',
        percentage: '66.8%',
        year: '2023',
        detail:
          'Successfully completed Secondary Education under the Bihar School Examination Board.',
        keyAreas: ['Matriculation', 'Board: BSEB', 'Percentage: 66.8%'],
      },
    ],
  },

  keyboard: {
    id: 'keyboard',
    navLabel: 'Skills',
    objectName: 'Skill Panels & Workstation Keyboard',
    sectionTitle: 'TECHNICAL SKILLS',
    subtitle: 'Technologies I Work With & Currently Explore',
    tagline: 'ZONE 04 // HOLOGRAPHIC SKILL PANELS',
    accent: 'cyan',
    cameraPosition: [1.35, 1.65, -1.25],
    cameraTarget: [2.42, 2.02, -3.08],
    summary:
      'Honest overview of programming languages, web technologies, development tools, and areas currently being learned—without invented ratings.',
    categories: [
      {
        id: 'programming-languages',
        index: '01',
        name: 'Programming Languages',
        tag: 'PANEL 01 // CORE PROGRAMMING',
        accent: 'cyan',
        skills: [
          {
            name: 'Python',
            category: 'Programming Languages',
            description: 'Programming fundamentals, logic building and problem solving.',
            status: 'Practicing',
            icon: 'PY',
          },
          {
            name: 'C',
            category: 'Programming Languages',
            description: 'Programming fundamentals and basic logic development.',
            status: 'Familiar',
            icon: 'C',
          },
        ],
      },
      {
        id: 'web-technologies',
        index: '02',
        name: 'Web Technologies',
        tag: 'PANEL 02 // FRONTEND MARKUP & STYLE',
        accent: 'purple',
        skills: [
          {
            name: 'HTML',
            category: 'Web Technologies',
            description: 'Web page structure and semantic markup.',
            status: 'Practicing',
            icon: '<>',
          },
          {
            name: 'CSS',
            category: 'Web Technologies',
            description: 'Styling, layouts and responsive design fundamentals.',
            status: 'Practicing',
            icon: '#',
          },
        ],
      },
      {
        id: 'development-tools',
        index: '03',
        name: 'Development Tools',
        tag: 'PANEL 03 // TOOLING & WORKFLOW',
        accent: 'cyan',
        skills: [
          {
            name: 'Git',
            category: 'Development Tools',
            description: 'Version control and tracking development changes.',
            status: 'Practicing',
            icon: 'GIT',
          },
          {
            name: 'GitHub',
            category: 'Development Tools',
            description: 'Code hosting and repository management.',
            status: 'Practicing',
            icon: 'GH',
          },
          {
            name: 'Visual Studio Code',
            category: 'Development Tools',
            description: 'Code editor and development environment.',
            status: 'Practicing',
            icon: 'VS',
          },
          {
            name: 'Expo Go',
            category: 'Development Tools',
            description: 'Mobile application testing and preview.',
            status: 'Familiar',
            icon: 'EXP',
          },
        ],
      },
      {
        id: 'currently-learning',
        index: '04',
        name: 'Currently Learning',
        tag: 'PANEL 04 // ACTIVE EXPLORATION',
        accent: 'purple',
        skills: [
          {
            name: 'Full Stack Web Development',
            category: 'Currently Learning',
            description: 'Building end-to-end web skills across JavaScript, frontend workflows, and backend APIs.',
            status: 'Learning',
            icon: 'FS',
          },
          {
            name: 'Basic Cybersecurity',
            category: 'Currently Learning',
            description: 'Exploring foundational security principles and safe software practices.',
            status: 'Learning',
            icon: 'SEC',
          },
        ],
      },
    ],
  },

  projects: {
    id: 'projects',
    navLabel: 'Projects',
    objectName: 'Right Wall Project Displays',
    sectionTitle: 'MY PROJECTS',
    subtitle: "Things I've Built",
    tagline: 'ZONE 05 // PROJECT SHOWCASE WALL',
    accent: 'purple',
    cameraPosition: [1.05, 1.68, 0.04],
    cameraTarget: [3.15, 1.7, 0],
    summary:
      'A collection of projects where I turn ideas into practical applications. Each project represents a step in my learning journey, helping me explore new technologies, solve problems, and improve my development skills.',
    items: [
      {
        id: 'studymate-ai',
        index: '01',
        title: 'STUDYMATE AI',
        headlineRole: 'AI-Powered Android Application',
        category: 'Android App',
        status: 'Built',
        accent: '#00d4ff',
        description:
          'An intelligent student productivity application designed to simplify academic life. It combines AI-powered learning assistance, smart study planning, task management, and productivity tools in one mobile application.',
        features: [
          'AI-powered learning assistance',
          'Smart study planning',
          'Task management workflows',
          'Student productivity tools',
        ],
        tech: ['React Native', 'Expo', 'TypeScript', 'FastAPI', 'Python', 'PostgreSQL'],
        github: 'https://github.com/Anmolkumar108/StudyMate-AI-Android-APK',
        demo: 'https://study-mate-ai-android-apk.vercel.app/download',
        demoLabel: 'Download APK / Live',
      },
      {
        id: 'kisansetu',
        index: '02',
        title: 'KISANSETU',
        headlineRole: 'Farmer-to-Market Web Platform',
        category: 'Hackathon Project',
        status: 'Developed & Deployed',
        accent: '#10b981',
        description:
          'A hackathon project designed to connect farmers directly with buyers. The platform focuses on transparent agricultural trading, smart supply pooling, crop listings, logistics support, and AI-assisted fair pricing.',
        features: [
          'Farmer registration',
          'Buyer connection',
          'Crop listings',
          'Transparent pricing',
          'Smart supply pooling',
          'Logistics support',
          'AI-assisted fair pricing',
        ],
        tech: ['Hackathon Project', 'AgriTech Platform', 'Supply Pooling', 'AI Fair Pricing'],
        github: 'https://github.com/Anmolkumar108/Hackathon-Project',
        demo: 'https://code-builder-project.vercel.app/',
        demoLabel: 'Live Website',
      },
      {
        id: 'sanskari-ai',
        index: '03',
        title: 'SANSKARI AI ASSISTANT',
        headlineRole: 'Intelligent Desktop Voice Assistant',
        category: 'Desktop AI Application',
        status: 'Built',
        accent: '#8b5cf6',
        description:
          'A Python-based personal AI assistant that enables voice conversations, desktop automation, intelligent search, and screen analysis through an interactive desktop interface.',
        features: [
          'Real-time voice conversations',
          'Desktop automation commands',
          'Intelligent search assistance',
          'Interactive screen analysis',
        ],
        tech: ['Python', 'Google Gemini Live', 'LiveKit', 'PyQt6', 'SQLite'],
        github: 'https://github.com/Anmolkumar108/Sanskari-AI-Assistant',
        demo: null,
      },
      {
        id: 'calculator-app',
        index: '04',
        title: 'CALCULATOR APP',
        headlineRole: 'Multi-Functional Desktop Calculator',
        category: 'Desktop Application',
        status: 'Built',
        accent: '#f59e0b',
        description:
          'A feature-rich Python desktop application combining standard and scientific calculations with financial utilities, health calculators, unit conversions, calculation history, voice functionality, and an AI assistant section.',
        features: [
          'Standard & scientific calculations',
          'Financial & health calculators',
          'Unit conversions & calculation history',
          'Voice functionality & AI assistant section',
        ],
        tech: ['Python', 'CustomTkinter', 'SQLite', 'SymPy'],
        github: 'https://github.com/Anmolkumar108/Calculator-App-Py',
        demo: null,
      },
      {
        id: 'futureverse',
        index: '05',
        title: 'FUTUREVERSE',
        headlineRole: 'Interactive 3D Developer Portfolio',
        category: '3D Web Experience',
        status: 'Live & Deployed',
        accent: '#38bdf8',
        description:
          'An immersive 3D portfolio experience designed to showcase my profile, technical skills, education, projects, achievements, and development journey through an interactive virtual workspace.',
        features: [
          'Interactive 3D room',
          'Character movement & smart navigation',
          'Interactive objects & holographic information displays',
          'Developer workstation & portfolio exploration',
        ],
        tech: ['React', 'Three.js', 'React Three Fiber', 'GSAP', 'Tailwind CSS'],
        github: 'https://github.com/Anmolkumar108/interactive-3d-portfolio',
        demo: 'https://interactive-3d-portfolio-ten.vercel.app/',
        demoLabel: 'Live Portfolio',
      },
    ],
  },

  trophy: {
    id: 'trophy',
    navLabel: 'Achievements',
    objectName: 'Trophy Showcase Pedestals',
    sectionTitle: 'HACKATHON ACHIEVEMENTS',
    subtitle: 'Learning Through Innovation & Collaboration',
    tagline: 'ZONE 06 // HACKATHON PARTICIPATION',
    accent: 'cyan',
    cameraPosition: [1.32, 1.24, -1.32],
    cameraTarget: [2.52, 0.96, -2.52],
    summary:
      'Participating in hackathons has given me opportunities to collaborate with teammates, explore innovative ideas, work on practical problems, and experience time-bound project development.',
    awards: [
      {
        id: 'hacksphere-2',
        index: '01',
        title: 'HACKSPHERE 2.0 (2K26)',
        event: 'HackSphere 2.0',
        date: '2–3 December 2026',
        duration: '24 Hours',
        organizer:
          'Department of Computer Science & Engineering, Sityog University, Aurangabad, Bihar',
        recognition: 'Certificate of Participation',
        detail:
          'Participated in a 24-hour hackathon organized by the Department of Computer Science & Engineering, Sityog University, Aurangabad, Bihar.',
        certificate: getGoogleDrivePreviewUrls(
          'https://drive.google.com/file/d/1F2IqP-AlM31vxIiwRoqGvXJtnTyM4Ot2/view?usp=drive_link'
        ),
      },
      {
        id: 'hacksphere-2k25',
        index: '02',
        title: 'HACKSPHERE 2K25',
        event: 'HackSphere 2K25',
        date: '15–16 November 2025',
        duration: '24 Hours',
        organizer:
          'Department of Computer Science & Engineering, Sityog Institute of Technology, Aurangabad, Bihar',
        recognition: 'Certificate of Participation',
        detail:
          'Participated in a 24-hour hackathon organized by the Department of Computer Science & Engineering, Sityog Institute of Technology, Aurangabad, Bihar.',
        certificate: getGoogleDrivePreviewUrls(
          'https://drive.google.com/file/d/11YZHy9lm7iCjPBE7SYowwS6L-B3cOBcv/view?usp=drive_link'
        ),
      },
    ],
  },

  certificates: {
    id: 'certificates',
    navLabel: 'Certificates',
    objectName: 'Certificate Glass Frames',
    sectionTitle: 'CERTIFICATIONS & LEARNING',
    subtitle: 'Continuous Learning, Skill Development & Recognition',
    tagline: 'ZONE 07 // VERIFIED CERTIFICATES',
    accent: 'purple',
    cameraPosition: [-1.22, 1.64, 1.4],
    cameraTarget: [-3.15, 1.64, 1.4],
    summary:
      'Eight individual certificates framed on the glass wall, each featuring high-resolution previews with zoom and original verification links.',
    credentials: [
      {
        id: 'cert-01',
        index: '01',
        title: 'HackSphere 2.0',
        description: 'Certificate associated with participation in HackSphere 2.0.',
        ...getGoogleDrivePreviewUrls(
          'https://drive.google.com/file/d/1F2IqP-AlM31vxIiwRoqGvXJtnTyM4Ot2/view?usp=drive_link'
        ),
      },
      {
        id: 'cert-02',
        index: '02',
        title: 'HackSphere 2K25',
        description: 'Certificate associated with participation in HackSphere 2K25.',
        ...getGoogleDrivePreviewUrls(
          'https://drive.google.com/file/d/11YZHy9lm7iCjPBE7SYowwS6L-B3cOBcv/view?usp=drive_link'
        ),
      },
      {
        id: 'cert-03',
        index: '03',
        title: 'Cybersecurity Finance Certificate',
        description:
          'Certificate preview linked from Google Drive. View the original certificate image for printed title and details.',
        ...getGoogleDrivePreviewUrls(
          'https://drive.google.com/file/d/17FMdl7X6FySwWyFs5fyDSNEUOwPTV9qJ/view?usp=drive_link'
        ),
      },
      {
        id: 'cert-04',
        index: '04',
        title: 'Full Stack Development',
        description: 'Certificate related to Full Stack Development learning.',
        ...getGoogleDrivePreviewUrls(
          'https://drive.google.com/file/d/1ebmZwD06gsnh8lLxs2KeqHdVK2QmFMZm/view?usp=drive_link'
        ),
      },
      {
        id: 'cert-05',
        index: '05',
        title: 'ADCA',
        description: 'Advanced Diploma in Computer Applications.',
        ...getGoogleDrivePreviewUrls(
          'https://drive.google.com/file/d/1SZPHP67Ukiib9kSYWNKa-DGrYVw54LDj/view?usp=drive_link'
        ),
      },
      {
        id: 'cert-06',
        index: '06',
        title: 'Generative AI Literacy',
        description: 'Certificate related to Generative AI Literacy.',
        ...getGoogleDrivePreviewUrls(
          'https://drive.google.com/file/d/15TroUclMpxjsvePLh_nD98W7XiGCTYcj/view?usp=drive_link'
        ),
      },
      {
        id: 'cert-07',
        index: '07',
        title: 'Python Developer Certification',
        issuer: 'freeCodeCamp.org',
        date: 'September 15, 2026',
        description:
          'Completed the freeCodeCamp Python Developer Certification (~300 hours of coursework covering Python fundamentals, problem solving, and practical coding).',
        localUrl: '/images/cert-python.png',
        ...getGoogleDrivePreviewUrls(
          'https://drive.google.com/file/d/1CQXL6vfwxQY4Ypt0tILnNMGGJEwyAXHE/view?usp=drive_link'
        ),
        originalUrl:
          'https://www.freecodecamp.org/certification/fcc-3e6a0b5f-a676-438e-b2ae-106895a3057c/python-v9',
      },
      {
        id: 'cert-08',
        index: '08',
        title: 'Deloitte Technology Job Simulation',
        issuer: 'Deloitte • Forage',
        date: 'December 9, 2026',
        description:
          'Certificate of Completion for completing Deloitte’s practical real-world Technology Job Simulation tasks in Coding and Software Development (Issued by Forage • Verification Codes: 6b1973410a9b61d295b19e64 / 6b196db71d024dcb74723274).',
        localUrl: '/images/cert-deloitte.png',
        thumbnailUrl: '/images/cert-deloitte.png',
        directUrl: '/images/cert-deloitte.png',
        originalUrl: '/certificates/deloitte-technology-simulation.pdf',
      },
    ],
  },

  phone: {
    id: 'phone',
    navLabel: 'Contact',
    objectName: 'Communication Terminal',
    sectionTitle: "LET'S CONNECT",
    subtitle: "Have an idea or want to collaborate? Let's connect.",
    tagline: 'ZONE 08 // COMMUNICATION TERMINAL',
    accent: 'cyan',
    cameraPosition: [1.22, 1.28, 1.26],
    cameraTarget: [2.35, 1.05, 2.38],
    summary:
      "I'm always interested in connecting with fellow developers, exploring new technologies, discussing ideas, and learning from new experiences.",
    email: 'akanmolbhumihar09@gmail.com',
    emailStatusNote: null,
    resume: {
      available: false,
      url: null,
      label: 'Download Resume',
      statusNote: 'Resume PDF will activate once the official PDF file is provided.',
    },
    links: [
      {
        label: 'GitHub',
        handle: 'github.com/Anmolkumar108',
        url: 'https://github.com/Anmolkumar108',
      },
      {
        label: 'LinkedIn',
        handle: 'linkedin.com/in/anmol-kumar-361b90343',
        url: 'https://www.linkedin.com/in/anmol-kumar-361b90343/',
      },
      {
        label: 'LeetCode',
        handle: 'leetcode.com/u/anmolsingh001',
        url: 'https://leetcode.com/u/anmolsingh001/',
      },
      {
        label: 'Email',
        handle: 'akanmolbhumihar09@gmail.com',
        url: 'mailto:akanmolbhumihar09@gmail.com',
      },
    ],
  },
};

export const PORTFOLIO_NAV_ORDER = [
  'welcome',
  'photo',
  'bookshelf',
  'keyboard',
  'projects',
  'trophy',
  'certificates',
  'phone',
];
