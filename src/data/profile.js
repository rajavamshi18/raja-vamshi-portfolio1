// All portfolio content lives here. Entries marked PLACEHOLDER should be replaced with real details.

export const profile = {
  firstName: 'Raja Vamshi',
  lastName: 'Ranga',
  title: 'Java Full Stack Developer',
  tagline: 'I build reliable Spring Boot services and clean, responsive web interfaces.',
  location: 'India', // PLACEHOLDER
  email: 'rajavamshiranga@gmail.com',
  whatsapp: '917032074873', // country code + number, digits only
  whatsappMessage: "Hi Raja, I saw your portfolio and I'd like to connect.",
  resumeUrl: '', // PLACEHOLDER: put resume.pdf in /public and set '/resume.pdf'
  socials: [
    { label: 'GitHub', url: 'https://github.com/rajavamshi18' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/raja-vamshi-ranga-62aa551a5/' },
  ],
};

export const about = [
  // PLACEHOLDER
  'I am a Java full stack developer who enjoys turning business requirements into well-structured, testable software. On the backend I work with Java, Spring Boot and microservices; on the frontend I build responsive interfaces with React and Angular.',
  'I care about clean APIs, readable code, and shipping features that are easy to maintain and scale.',
];

export const skillGroups = [
  { name: 'Backend', items: ['Java', 'Spring Boot', 'Spring MVC', 'Spring Security', 'Hibernate / JPA', 'REST APIs', 'Microservices'] },
  { name: 'Frontend', items: ['React', 'Angular', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS'] },
  { name: 'Data', items: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Kafka'] },
  { name: 'DevOps and cloud', items: ['Docker', 'Kubernetes', 'AWS', 'Jenkins', 'Git', 'Maven'] },
  { name: 'Testing', items: ['JUnit', 'Mockito', 'Postman'] },
];

export const projects = [
  // PLACEHOLDER projects
  {
    title: 'Order management platform',
    description: 'Microservice-based ordering system with REST APIs, JWT authentication, and an admin dashboard.',
    tech: ['Spring Boot', 'Spring Security', 'MySQL', 'React', 'Docker'],
    repo: '',
    live: '',
  },
  {
    title: 'Employee portal',
    description: 'Role-based portal for leave requests, approvals and reporting, with paginated search and audit logs.',
    tech: ['Java', 'Hibernate', 'PostgreSQL', 'Angular'],
    repo: '',
    live: '',
  },
  {
    title: 'Real-time notification service',
    description: 'Event-driven service that consumes Kafka topics and pushes updates to clients over WebSockets.',
    tech: ['Spring Boot', 'Kafka', 'Redis', 'WebSocket'],
    repo: '',
    live: '',
  },
];

export const experience = [
  // PLACEHOLDER experience
  {
    role: 'Java Full Stack Developer',
    company: 'Company name',
    period: '20XX - Present',
    points: [
      'Built and maintained Spring Boot microservices and REST APIs.',
      'Developed responsive UI features in React.',
      'Wrote unit and integration tests with JUnit and Mockito.',
    ],
  },
  {
    role: 'Software Engineer',
    company: 'Company name',
    period: '20XX - 20XX',
    points: ['Implemented backend modules with Java and Hibernate.', 'Collaborated in agile sprints and code reviews.'],
  },
];

export const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
];
