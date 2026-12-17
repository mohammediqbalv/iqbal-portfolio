export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  category?: string;
  image: string;
  github: string;
  demo: string;
}

export const projects: Project[] = [
  {
    id: '01',
    title: 'Recipe Book',
    category: 'Full Stack Web Application',
    description:
      'A food social media platform for sharing recipes, publishing food-related posts, and exploring culinary content. Features include registration and authentication, recipe publishing, likes and comments, search and explore, responsive UI, REST API integration, MongoDB management, and user content sharing.',
    technologies: ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
    image: '',
    github: '',
    demo: '',
  },
  {
    id: '02',
    title: 'SecureKnock',
    category: 'Smart Home Security System',
    description:
      'A smart home security management system for visitor monitoring, complaint management, and communication across admin, police, and house-owner modules. Includes role-based authentication, visitor identification, Flutter mobile UI, REST APIs, and image processing.',
    technologies: ['Python', 'Django', 'MySQL', 'Flutter', 'OpenCV', 'REST APIs'],
    image: '',
    github: '',
    demo: '',
  },
  {
    id: '03',
    title: 'DevOps & Automation Practice',
    category: 'DevOps Engineering',
    description:
      'A collection of practical activities covering containerization, deployment automation, cloud technologies, and modern DevOps workflows.',
    technologies: ['Docker', 'Jenkins', 'AWS', 'Linux', 'Git', 'CI/CD Pipelines', 'Containerization', 'Deployment Automation'],
    image: '',
    github: '',
    demo: '',
  },
];
