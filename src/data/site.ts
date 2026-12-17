export const site = {
  name: 'Mohammed Iqbal V.',
  displayName: 'Iqbal V',
  role: 'Full Stack Developer | DevOps Engineer | IT Technical Support',
  shortRole: 'Developer | DevOps | Technical Support',
  location: 'Malappuram, Kerala, India',
  phone: '+91 9746252235',
  phoneHref: 'tel:+919746252235',
  email: 'iqbalvazahayil2468@gmail.com',
  github: 'https://github.com/mohammediqbalv',
  linkedin: 'https://www.linkedin.com/in/mohammed-iqbal-v/',
  instagram: 'https://www.instagram.com/iqbal_v___',
  bio: "I am an MCA graduate with a technical background in Full Stack Web Development, Python Development, DevOps Engineering, and IT Technical Support.\n\nI have knowledge of developing responsive web applications, building backend systems, working with databases, troubleshooting technical issues, and using modern software development and deployment tools.\n\nMy technical knowledge includes React.js, Node.js, Python, Django, Flask, SQL, MongoDB, Linux, Git, Docker, Jenkins, and AWS.\n\nI am also familiar with CI/CD pipelines, containerization, application deployment, cloud infrastructure fundamentals, system administration, and technical troubleshooting.\n\nI enjoy learning new technologies, developing practical software solutions, automating workflows, and solving real-world technical problems.",
  skills: [
    'HTML5', 'CSS3', 'JavaScript ES6+', 'React.js', 'Node.js', 'Express.js',
    'Python', 'Django', 'Flask', 'REST API Development', 'Responsive Web Design',
    'Frontend Development', 'Backend Development',
  ],
  devOpsSkills: [
    'Docker', 'Jenkins', 'Git', 'GitHub', 'Linux', 'CI/CD Pipelines',
    'Containerization', 'Build Automation', 'Deployment Automation',
    'Application Deployment', 'Version Control', 'DevOps Fundamentals',
  ],
  cloudSkills: [
    'Amazon Web Services (AWS)', 'AWS EC2', 'AWS IAM', 'AWS S3',
    'Cloud Infrastructure Fundamentals', 'Cloud Deployment',
    'Access and Identity Management',
  ],
  supportSkills: [
    'Hardware Troubleshooting', 'Software Troubleshooting', 'Windows Support',
    'Linux Administration', 'Application Support', 'System Administration Fundamentals',
    'Network Troubleshooting Fundamentals', 'Database Troubleshooting',
    'System Monitoring', 'User Support', 'Technical Documentation', 'Problem Solving',
  ],
  databaseSkills: [
    'MySQL', 'PostgreSQL', 'MongoDB', 'SQL', 'Database Management',
    'Database Queries', 'Database Design Fundamentals',
  ],
  toolSkills: [
    'Visual Studio Code', 'Postman', 'MongoDB Compass', 'GitHub', 'Docker CLI',
    'Jenkins', 'Linux Terminal', 'WordPress', 'Wix Studio', 'Vercel', 'Netlify',
  ],
  education: [
    {
      degree: 'Master of Computer Applications (MCA)',
      institution: 'MEA College of Engineering',
      university: 'APJ Abdul Kalam Technological University',
      duration: '2024–2026',
      status: 'Completed',
    },
    {
      degree: 'Bachelor of Computer Applications (BCA)',
      institution: 'Grace Valley College of Arts and Science',
      university: 'University of Calicut',
      duration: '2020–2023',
    },
  ],
  certifications: [
    {
      title: 'MERN Stack Development Certification',
      institution: 'AchieversIT',
      date: 'March 2025',
    },
    {
      title: 'Full Stack Web Development (MERN Stack)',
      institution: 'AchieversIT',
      duration: '2023–2024',
    },
  ],
  languages: ['English', 'Malayalam', 'Tamil'],
} as const;

export type SiteData = typeof site;
