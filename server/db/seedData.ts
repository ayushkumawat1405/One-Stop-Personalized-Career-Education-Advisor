import { Career, Resource, AssessmentQuestion } from '../../src/types';

export const INITIAL_SKILLS: { name: string; category: string }[] = [
  // Programming & Web
  { name: 'Python', category: 'Programming' },
  { name: 'JavaScript', category: 'Programming' },
  { name: 'TypeScript', category: 'Programming' },
  { name: 'Java', category: 'Programming' },
  { name: 'C++', category: 'Programming' },
  { name: 'HTML & CSS', category: 'Web Development' },
  { name: 'React', category: 'Web Development' },
  { name: 'Node.js', category: 'Web Development' },
  { name: 'Next.js', category: 'Web Development' },
  { name: 'REST APIs', category: 'Web Development' },
  { name: 'GraphQL', category: 'Web Development' },
  
  // Data & Analytics
  { name: 'SQL', category: 'Data' },
  { name: 'Excel', category: 'Data' },
  { name: 'Statistics', category: 'Data' },
  { name: 'Power BI', category: 'Data' },
  { name: 'Tableau', category: 'Data' },
  { name: 'Data Visualization', category: 'Data' },
  { name: 'Pandas & NumPy', category: 'Data' },
  { name: 'Machine Learning', category: 'Data' },
  { name: 'Deep Learning', category: 'Data' },
  { name: 'Data Modeling', category: 'Data' },
  { name: 'R', category: 'Data' },
  { name: 'BigQuery', category: 'Data' },

  // Cloud & Infrastructure & Security
  { name: 'Git & GitHub', category: 'DevOps' },
  { name: 'Docker', category: 'DevOps' },
  { name: 'Kubernetes', category: 'DevOps' },
  { name: 'AWS Basics', category: 'Cloud' },
  { name: 'Linux Basics', category: 'Systems' },
  { name: 'CI/CD Pipelines', category: 'DevOps' },
  { name: 'Network Security', category: 'Cybersecurity' },
  { name: 'Ethical Hacking', category: 'Cybersecurity' },
  { name: 'SIEM Tools', category: 'Cybersecurity' },

  // Design & UX
  { name: 'Figma', category: 'Design' },
  { name: 'UI Design', category: 'Design' },
  { name: 'UX Research', category: 'Design' },
  { name: 'Wireframing & Prototyping', category: 'Design' },
  { name: 'Design Systems', category: 'Design' },
  { name: 'Information Architecture', category: 'Design' },
  { name: 'Usability Testing', category: 'Design' },

  // Business, Finance & Management
  { name: 'Product Strategy', category: 'Business' },
  { name: 'Agile & Scrum', category: 'Business' },
  { name: 'User Stories', category: 'Business' },
  { name: 'Market Research', category: 'Business' },
  { name: 'Financial Modeling', category: 'Finance' },
  { name: 'Corporate Finance', category: 'Finance' },
  { name: 'Valuation', category: 'Finance' },
  { name: 'SEO & SEM', category: 'Marketing' },
  { name: 'Google Analytics', category: 'Marketing' },
  { name: 'Content Marketing', category: 'Marketing' },
  { name: 'Conversion Optimization', category: 'Marketing' },

  // Soft & Foundational Skills
  { name: 'Problem Solving', category: 'Foundational' },
  { name: 'Communication', category: 'Foundational' },
  { name: 'Critical Thinking', category: 'Foundational' },
  { name: 'Project Management', category: 'Foundational' },
  { name: 'Data Storytelling', category: 'Foundational' }
];

export const INITIAL_CAREERS: Career[] = [
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    category: 'Data',
    description: 'Transform raw data into meaningful business insights, charts, and dashboards to guide strategic decisions.',
    overview: 'As a Data Analyst, you inspect, cleanse, and model complex datasets using tools like SQL, Excel, and Power BI. You answer questions like "Why did sales drop last month?" and present clear findings to stakeholders.',
    salaryRange: '$65,000 - $95,000 / year',
    jobGrowth: '+23% (Much faster than average)',
    difficulty: 'Beginner-Friendly',
    estimatedEffort: '3 - 6 months',
    requiredSkills: [
      { name: 'SQL', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Excel', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Statistics', importance: 'critical', minimumLevel: 'Beginner' },
      { name: 'Power BI', importance: 'important', minimumLevel: 'Beginner' },
      { name: 'Data Visualization', importance: 'important', minimumLevel: 'Intermediate' },
      { name: 'Problem Solving', importance: 'critical', minimumLevel: 'Intermediate' }
    ],
    preferredSkills: ['Python', 'Tableau', 'Data Storytelling'],
    educationFit: ['Computer Science', 'Information Technology', 'Mathematics', 'Statistics', 'Business', 'Economics', 'Engineering'],
    alignedInterests: ['Data', 'Technology', 'Business', 'Research'],
    workStyles: ['Remote', 'Hybrid', 'Flexible'],
    typicalLearningPhases: [
      { phase: 1, title: 'Foundations of Data', description: 'Master spreadsheet modeling, formulas, pivot tables, and statistical intuition.', skills: ['Excel', 'Statistics'] },
      { phase: 2, title: 'Relational Databases & SQL', description: 'Write queries, joins, aggregations, and subqueries to pull real data.', skills: ['SQL'] },
      { phase: 3, title: 'Business Intelligence & Dashboards', description: 'Connect data models into interactive executive dashboards.', skills: ['Power BI', 'Data Visualization'] },
      { phase: 4, title: 'Python for Analysis', description: 'Use pandas and numpy to automate data cleaning and run exploratory analysis.', skills: ['Python', 'Pandas & NumPy'] },
      { phase: 5, title: 'Portfolio & Interview Ready', description: 'Build 2 capstone projects solving real business problems and practice case studies.', skills: ['Data Storytelling', 'Communication'] }
    ],
    relatedCareerIds: ['business-analyst', 'data-scientist', 'financial-analyst'],
    recommendedResourceIds: ['res-sql-1', 'res-excel-1', 'res-stats-1', 'res-pbi-1', 'res-py-1']
  },
  {
    id: 'software-developer',
    title: 'Software Developer',
    category: 'Technology',
    description: 'Design, write, test, and maintain software applications, APIs, and user-facing digital systems.',
    overview: 'Software Developers turn ideas into reliable code. You build modern web apps, backend microservices, and databases while collaborating with product designers and engineers to build robust software products.',
    salaryRange: '$75,000 - $125,000 / year',
    jobGrowth: '+25% (High demand)',
    difficulty: 'Moderate',
    estimatedEffort: '6 - 9 months',
    requiredSkills: [
      { name: 'JavaScript', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'HTML & CSS', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'React', importance: 'important', minimumLevel: 'Intermediate' },
      { name: 'Node.js', importance: 'important', minimumLevel: 'Beginner' },
      { name: 'Git & GitHub', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Problem Solving', importance: 'critical', minimumLevel: 'Intermediate' }
    ],
    preferredSkills: ['TypeScript', 'SQL', 'REST APIs', 'Docker'],
    educationFit: ['Computer Science', 'Information Technology', 'Software Engineering', 'Mathematics', 'Engineering'],
    alignedInterests: ['Technology', 'Creativity', 'Problem Solving'],
    workStyles: ['Remote', 'Hybrid', 'On-site'],
    typicalLearningPhases: [
      { phase: 1, title: 'Programming Fundamentals', description: 'Core syntax, variables, loops, data structures, and algorithms.', skills: ['JavaScript', 'Problem Solving'] },
      { phase: 2, title: 'Web Building Blocks', description: 'Semantic HTML, responsive CSS, DOM manipulation, and Git workflow.', skills: ['HTML & CSS', 'Git & GitHub'] },
      { phase: 3, title: 'Frontend Frameworks', description: 'Component architecture, reactive state, and modern UI creation with React.', skills: ['React', 'TypeScript'] },
      { phase: 4, title: 'Backend & APIs', description: 'Server-side logic, routing, REST endpoints, and database connectivity.', skills: ['Node.js', 'REST APIs', 'SQL'] },
      { phase: 5, title: 'Full-Stack Projects & Deployment', description: 'Build and deploy full applications, write unit tests, and prepare for coding interviews.', skills: ['Docker', 'CI/CD Pipelines'] }
    ],
    relatedCareerIds: ['cloud-engineer', 'devops-engineer', 'mobile-developer'],
    recommendedResourceIds: ['res-js-1', 'res-react-1', 'res-node-1', 'res-git-1']
  },
  {
    id: 'ui-ux-designer',
    title: 'UI/UX Designer',
    category: 'Design',
    description: 'Design intuitive, accessible, and delightful digital user interfaces, experiences, and design systems.',
    overview: 'UI/UX Designers solve user friction. You conduct customer research, map user flows, build wireframes, and design production-ready UI in Figma while maintaining design system consistency.',
    salaryRange: '$70,000 - $110,000 / year',
    jobGrowth: '+16% (Strong demand)',
    difficulty: 'Beginner-Friendly',
    estimatedEffort: '4 - 6 months',
    requiredSkills: [
      { name: 'Figma', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'UI Design', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'UX Research', importance: 'critical', minimumLevel: 'Beginner' },
      { name: 'Wireframing & Prototyping', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Communication', importance: 'important', minimumLevel: 'Intermediate' }
    ],
    preferredSkills: ['Design Systems', 'Usability Testing', 'HTML & CSS'],
    educationFit: ['Design', 'Computer Science', 'Human-Computer Interaction', 'Psychology', 'Arts', 'Communications'],
    alignedInterests: ['Design', 'Creativity', 'Technology', 'Research'],
    workStyles: ['Remote', 'Hybrid', 'Flexible'],
    typicalLearningPhases: [
      { phase: 1, title: 'Design Principles & Typography', description: 'Visual hierarchy, typography scales, contrast, spacing grids, and color theory.', skills: ['UI Design'] },
      { phase: 2, title: 'Figma Mastery & Prototyping', description: 'Components, autolayout, responsive constraints, and clickable interactive prototypes.', skills: ['Figma', 'Wireframing & Prototyping'] },
      { phase: 3, title: 'User Research & Journey Mapping', description: 'User interviews, personas, information architecture, and heuristic evaluations.', skills: ['UX Research', 'Information Architecture'] },
      { phase: 4, title: 'Design Systems & Testing', description: 'Building atomic component libraries and running usability validation tests.', skills: ['Design Systems', 'Usability Testing'] },
      { phase: 5, title: 'Case Study Portfolio', description: 'Document 2 comprehensive end-to-end case studies detailing the problem, iterations, and outcome.', skills: ['Communication', 'Data Storytelling'] }
    ],
    relatedCareerIds: ['product-manager', 'user-researcher'],
    recommendedResourceIds: ['res-figma-1', 'res-ux-1', 'res-ui-1']
  },
  {
    id: 'product-manager',
    title: 'Product Manager',
    category: 'Business',
    description: 'Drive the product vision, prioritize features, and collaborate across engineering, design, and marketing.',
    overview: 'Product Managers sit at the intersection of technology, business, and user experience. You define what to build next, write product requirement specs, and measure feature success with metrics.',
    salaryRange: '$85,000 - $140,000 / year',
    jobGrowth: '+20% (High demand)',
    difficulty: 'Moderate',
    estimatedEffort: '4 - 8 months',
    requiredSkills: [
      { name: 'Product Strategy', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Agile & Scrum', importance: 'important', minimumLevel: 'Beginner' },
      { name: 'User Stories', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Communication', importance: 'critical', minimumLevel: 'Advanced' },
      { name: 'Problem Solving', importance: 'critical', minimumLevel: 'Intermediate' }
    ],
    preferredSkills: ['Market Research', 'Data Visualization', 'SQL', 'UX Research'],
    educationFit: ['Business Administration', 'Computer Science', 'Engineering', 'Economics', 'Management'],
    alignedInterests: ['Business', 'Technology', 'Management', 'Creativity'],
    workStyles: ['Hybrid', 'On-site', 'Remote'],
    typicalLearningPhases: [
      { phase: 1, title: 'Product Fundamentals', description: 'Product lifecycle, customer discovery, problem-solution fit, and MVP definition.', skills: ['Product Strategy'] },
      { phase: 2, title: 'User Research & Requirements', description: 'Writing clear PRDs, defining user stories, and acceptance criteria.', skills: ['User Stories', 'UX Research'] },
      { phase: 3, title: 'Agile Execution & Roadmapping', description: 'Sprint planning, backlog grooming, release coordination, and cross-functional leadership.', skills: ['Agile & Scrum', 'Project Management'] },
      { phase: 4, title: 'Product Analytics & Metrics', description: 'Tracking north star metrics, churn, retention, A/B testing, and SQL queries.', skills: ['Data Visualization', 'SQL'] },
      { phase: 5, title: 'Product Teardown Portfolio', description: 'Complete 2 detailed product teardowns highlighting feature recommendations.', skills: ['Communication', 'Data Storytelling'] }
    ],
    relatedCareerIds: ['business-analyst', 'ui-ux-designer', 'growth-marketing-manager'],
    recommendedResourceIds: ['res-pm-1', 'res-agile-1']
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist',
    category: 'Data',
    description: 'Build predictive algorithms, statistical models, and machine learning pipelines to extract deep insights.',
    overview: 'Data Scientists combine programming, mathematics, and domain expertise. You prepare complex unstructured data, engineer features, and train machine learning models to forecast trends and automate decisions.',
    salaryRange: '$90,000 - $145,000 / year',
    jobGrowth: '+35% (Extremely high demand)',
    difficulty: 'Advanced',
    estimatedEffort: '6 - 12 months',
    requiredSkills: [
      { name: 'Python', importance: 'critical', minimumLevel: 'Advanced' },
      { name: 'Statistics', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Machine Learning', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'SQL', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Pandas & NumPy', importance: 'critical', minimumLevel: 'Intermediate' }
    ],
    preferredSkills: ['Deep Learning', 'Data Modeling', 'Data Visualization', 'BigQuery'],
    educationFit: ['Computer Science', 'Mathematics', 'Statistics', 'Data Science', 'Engineering', 'Physics'],
    alignedInterests: ['Data', 'Research', 'Technology'],
    workStyles: ['Remote', 'Hybrid'],
    typicalLearningPhases: [
      { phase: 1, title: 'Applied Mathematics & Statistics', description: 'Probability distributions, hypothesis testing, linear algebra, and calculus.', skills: ['Statistics'] },
      { phase: 2, title: 'Data Wrangling in Python', description: 'Cleaning messy datasets, feature engineering, and exploratory analysis with pandas.', skills: ['Python', 'Pandas & NumPy', 'SQL'] },
      { phase: 3, title: 'Classical Machine Learning', description: 'Regression, classification, decision trees, random forests, and scikit-learn pipelines.', skills: ['Machine Learning'] },
      { phase: 4, title: 'Advanced Modeling & Deep Learning', description: 'Neural networks, time series forecasting, and model evaluation metrics.', skills: ['Deep Learning'] },
      { phase: 5, title: 'Deployment & Portfolio', description: 'Containerize models with FastAPI, build interactive Streamlit dashboards, and publish Kaggle notebooks.', skills: ['Git & GitHub', 'Data Storytelling'] }
    ],
    relatedCareerIds: ['data-analyst', 'ai-ml-engineer', 'quantitative-analyst'],
    recommendedResourceIds: ['res-py-1', 'res-stats-1', 'res-ml-1']
  },
  {
    id: 'cybersecurity-analyst',
    title: 'Cybersecurity Analyst',
    category: 'Technology',
    description: 'Protect organizations from security threats, audit vulnerabilities, and respond to cyber incidents.',
    overview: 'Cybersecurity Analysts safeguard networks, servers, and sensitive customer data. You monitor real-time traffic for breaches, conduct vulnerability assessments, and implement zero-trust security policies.',
    salaryRange: '$75,000 - $115,000 / year',
    jobGrowth: '+32% (Critical demand)',
    difficulty: 'Moderate',
    estimatedEffort: '6 - 9 months',
    requiredSkills: [
      { name: 'Network Security', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Linux Basics', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Ethical Hacking', importance: 'important', minimumLevel: 'Beginner' },
      { name: 'Problem Solving', importance: 'critical', minimumLevel: 'Intermediate' }
    ],
    preferredSkills: ['SIEM Tools', 'Python', 'AWS Basics', 'Git & GitHub'],
    educationFit: ['Computer Science', 'Cybersecurity', 'Information Technology', 'Networking', 'Engineering'],
    alignedInterests: ['Technology', 'Research', 'Problem Solving'],
    workStyles: ['Hybrid', 'On-site', 'Remote'],
    typicalLearningPhases: [
      { phase: 1, title: 'Networking Fundamentals', description: 'TCP/IP, OSI model, DNS, subnets, routers, firewalls, and ports.', skills: ['Network Security'] },
      { phase: 2, title: 'Linux & Command Line', description: 'Shell scripting, file permissions, daemon management, and log auditing.', skills: ['Linux Basics'] },
      { phase: 3, title: 'Defensive Security & Threat Hunting', description: 'Intrusion detection, SIEM log analysis, and incident triage.', skills: ['SIEM Tools'] },
      { phase: 4, title: 'Vulnerability Assessment & Pen Testing', description: 'OWASP Top 10, penetration testing methodology, and vulnerability remediation.', skills: ['Ethical Hacking'] },
      { phase: 5, title: 'Security Certifications & Labs', description: 'CompTIA Security+ practice, TryHackMe labs, and security audit reports.', skills: ['Problem Solving', 'Communication'] }
    ],
    relatedCareerIds: ['cloud-engineer', 'software-developer'],
    recommendedResourceIds: ['res-sec-1', 'res-linux-1']
  },
  {
    id: 'cloud-engineer',
    title: 'Cloud Engineer',
    category: 'Technology',
    description: 'Architect, deploy, and scale highly available cloud infrastructure using AWS, Docker, and automation.',
    overview: 'Cloud Engineers build the backbone of modern tech. You provision compute, storage, and networking in the cloud, configure auto-scaling, and ensure high reliability and disaster recovery.',
    salaryRange: '$85,000 - $135,000 / year',
    jobGrowth: '+27% (High demand)',
    difficulty: 'Moderate',
    estimatedEffort: '6 - 9 months',
    requiredSkills: [
      { name: 'AWS Basics', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Linux Basics', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Docker', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Git & GitHub', importance: 'important', minimumLevel: 'Intermediate' }
    ],
    preferredSkills: ['Kubernetes', 'CI/CD Pipelines', 'Python', 'Node.js'],
    educationFit: ['Computer Science', 'Information Technology', 'Software Engineering', 'Engineering'],
    alignedInterests: ['Technology', 'Problem Solving'],
    workStyles: ['Remote', 'Hybrid'],
    typicalLearningPhases: [
      { phase: 1, title: 'Operating Systems & Networks', description: 'Linux system administration, bash scripting, and IP networking.', skills: ['Linux Basics'] },
      { phase: 2, title: 'Cloud Platform Architecture', description: 'AWS EC2, S3, VPC, IAM policies, and serverless compute.', skills: ['AWS Basics'] },
      { phase: 3, title: 'Containerization & Docker', description: 'Writing Dockerfiles, multi-stage builds, container registries, and docker-compose.', skills: ['Docker'] },
      { phase: 4, title: 'Automation & CI/CD', description: 'Infrastructure as Code (Terraform) and GitHub Actions automation pipelines.', skills: ['CI/CD Pipelines'] },
      { phase: 5, title: 'Kubernetes & Production Readiness', description: 'Cluster orchestration, ingress controllers, observability, and certification preparation.', skills: ['Kubernetes'] }
    ],
    relatedCareerIds: ['devops-engineer', 'software-developer', 'cybersecurity-analyst'],
    recommendedResourceIds: ['res-aws-1', 'res-docker-1', 'res-linux-1']
  },
  {
    id: 'business-analyst',
    title: 'Business Analyst',
    category: 'Business',
    description: 'Bridge business requirements with technical implementations through process mapping and data evaluation.',
    overview: 'Business Analysts analyze operational workflows, document technical specifications, and calculate ROI to ensure projects deliver measurable business value.',
    salaryRange: '$65,000 - $100,000 / year',
    jobGrowth: '+14% (Steady growth)',
    difficulty: 'Beginner-Friendly',
    estimatedEffort: '3 - 6 months',
    requiredSkills: [
      { name: 'Excel', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'SQL', importance: 'important', minimumLevel: 'Beginner' },
      { name: 'Communication', importance: 'critical', minimumLevel: 'Advanced' },
      { name: 'Problem Solving', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Data Visualization', importance: 'important', minimumLevel: 'Beginner' }
    ],
    preferredSkills: ['Agile & Scrum', 'Power BI', 'Market Research'],
    educationFit: ['Business', 'Commerce', 'Economics', 'Information Systems', 'Engineering'],
    alignedInterests: ['Business', 'Management', 'Data'],
    workStyles: ['Hybrid', 'On-site', 'Remote'],
    typicalLearningPhases: [
      { phase: 1, title: 'Business Process Modeling', description: 'Workflow diagrams, stakeholder interview techniques, and gap analysis.', skills: ['Problem Solving', 'Communication'] },
      { phase: 2, title: 'Advanced Spreadsheets', description: 'Financial formulas, scenario analysis, pivot tables, and lookup functions.', skills: ['Excel'] },
      { phase: 3, title: 'SQL & Data Extraction', description: 'Querying relational databases to validate business assumptions.', skills: ['SQL'] },
      { phase: 4, title: 'Requirements & Agile Documentation', description: 'Writing user stories, acceptance criteria, and managing change requests.', skills: ['Agile & Scrum'] },
      { phase: 5, title: 'Executive Reporting & Presentation', description: 'Designing dashboards and presenting business case proposals to leadership.', skills: ['Data Visualization', 'Data Storytelling'] }
    ],
    relatedCareerIds: ['data-analyst', 'product-manager', 'financial-analyst'],
    recommendedResourceIds: ['res-excel-1', 'res-sql-1']
  },
  {
    id: 'digital-marketing-specialist',
    title: 'Digital Marketing Specialist',
    category: 'Business',
    description: 'Grow organic and paid audience acquisition through SEO, content strategy, email, and performance analytics.',
    overview: 'Digital Marketers create data-backed growth strategies. You audit search engine rankings, run ad campaigns, measure user conversion funnels, and write engaging content.',
    salaryRange: '$55,000 - $85,000 / year',
    jobGrowth: '+19% (Fast growth)',
    difficulty: 'Beginner-Friendly',
    estimatedEffort: '3 - 5 months',
    requiredSkills: [
      { name: 'SEO & SEM', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Google Analytics', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Content Marketing', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Communication', importance: 'critical', minimumLevel: 'Intermediate' }
    ],
    preferredSkills: ['Conversion Optimization', 'Excel', 'Figma'],
    educationFit: ['Marketing', 'Communications', 'Business', 'Journalism', 'Liberal Arts'],
    alignedInterests: ['Business', 'Creativity'],
    workStyles: ['Remote', 'Hybrid', 'Flexible'],
    typicalLearningPhases: [
      { phase: 1, title: 'Search Engine Optimization (SEO)', description: 'Keyword research, on-page optimization, backlink building, and technical SEO audits.', skills: ['SEO & SEM'] },
      { phase: 2, title: 'Web Analytics & Tracking', description: 'Setting up Google Analytics 4, event tracking, and conversion funnels.', skills: ['Google Analytics'] },
      { phase: 3, title: 'Content Marketing & Copywriting', description: 'Drafting high-ranking articles, newsletter funnels, and social strategies.', skills: ['Content Marketing', 'Communication'] },
      { phase: 4, title: 'Paid Advertising (PPC)', description: 'Google Ads, LinkedIn campaigns, budget optimization, and A/B ad creative testing.', skills: ['Conversion Optimization'] },
      { phase: 5, title: 'Growth Portfolio', description: 'Run a live growth campaign for a project or blog with documented CAC, traffic, and leads.', skills: ['Excel'] }
    ],
    relatedCareerIds: ['growth-marketing-manager', 'product-manager'],
    recommendedResourceIds: ['res-mkt-1']
  },
  {
    id: 'financial-analyst',
    title: 'Financial Analyst',
    category: 'Finance',
    description: 'Analyze financial statements, forecast budgets, and evaluate investment opportunities for organizations.',
    overview: 'Financial Analysts help companies make smart money decisions. You build 3-statement financial models, forecast quarterly cash flows, and conduct competitor financial benchmarking.',
    salaryRange: '$70,000 - $105,000 / year',
    jobGrowth: '+11% (Average growth)',
    difficulty: 'Moderate',
    estimatedEffort: '4 - 8 months',
    requiredSkills: [
      { name: 'Excel', importance: 'critical', minimumLevel: 'Advanced' },
      { name: 'Financial Modeling', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Corporate Finance', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Critical Thinking', importance: 'important', minimumLevel: 'Intermediate' }
    ],
    preferredSkills: ['Valuation', 'Statistics', 'Power BI'],
    educationFit: ['Finance', 'Economics', 'Accounting', 'Business', 'Mathematics'],
    alignedInterests: ['Finance', 'Data', 'Business'],
    workStyles: ['On-site', 'Hybrid'],
    typicalLearningPhases: [
      { phase: 1, title: 'Accounting & Financial Statements', description: 'Income statement, balance sheet, and cash flow statement interconnections.', skills: ['Corporate Finance'] },
      { phase: 2, title: 'Advanced Financial Excel', description: 'Dynamic formulas, sensitivity tables, Monte Carlo basics, and shortcut efficiency.', skills: ['Excel'] },
      { phase: 3, title: 'Discounted Cash Flow & Valuation', description: 'DCF modeling, WACC calculation, comparable company analysis, and precedent transactions.', skills: ['Financial Modeling', 'Valuation'] },
      { phase: 4, title: 'Financial Presentation', description: 'Building executive pitch decks with clean financial visualization.', skills: ['Power BI', 'Critical Thinking'] },
      { phase: 5, title: 'Case Study Portfolio', description: 'Perform full investment thesis on a public company with forecast model.', skills: ['Data Storytelling'] }
    ],
    relatedCareerIds: ['quantitative-analyst', 'data-analyst', 'business-analyst'],
    recommendedResourceIds: ['res-excel-1']
  },
  {
    id: 'ai-ml-engineer',
    title: 'AI / Machine Learning Engineer',
    category: 'Data',
    description: 'Build, fine-tune, and deploy artificial intelligence models and large language model systems at scale.',
    overview: 'AI/ML Engineers bridge research and software engineering. You build data pipelines, train neural networks, evaluate foundation models, and optimize inference latency in production.',
    salaryRange: '$110,000 - $175,000 / year',
    jobGrowth: '+40% (Explosive demand)',
    difficulty: 'Advanced',
    estimatedEffort: '8 - 14 months',
    requiredSkills: [
      { name: 'Python', importance: 'critical', minimumLevel: 'Advanced' },
      { name: 'Machine Learning', importance: 'critical', minimumLevel: 'Advanced' },
      { name: 'Deep Learning', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Git & GitHub', importance: 'important', minimumLevel: 'Intermediate' }
    ],
    preferredSkills: ['Docker', 'REST APIs', 'Statistics', 'Kubernetes'],
    educationFit: ['Computer Science', 'Artificial Intelligence', 'Data Science', 'Mathematics', 'Engineering'],
    alignedInterests: ['Technology', 'Data', 'Research'],
    workStyles: ['Remote', 'Hybrid'],
    typicalLearningPhases: [
      { phase: 1, title: 'Math Foundations of AI', description: 'Linear algebra, matrix decomposition, multivariate calculus, and probabilistic reasoning.', skills: ['Statistics'] },
      { phase: 2, title: 'Deep Learning Architectures', description: 'Convolutional networks, RNNs, transformers, and attention mechanisms in PyTorch.', skills: ['Deep Learning', 'Python'] },
      { phase: 3, title: 'LLMs & Modern GenAI', description: 'Prompt engineering, embeddings, RAG pipelines, and model fine-tuning.', skills: ['Machine Learning'] },
      { phase: 4, title: 'MLOps & Model Serving', description: 'FastAPI model endpoints, ONNX quantization, model registries, and Docker containers.', skills: ['Docker', 'REST APIs'] },
      { phase: 5, title: 'Production AI Portfolio', description: 'Deploy an end-to-end intelligent agent or semantic search engine on cloud infrastructure.', skills: ['Git & GitHub'] }
    ],
    relatedCareerIds: ['data-scientist', 'software-developer', 'cloud-engineer'],
    recommendedResourceIds: ['res-py-1', 'res-ml-1']
  },
  {
    id: 'devops-engineer',
    title: 'DevOps Engineer',
    category: 'Technology',
    description: 'Automate software delivery pipelines, manage cloud clusters, and uphold 99.99% system uptime.',
    overview: 'DevOps Engineers eliminate the barrier between writing code and running it reliably. You build CI/CD automation, monitor alerts, manage Kubernetes clusters, and codify infrastructure.',
    salaryRange: '$90,000 - $140,000 / year',
    jobGrowth: '+26% (Very high demand)',
    difficulty: 'Advanced',
    estimatedEffort: '6 - 10 months',
    requiredSkills: [
      { name: 'Linux Basics', importance: 'critical', minimumLevel: 'Advanced' },
      { name: 'Docker', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'CI/CD Pipelines', importance: 'critical', minimumLevel: 'Intermediate' },
      { name: 'Git & GitHub', importance: 'critical', minimumLevel: 'Intermediate' }
    ],
    preferredSkills: ['Kubernetes', 'AWS Basics', 'Python', 'REST APIs'],
    educationFit: ['Computer Science', 'Information Technology', 'Software Engineering'],
    alignedInterests: ['Technology', 'Problem Solving'],
    workStyles: ['Remote', 'Hybrid'],
    typicalLearningPhases: [
      { phase: 1, title: 'Advanced Linux Administration', description: 'System internals, bash scripting, network troubleshooting, and security hardening.', skills: ['Linux Basics'] },
      { phase: 2, title: 'Continuous Integration & Delivery', description: 'Building automated test and build pipelines using GitHub Actions.', skills: ['Git & GitHub', 'CI/CD Pipelines'] },
      { phase: 3, title: 'Containerization & Docker Orchestration', description: 'Multi-stage Dockerfiles and container lifecycle management.', skills: ['Docker'] },
      { phase: 4, title: 'Cloud Infrastructure Automation', description: 'AWS infrastructure provisioning with Terraform and declarative configs.', skills: ['AWS Basics'] },
      { phase: 5, title: 'Kubernetes & Observability', description: 'Deploying workloads on K8s, Prometheus metrics, and Grafana dashboards.', skills: ['Kubernetes'] }
    ],
    relatedCareerIds: ['cloud-engineer', 'software-developer'],
    recommendedResourceIds: ['res-linux-1', 'res-docker-1', 'res-aws-1']
  }
];

export const INITIAL_RESOURCES: Resource[] = [
  {
    id: 'res-sql-1',
    title: 'SQL for Data Analysis: Complete Interactive Course',
    provider: 'Khan Academy & Mode Analytics',
    skill: 'SQL',
    level: 'Beginner',
    type: 'Course',
    duration: '15 hours',
    isFree: true,
    url: 'https://www.khanacademy.org/computing/computer-programming/sql',
    rating: 4.8,
    description: 'Learn relational database queries, SELECT statements, WHERE filters, aggregate functions, and JOINs with live exercises.'
  },
  {
    id: 'res-excel-1',
    title: 'Excel Skills for Business & Analytics',
    provider: 'Macquarie University / Coursera',
    skill: 'Excel',
    level: 'Beginner',
    type: 'Course',
    duration: '20 hours',
    isFree: true,
    url: 'https://www.coursera.org/learn/excel-essentials',
    rating: 4.9,
    description: 'Master Excel spreadsheets, dynamic formulas (VLOOKUP, XLOOKUP, INDEX/MATCH), pivot tables, and conditional formatting.'
  },
  {
    id: 'res-stats-1',
    title: 'Introductory Statistics & Probability',
    provider: 'Harvard University / edX',
    skill: 'Statistics',
    level: 'Beginner',
    type: 'Course',
    duration: '25 hours',
    isFree: true,
    url: 'https://online-learning.harvard.edu/course/introduction-probability',
    rating: 4.8,
    description: 'Understand central tendency, variance, normal distributions, confidence intervals, and hypothesis testing intuitively.'
  },
  {
    id: 'res-pbi-1',
    title: 'Microsoft Power BI Data Analyst Official Track',
    provider: 'Microsoft Learn',
    skill: 'Power BI',
    level: 'Beginner',
    type: 'Documentation',
    duration: '18 hours',
    isFree: true,
    url: 'https://learn.microsoft.com/en-us/training/paths/data-analytics-microsoft/',
    rating: 4.7,
    description: 'Create interactive dashboards, connect varied data sources, write DAX measures, and publish business intelligence reports.'
  },
  {
    id: 'res-py-1',
    title: 'CS50\'s Introduction to Programming with Python',
    provider: 'Harvard University',
    skill: 'Python',
    level: 'Beginner',
    type: 'Course',
    duration: '35 hours',
    isFree: true,
    url: 'https://cs50.harvard.edu/python/',
    rating: 4.9,
    description: 'An approachable, world-class introduction to Python syntax, functions, object-oriented principles, and unit testing.'
  },
  {
    id: 'res-js-1',
    title: 'JavaScript Algorithms and Data Structures',
    provider: 'freeCodeCamp',
    skill: 'JavaScript',
    level: 'Beginner',
    type: 'Practice',
    duration: '40 hours',
    isFree: true,
    url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/',
    rating: 4.9,
    description: 'Hands-on interactive challenges covering variables, ES6+ methods, arrays, objects, recursion, and algorithm practice.'
  },
  {
    id: 'res-react-1',
    title: 'Full Modern React Course with Hooks & State',
    provider: 'React Official Documentation & Scrimba',
    skill: 'React',
    level: 'Intermediate',
    type: 'Tutorial',
    duration: '22 hours',
    isFree: true,
    url: 'https://react.dev/learn',
    rating: 4.9,
    description: 'Official interactive guides on components, state management, useEffect best practices, and clean architecture.'
  },
  {
    id: 'res-node-1',
    title: 'Node.js & Express RESTful API Development',
    provider: 'Mozilla Developer Network (MDN)',
    skill: 'Node.js',
    level: 'Intermediate',
    type: 'Documentation',
    duration: '16 hours',
    isFree: true,
    url: 'https://developer.mozilla.org/en-US/docs/Learn/Server-side/Express_Nodejs',
    rating: 4.8,
    description: 'Learn routing, middleware, asynchronous event loops, request validation, and database connections in Express.'
  },
  {
    id: 'res-git-1',
    title: 'Git Immersion & GitHub Workflow',
    provider: 'GitHub Skills',
    skill: 'Git & GitHub',
    level: 'Beginner',
    type: 'Practice',
    duration: '8 hours',
    isFree: true,
    url: 'https://skills.github.com/',
    rating: 4.8,
    description: 'Step-by-step interactive repository management: branch management, commits, pull requests, merge conflict resolution.'
  },
  {
    id: 'res-figma-1',
    title: 'Figma for UI/UX: Design From Scratch to Prototype',
    provider: 'Figma Official Education',
    skill: 'Figma',
    level: 'Beginner',
    type: 'Tutorial',
    duration: '14 hours',
    isFree: true,
    url: 'https://www.figma.com/resources/learn-design/',
    rating: 4.9,
    description: 'Learn frames, autolayout 5.0, components, variable tokens, interactive smart animate transitions, and wireframing.'
  },
  {
    id: 'res-ux-1',
    title: 'Google UX Design Professional Certificate',
    provider: 'Google / Coursera',
    skill: 'UX Research',
    level: 'Beginner',
    type: 'Certification',
    duration: '45 hours',
    isFree: false,
    url: 'https://www.coursera.org/professional-certificates/google-ux-design',
    rating: 4.8,
    description: 'Comprehensive curriculum covering empathetic research, usability testing, persona development, and portfolio construction.'
  },
  {
    id: 'res-ui-1',
    title: 'Refactoring UI & Visual Hierarchy Masterclass',
    provider: 'Adam Wathan & Steve Schoger',
    skill: 'UI Design',
    level: 'Intermediate',
    type: 'Documentation',
    duration: '10 hours',
    isFree: false,
    url: 'https://www.refactoringui.com/',
    rating: 4.9,
    description: 'Practical tactics to make digital interfaces look clean, polished, and balanced without relying on arbitrary decorations.'
  },
  {
    id: 'res-pm-1',
    title: 'Product Management Fundamentals',
    provider: 'University of Virginia / Coursera',
    skill: 'Product Strategy',
    level: 'Beginner',
    type: 'Course',
    duration: '18 hours',
    isFree: true,
    url: 'https://www.coursera.org/learn/uva-darden-digital-product-management',
    rating: 4.7,
    description: 'Learn hypothesis-driven product discovery, metrics definition, stakeholder alignment, and product roadmapping.'
  },
  {
    id: 'res-agile-1',
    title: 'Applied Scrum & Agile for Modern Teams',
    provider: 'Atlassian Agile Coach',
    skill: 'Agile & Scrum',
    level: 'Beginner',
    type: 'Documentation',
    duration: '6 hours',
    isFree: true,
    url: 'https://www.atlassian.com/agile',
    rating: 4.8,
    description: 'Comprehensive guides on sprints, backlog refinement, standups, sprint retrospectives, and velocity metrics.'
  },
  {
    id: 'res-ml-1',
    title: 'Machine Learning Specialization',
    provider: 'DeepLearning.AI & Andrew Ng',
    skill: 'Machine Learning',
    level: 'Intermediate',
    type: 'Course',
    duration: '45 hours',
    isFree: true,
    url: 'https://www.coursera.org/specializations/machine-learning-introduction',
    rating: 4.9,
    description: 'The definitive course on linear regression, logistic regression, neural networks, decision trees, and un-supervised learning.'
  },
  {
    id: 'res-linux-1',
    title: 'Introduction to Linux & Bash Shell',
    provider: 'Linux Foundation / edX',
    skill: 'Linux Basics',
    level: 'Beginner',
    type: 'Course',
    duration: '16 hours',
    isFree: true,
    url: 'https://www.edx.org/learn/linux/the-linux-foundation-introduction-to-linux',
    rating: 4.7,
    description: 'Filesystem navigation, permissions, process monitoring, piping, redirection, and practical command-line productivity.'
  },
  {
    id: 'res-docker-1',
    title: 'Docker & Containers for Developers',
    provider: 'Docker Official Get Started Track',
    skill: 'Docker',
    level: 'Beginner',
    type: 'Tutorial',
    duration: '10 hours',
    isFree: true,
    url: 'https://docs.docker.com/get-started/',
    rating: 4.8,
    description: 'Container fundamentals, building minimal images, volume persistence, multi-container compose, and networking.'
  },
  {
    id: 'res-aws-1',
    title: 'AWS Cloud Practitioner Essentials',
    provider: 'Amazon Web Services (AWS)',
    skill: 'AWS Basics',
    level: 'Beginner',
    type: 'Course',
    duration: '12 hours',
    isFree: true,
    url: 'https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials/',
    rating: 4.7,
    description: 'Cloud computing concepts, AWS compute (EC2, Lambda), storage (S3, EBS), database services, and security models.'
  },
  {
    id: 'res-sec-1',
    title: 'Foundations of Cybersecurity',
    provider: 'Google Cybersecurity Certificate',
    skill: 'Network Security',
    level: 'Beginner',
    type: 'Certification',
    duration: '30 hours',
    isFree: false,
    url: 'https://www.coursera.org/professional-certificates/google-cybersecurity',
    rating: 4.8,
    description: 'Hands-on network security, SIEM tools, packet sniffing with Wireshark, and incident mitigation strategies.'
  },
  {
    id: 'res-mkt-1',
    title: 'HubSpot Inbound & Digital Marketing Certification',
    provider: 'HubSpot Academy',
    skill: 'SEO & SEM',
    level: 'Beginner',
    type: 'Certification',
    duration: '8 hours',
    isFree: true,
    url: 'https://academy.hubspot.com/courses/digital-marketing',
    rating: 4.8,
    description: 'Foundations of search engine optimization, content strategy, email marketing workflows, and conversion optimization.'
  }
];

export const INITIAL_ASSESSMENT_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'q1',
    order: 1,
    category: 'Interests & Passion',
    title: 'What kind of problem would you naturally enjoy solving the most?',
    helperText: 'Think about what keeps you curious and engaged without feeling like boring homework.',
    type: 'single',
    options: [
      { id: 'q1_o1', text: 'Finding patterns and answers hidden in large tables of data', categoryAffinity: 'Data', skillsAssociated: ['SQL', 'Excel', 'Statistics'], interestsAssociated: ['Data', 'Research'] },
      { id: 'q1_o2', text: 'Building a working digital tool, website, or mobile application', categoryAffinity: 'Technology', skillsAssociated: ['JavaScript', 'HTML & CSS', 'Python'], interestsAssociated: ['Technology', 'Creativity'] },
      { id: 'q1_o3', text: 'Designing how an app looks, feels, and is navigated by users', categoryAffinity: 'Design', skillsAssociated: ['Figma', 'UI Design', 'UX Research'], interestsAssociated: ['Design', 'Creativity'] },
      { id: 'q1_o4', text: 'Deciding what product to build, organizing tasks, and talking to clients', categoryAffinity: 'Business', skillsAssociated: ['Product Strategy', 'Communication', 'User Stories'], interestsAssociated: ['Business', 'Management'] },
      { id: 'q1_o5', text: 'Investigating security weaknesses and protecting systems from unauthorized access', categoryAffinity: 'Technology', skillsAssociated: ['Network Security', 'Linux Basics'], interestsAssociated: ['Technology', 'Research'] }
    ]
  },
  {
    id: 'q2',
    order: 2,
    category: 'Work Environment & Style',
    title: 'How do you prefer to spend the majority of your daily work hours?',
    helperText: 'Be honest with what suits your personality best.',
    type: 'single',
    options: [
      { id: 'q2_o1', text: 'Deep focus time writing code or building architecture independently', categoryAffinity: 'Technology', interestsAssociated: ['Technology'] },
      { id: 'q2_o2', text: 'Balancing solo analysis with presenting dashboards and insights to team members', categoryAffinity: 'Data', interestsAssociated: ['Data', 'Business'] },
      { id: 'q2_o3', text: 'Brainstorming flows with teammates, talking to users, and refining visual prototypes', categoryAffinity: 'Design', interestsAssociated: ['Design'] },
      { id: 'q2_o4', text: 'Leading discussions, aligning cross-functional teams, and clearing project roadblocks', categoryAffinity: 'Business', interestsAssociated: ['Business', 'Management'] }
    ]
  },
  {
    id: 'q3',
    order: 3,
    category: 'Mathematics & Numbers',
    title: 'How comfortable do you feel working with numbers, formulas, and statistics?',
    helperText: 'Different careers rely on different levels of quantitative rigor.',
    type: 'single',
    options: [
      { id: 'q3_o1', text: 'I love numbers, statistical correlations, and finding mathematical trends', categoryAffinity: 'Data', skillsAssociated: ['Statistics', 'Excel', 'Machine Learning'] },
      { id: 'q3_o2', text: 'I am comfortable with basic arithmetic, averages, and spreadsheet formulas', categoryAffinity: 'Business', skillsAssociated: ['Excel'] },
      { id: 'q3_o3', text: 'I prefer logical rules and conditional logic rather than heavy math', categoryAffinity: 'Technology', skillsAssociated: ['Problem Solving', 'JavaScript'] },
      { id: 'q3_o4', text: 'I prefer visual thinking, user empathy, and aesthetics over mathematics', categoryAffinity: 'Design', skillsAssociated: ['UI Design'] }
    ]
  },
  {
    id: 'q4',
    order: 4,
    category: 'Technology & Tools',
    title: 'Which technical activities sound most appealing to you right now?',
    helperText: 'Select up to 2 options that excite you.',
    type: 'multiple',
    options: [
      { id: 'q4_o1', text: 'Writing code to automate repetitive tasks or fetch data via APIs', categoryAffinity: 'Technology', skillsAssociated: ['Python', 'JavaScript'] },
      { id: 'q4_o2', text: 'Creating charts that tell an impactful story to non-technical people', categoryAffinity: 'Data', skillsAssociated: ['Data Visualization', 'Power BI'] },
      { id: 'q4_o3', text: 'Crafting pixel-perfect layouts, color palettes, and interactive prototypes', categoryAffinity: 'Design', skillsAssociated: ['Figma', 'UI Design'] },
      { id: 'q4_o4', text: 'Reviewing business metrics like user retention, profit margins, and growth', categoryAffinity: 'Business', skillsAssociated: ['Product Strategy', 'Market Research'] },
      { id: 'q4_o5', text: 'Configuring servers, containers, and deployment automation', categoryAffinity: 'Technology', skillsAssociated: ['Docker', 'AWS Basics'] }
    ]
  },
  {
    id: 'q5',
    order: 5,
    category: 'Communication Style',
    title: 'When working in a team, which role do you naturally fall into?',
    type: 'single',
    options: [
      { id: 'q5_o1', text: 'The Builder: I translate requirements into working code and technical solutions', categoryAffinity: 'Technology' },
      { id: 'q5_o2', text: 'The Detective: I dig into the details and provide evidence to back up decisions', categoryAffinity: 'Data' },
      { id: 'q5_o3', text: 'The Empath: I advocate for the customer experience and user simplicity', categoryAffinity: 'Design' },
      { id: 'q5_o4', text: 'The Organizer: I set priorities, keep everyone on schedule, and articulate goals', categoryAffinity: 'Business' }
    ]
  },
  {
    id: 'q6',
    order: 6,
    category: 'Learning Goals',
    title: 'How do you prefer to learn new technical or business skills?',
    type: 'single',
    options: [
      { id: 'q6_o1', text: 'Building practical hands-on portfolio projects right away', interestsAssociated: ['Technology'] },
      { id: 'q6_o2', text: 'Structured interactive video courses with guided walkthroughs' },
      { id: 'q6_o3', text: 'Reading thorough documentation, books, and reference guides' },
      { id: 'q6_o4', text: 'Solving small daily problem sets and coding challenges' }
    ]
  },
  {
    id: 'q7',
    order: 7,
    category: 'Career Outcome',
    title: 'What matters most to you in your first post-college job?',
    type: 'single',
    options: [
      { id: 'q7_o1', text: 'High market demand and competitive entry-level compensation' },
      { id: 'q7_o2', text: 'Strong creative freedom and building tangible consumer experiences' },
      { id: 'q7_o3', text: 'Working with cutting-edge innovations (like AI, Cloud, or Big Data)' },
      { id: 'q7_o4', text: 'Clear path toward product leadership and management' }
    ]
  },
  {
    id: 'q8',
    order: 8,
    category: 'Aptitude & Problem Solving',
    title: 'When an unexpected error or bug occurs in a system, what is your first reaction?',
    type: 'single',
    options: [
      { id: 'q8_o1', text: 'Read the logs, isolate the failing step, and test hypotheses methodically', categoryAffinity: 'Technology', skillsAssociated: ['Problem Solving'] },
      { id: 'q8_o2', text: 'Inspect the incoming data to see if corrupted inputs triggered the issue', categoryAffinity: 'Data', skillsAssociated: ['Problem Solving', 'SQL'] },
      { id: 'q8_o3', text: 'Evaluate whether the user interface misled the user into making an error', categoryAffinity: 'Design', skillsAssociated: ['UX Research'] },
      { id: 'q8_o4', text: 'Communicate the impact to stakeholders and coordinate team mitigation', categoryAffinity: 'Business', skillsAssociated: ['Communication'] }
    ]
  },
  {
    id: 'q9',
    order: 9,
    category: 'Data & Analytics Intuition',
    title: 'Have you ever enjoyed working with Excel, spreadsheets, or organizing structured lists?',
    type: 'single',
    options: [
      { id: 'q9_o1', text: 'Yes, I like organizing sheets, sorting filters, and using formulas', categoryAffinity: 'Data', skillsAssociated: ['Excel'] },
      { id: 'q9_o2', text: 'I have used them when necessary, but prefer visual or conceptual tools' },
      { id: 'q9_o3', text: 'No, I prefer writing scripts or using code editors directly', categoryAffinity: 'Technology' }
    ]
  },
  {
    id: 'q10',
    order: 10,
    category: 'Design & Visual Sensitivity',
    title: 'When using an app or website, do you notice clunky layouts, poor contrast, or confusing buttons?',
    type: 'single',
    options: [
      { id: 'q10_o1', text: 'Constantly! I immediately think about how the interface should be improved', categoryAffinity: 'Design', skillsAssociated: ['UI Design'] },
      { id: 'q10_o2', text: 'Sometimes, but I care more whether it functions quickly without lag', categoryAffinity: 'Technology' },
      { id: 'q10_o3', text: 'I care mostly about whether the information and numbers are accurate', categoryAffinity: 'Data' }
    ]
  },
  {
    id: 'q11',
    order: 11,
    category: 'Industry Affinity',
    title: 'Which industry would you be most excited to build solutions for?',
    type: 'single',
    options: [
      { id: 'q11_o1', text: 'Software & Cloud SaaS Products' },
      { id: 'q11_o2', text: 'Fintech, Banking & Economic Markets' },
      { id: 'q11_o3', text: 'Healthcare & Scientific Research' },
      { id: 'q11_o4', text: 'E-commerce, Consumer Apps & Creator Economy' }
    ]
  },
  {
    id: 'q12',
    order: 12,
    category: 'Technical Foundation',
    title: 'What is your current level of programming experience?',
    type: 'single',
    options: [
      { id: 'q12_o1', text: 'Complete beginner (I have never written code or just tried tutorials)' },
      { id: 'q12_o2', text: 'Familiar with basics (variables, loops, basic functions in Python or JS)' },
      { id: 'q12_o3', text: 'Intermediate (built small projects, comfortable with Git and syntax)' },
      { id: 'q12_o4', text: 'Advanced (built full-stack or multi-tier apps with databases)' }
    ]
  },
  {
    id: 'q13',
    order: 13,
    category: 'Collaboration Style',
    title: 'How do you feel about presenting your work and speaking in front of groups?',
    type: 'single',
    options: [
      { id: 'q13_o1', text: 'I am confident presenting and explaining concepts to varied audiences', categoryAffinity: 'Business', skillsAssociated: ['Communication'] },
      { id: 'q13_o2', text: 'I do fine if I have clear data, slides, and preparation', categoryAffinity: 'Data', skillsAssociated: ['Communication'] },
      { id: 'q13_o3', text: 'I prefer written documentation and one-on-one code reviews', categoryAffinity: 'Technology' }
    ]
  },
  {
    id: 'q14',
    order: 14,
    category: 'Work Pace & Risk',
    title: 'What kind of work rhythm keeps you energized?',
    type: 'single',
    options: [
      { id: 'q14_o1', text: 'Iterative, fast-paced sprints with frequent visual output' },
      { id: 'q14_o2', text: 'Thorough, structured projects with high emphasis on correctness and accuracy' },
      { id: 'q14_o3', text: 'Strategic, long-horizon planning with market feedback' }
    ]
  },
  {
    id: 'q15',
    order: 15,
    category: 'Creative vs Analytical',
    title: 'If you had an entire afternoon to yourself, which would you pick?',
    type: 'single',
    options: [
      { id: 'q15_o1', text: 'Tinkering with a side project, coding a feature, or setting up a server', categoryAffinity: 'Technology' },
      { id: 'q15_o2', text: 'Analyzing a dataset to uncover surprising facts and statistics', categoryAffinity: 'Data' },
      { id: 'q15_o3', text: 'Sketching layouts, redesigning an app screen, or drawing assets', categoryAffinity: 'Design' },
      { id: 'q15_o4', text: 'Reading about startups, business models, or market strategies', categoryAffinity: 'Business' }
    ]
  },
  {
    id: 'q16',
    order: 16,
    category: 'Confidence & Commitment',
    title: 'How much time can you dedicate per week to career upskilling?',
    type: 'single',
    options: [
      { id: 'q16_o1', text: '3 - 5 hours per week (steady, manageable pace)' },
      { id: 'q16_o2', text: '6 - 10 hours per week (consistent dedicated study)' },
      { id: 'q16_o3', text: '12+ hours per week (accelerated, intensive roadmap)' }
    ]
  }
];
