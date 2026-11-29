// server/serverApp.ts
import express from "express";
import cors from "cors";
import path4 from "path";
import fs3 from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";

// server/db/store.ts
import fs2 from "node:fs";
import path3 from "node:path";
import bcrypt from "bcryptjs";

// server/db/seedData.ts
var INITIAL_SKILLS = [
  // Programming & Web
  { name: "Python", category: "Programming" },
  { name: "JavaScript", category: "Programming" },
  { name: "TypeScript", category: "Programming" },
  { name: "Java", category: "Programming" },
  { name: "C++", category: "Programming" },
  { name: "HTML & CSS", category: "Web Development" },
  { name: "React", category: "Web Development" },
  { name: "Node.js", category: "Web Development" },
  { name: "Next.js", category: "Web Development" },
  { name: "REST APIs", category: "Web Development" },
  { name: "GraphQL", category: "Web Development" },
  // Data & Analytics
  { name: "SQL", category: "Data" },
  { name: "Excel", category: "Data" },
  { name: "Statistics", category: "Data" },
  { name: "Power BI", category: "Data" },
  { name: "Tableau", category: "Data" },
  { name: "Data Visualization", category: "Data" },
  { name: "Pandas & NumPy", category: "Data" },
  { name: "Machine Learning", category: "Data" },
  { name: "Deep Learning", category: "Data" },
  { name: "Data Modeling", category: "Data" },
  { name: "R", category: "Data" },
  { name: "BigQuery", category: "Data" },
  // Cloud & Infrastructure & Security
  { name: "Git & GitHub", category: "DevOps" },
  { name: "Docker", category: "DevOps" },
  { name: "Kubernetes", category: "DevOps" },
  { name: "AWS Basics", category: "Cloud" },
  { name: "Linux Basics", category: "Systems" },
  { name: "CI/CD Pipelines", category: "DevOps" },
  { name: "Network Security", category: "Cybersecurity" },
  { name: "Ethical Hacking", category: "Cybersecurity" },
  { name: "SIEM Tools", category: "Cybersecurity" },
  // Design & UX
  { name: "Figma", category: "Design" },
  { name: "UI Design", category: "Design" },
  { name: "UX Research", category: "Design" },
  { name: "Wireframing & Prototyping", category: "Design" },
  { name: "Design Systems", category: "Design" },
  { name: "Information Architecture", category: "Design" },
  { name: "Usability Testing", category: "Design" },
  // Business, Finance & Management
  { name: "Product Strategy", category: "Business" },
  { name: "Agile & Scrum", category: "Business" },
  { name: "User Stories", category: "Business" },
  { name: "Market Research", category: "Business" },
  { name: "Financial Modeling", category: "Finance" },
  { name: "Corporate Finance", category: "Finance" },
  { name: "Valuation", category: "Finance" },
  { name: "SEO & SEM", category: "Marketing" },
  { name: "Google Analytics", category: "Marketing" },
  { name: "Content Marketing", category: "Marketing" },
  { name: "Conversion Optimization", category: "Marketing" },
  // Soft & Foundational Skills
  { name: "Problem Solving", category: "Foundational" },
  { name: "Communication", category: "Foundational" },
  { name: "Critical Thinking", category: "Foundational" },
  { name: "Project Management", category: "Foundational" },
  { name: "Data Storytelling", category: "Foundational" }
];
var INITIAL_CAREERS = [
  {
    id: "data-analyst",
    title: "Data Analyst",
    category: "Data",
    description: "Transform raw data into meaningful business insights, charts, and dashboards to guide strategic decisions.",
    overview: 'As a Data Analyst, you inspect, cleanse, and model complex datasets using tools like SQL, Excel, and Power BI. You answer questions like "Why did sales drop last month?" and present clear findings to stakeholders.',
    salaryRange: "$65,000 - $95,000 / year",
    jobGrowth: "+23% (Much faster than average)",
    difficulty: "Beginner-Friendly",
    estimatedEffort: "3 - 6 months",
    requiredSkills: [
      { name: "SQL", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Excel", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Statistics", importance: "critical", minimumLevel: "Beginner" },
      { name: "Power BI", importance: "important", minimumLevel: "Beginner" },
      { name: "Data Visualization", importance: "important", minimumLevel: "Intermediate" },
      { name: "Problem Solving", importance: "critical", minimumLevel: "Intermediate" }
    ],
    preferredSkills: ["Python", "Tableau", "Data Storytelling"],
    educationFit: ["Computer Science", "Information Technology", "Mathematics", "Statistics", "Business", "Economics", "Engineering"],
    alignedInterests: ["Data", "Technology", "Business", "Research"],
    workStyles: ["Remote", "Hybrid", "Flexible"],
    typicalLearningPhases: [
      { phase: 1, title: "Foundations of Data", description: "Master spreadsheet modeling, formulas, pivot tables, and statistical intuition.", skills: ["Excel", "Statistics"] },
      { phase: 2, title: "Relational Databases & SQL", description: "Write queries, joins, aggregations, and subqueries to pull real data.", skills: ["SQL"] },
      { phase: 3, title: "Business Intelligence & Dashboards", description: "Connect data models into interactive executive dashboards.", skills: ["Power BI", "Data Visualization"] },
      { phase: 4, title: "Python for Analysis", description: "Use pandas and numpy to automate data cleaning and run exploratory analysis.", skills: ["Python", "Pandas & NumPy"] },
      { phase: 5, title: "Portfolio & Interview Ready", description: "Build 2 capstone projects solving real business problems and practice case studies.", skills: ["Data Storytelling", "Communication"] }
    ],
    relatedCareerIds: ["business-analyst", "data-scientist", "financial-analyst"],
    recommendedResourceIds: ["res-sql-1", "res-excel-1", "res-stats-1", "res-pbi-1", "res-py-1"]
  },
  {
    id: "software-developer",
    title: "Software Developer",
    category: "Technology",
    description: "Design, write, test, and maintain software applications, APIs, and user-facing digital systems.",
    overview: "Software Developers turn ideas into reliable code. You build modern web apps, backend microservices, and databases while collaborating with product designers and engineers to build robust software products.",
    salaryRange: "$75,000 - $125,000 / year",
    jobGrowth: "+25% (High demand)",
    difficulty: "Moderate",
    estimatedEffort: "6 - 9 months",
    requiredSkills: [
      { name: "JavaScript", importance: "critical", minimumLevel: "Intermediate" },
      { name: "HTML & CSS", importance: "critical", minimumLevel: "Intermediate" },
      { name: "React", importance: "important", minimumLevel: "Intermediate" },
      { name: "Node.js", importance: "important", minimumLevel: "Beginner" },
      { name: "Git & GitHub", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Problem Solving", importance: "critical", minimumLevel: "Intermediate" }
    ],
    preferredSkills: ["TypeScript", "SQL", "REST APIs", "Docker"],
    educationFit: ["Computer Science", "Information Technology", "Software Engineering", "Mathematics", "Engineering"],
    alignedInterests: ["Technology", "Creativity", "Problem Solving"],
    workStyles: ["Remote", "Hybrid", "On-site"],
    typicalLearningPhases: [
      { phase: 1, title: "Programming Fundamentals", description: "Core syntax, variables, loops, data structures, and algorithms.", skills: ["JavaScript", "Problem Solving"] },
      { phase: 2, title: "Web Building Blocks", description: "Semantic HTML, responsive CSS, DOM manipulation, and Git workflow.", skills: ["HTML & CSS", "Git & GitHub"] },
      { phase: 3, title: "Frontend Frameworks", description: "Component architecture, reactive state, and modern UI creation with React.", skills: ["React", "TypeScript"] },
      { phase: 4, title: "Backend & APIs", description: "Server-side logic, routing, REST endpoints, and database connectivity.", skills: ["Node.js", "REST APIs", "SQL"] },
      { phase: 5, title: "Full-Stack Projects & Deployment", description: "Build and deploy full applications, write unit tests, and prepare for coding interviews.", skills: ["Docker", "CI/CD Pipelines"] }
    ],
    relatedCareerIds: ["cloud-engineer", "devops-engineer", "mobile-developer"],
    recommendedResourceIds: ["res-js-1", "res-react-1", "res-node-1", "res-git-1"]
  },
  {
    id: "ui-ux-designer",
    title: "UI/UX Designer",
    category: "Design",
    description: "Design intuitive, accessible, and delightful digital user interfaces, experiences, and design systems.",
    overview: "UI/UX Designers solve user friction. You conduct customer research, map user flows, build wireframes, and design production-ready UI in Figma while maintaining design system consistency.",
    salaryRange: "$70,000 - $110,000 / year",
    jobGrowth: "+16% (Strong demand)",
    difficulty: "Beginner-Friendly",
    estimatedEffort: "4 - 6 months",
    requiredSkills: [
      { name: "Figma", importance: "critical", minimumLevel: "Intermediate" },
      { name: "UI Design", importance: "critical", minimumLevel: "Intermediate" },
      { name: "UX Research", importance: "critical", minimumLevel: "Beginner" },
      { name: "Wireframing & Prototyping", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Communication", importance: "important", minimumLevel: "Intermediate" }
    ],
    preferredSkills: ["Design Systems", "Usability Testing", "HTML & CSS"],
    educationFit: ["Design", "Computer Science", "Human-Computer Interaction", "Psychology", "Arts", "Communications"],
    alignedInterests: ["Design", "Creativity", "Technology", "Research"],
    workStyles: ["Remote", "Hybrid", "Flexible"],
    typicalLearningPhases: [
      { phase: 1, title: "Design Principles & Typography", description: "Visual hierarchy, typography scales, contrast, spacing grids, and color theory.", skills: ["UI Design"] },
      { phase: 2, title: "Figma Mastery & Prototyping", description: "Components, autolayout, responsive constraints, and clickable interactive prototypes.", skills: ["Figma", "Wireframing & Prototyping"] },
      { phase: 3, title: "User Research & Journey Mapping", description: "User interviews, personas, information architecture, and heuristic evaluations.", skills: ["UX Research", "Information Architecture"] },
      { phase: 4, title: "Design Systems & Testing", description: "Building atomic component libraries and running usability validation tests.", skills: ["Design Systems", "Usability Testing"] },
      { phase: 5, title: "Case Study Portfolio", description: "Document 2 comprehensive end-to-end case studies detailing the problem, iterations, and outcome.", skills: ["Communication", "Data Storytelling"] }
    ],
    relatedCareerIds: ["product-manager", "user-researcher"],
    recommendedResourceIds: ["res-figma-1", "res-ux-1", "res-ui-1"]
  },
  {
    id: "product-manager",
    title: "Product Manager",
    category: "Business",
    description: "Drive the product vision, prioritize features, and collaborate across engineering, design, and marketing.",
    overview: "Product Managers sit at the intersection of technology, business, and user experience. You define what to build next, write product requirement specs, and measure feature success with metrics.",
    salaryRange: "$85,000 - $140,000 / year",
    jobGrowth: "+20% (High demand)",
    difficulty: "Moderate",
    estimatedEffort: "4 - 8 months",
    requiredSkills: [
      { name: "Product Strategy", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Agile & Scrum", importance: "important", minimumLevel: "Beginner" },
      { name: "User Stories", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Communication", importance: "critical", minimumLevel: "Advanced" },
      { name: "Problem Solving", importance: "critical", minimumLevel: "Intermediate" }
    ],
    preferredSkills: ["Market Research", "Data Visualization", "SQL", "UX Research"],
    educationFit: ["Business Administration", "Computer Science", "Engineering", "Economics", "Management"],
    alignedInterests: ["Business", "Technology", "Management", "Creativity"],
    workStyles: ["Hybrid", "On-site", "Remote"],
    typicalLearningPhases: [
      { phase: 1, title: "Product Fundamentals", description: "Product lifecycle, customer discovery, problem-solution fit, and MVP definition.", skills: ["Product Strategy"] },
      { phase: 2, title: "User Research & Requirements", description: "Writing clear PRDs, defining user stories, and acceptance criteria.", skills: ["User Stories", "UX Research"] },
      { phase: 3, title: "Agile Execution & Roadmapping", description: "Sprint planning, backlog grooming, release coordination, and cross-functional leadership.", skills: ["Agile & Scrum", "Project Management"] },
      { phase: 4, title: "Product Analytics & Metrics", description: "Tracking north star metrics, churn, retention, A/B testing, and SQL queries.", skills: ["Data Visualization", "SQL"] },
      { phase: 5, title: "Product Teardown Portfolio", description: "Complete 2 detailed product teardowns highlighting feature recommendations.", skills: ["Communication", "Data Storytelling"] }
    ],
    relatedCareerIds: ["business-analyst", "ui-ux-designer", "growth-marketing-manager"],
    recommendedResourceIds: ["res-pm-1", "res-agile-1"]
  },
  {
    id: "data-scientist",
    title: "Data Scientist",
    category: "Data",
    description: "Build predictive algorithms, statistical models, and machine learning pipelines to extract deep insights.",
    overview: "Data Scientists combine programming, mathematics, and domain expertise. You prepare complex unstructured data, engineer features, and train machine learning models to forecast trends and automate decisions.",
    salaryRange: "$90,000 - $145,000 / year",
    jobGrowth: "+35% (Extremely high demand)",
    difficulty: "Advanced",
    estimatedEffort: "6 - 12 months",
    requiredSkills: [
      { name: "Python", importance: "critical", minimumLevel: "Advanced" },
      { name: "Statistics", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Machine Learning", importance: "critical", minimumLevel: "Intermediate" },
      { name: "SQL", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Pandas & NumPy", importance: "critical", minimumLevel: "Intermediate" }
    ],
    preferredSkills: ["Deep Learning", "Data Modeling", "Data Visualization", "BigQuery"],
    educationFit: ["Computer Science", "Mathematics", "Statistics", "Data Science", "Engineering", "Physics"],
    alignedInterests: ["Data", "Research", "Technology"],
    workStyles: ["Remote", "Hybrid"],
    typicalLearningPhases: [
      { phase: 1, title: "Applied Mathematics & Statistics", description: "Probability distributions, hypothesis testing, linear algebra, and calculus.", skills: ["Statistics"] },
      { phase: 2, title: "Data Wrangling in Python", description: "Cleaning messy datasets, feature engineering, and exploratory analysis with pandas.", skills: ["Python", "Pandas & NumPy", "SQL"] },
      { phase: 3, title: "Classical Machine Learning", description: "Regression, classification, decision trees, random forests, and scikit-learn pipelines.", skills: ["Machine Learning"] },
      { phase: 4, title: "Advanced Modeling & Deep Learning", description: "Neural networks, time series forecasting, and model evaluation metrics.", skills: ["Deep Learning"] },
      { phase: 5, title: "Deployment & Portfolio", description: "Containerize models with FastAPI, build interactive Streamlit dashboards, and publish Kaggle notebooks.", skills: ["Git & GitHub", "Data Storytelling"] }
    ],
    relatedCareerIds: ["data-analyst", "ai-ml-engineer", "quantitative-analyst"],
    recommendedResourceIds: ["res-py-1", "res-stats-1", "res-ml-1"]
  },
  {
    id: "cybersecurity-analyst",
    title: "Cybersecurity Analyst",
    category: "Technology",
    description: "Protect organizations from security threats, audit vulnerabilities, and respond to cyber incidents.",
    overview: "Cybersecurity Analysts safeguard networks, servers, and sensitive customer data. You monitor real-time traffic for breaches, conduct vulnerability assessments, and implement zero-trust security policies.",
    salaryRange: "$75,000 - $115,000 / year",
    jobGrowth: "+32% (Critical demand)",
    difficulty: "Moderate",
    estimatedEffort: "6 - 9 months",
    requiredSkills: [
      { name: "Network Security", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Linux Basics", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Ethical Hacking", importance: "important", minimumLevel: "Beginner" },
      { name: "Problem Solving", importance: "critical", minimumLevel: "Intermediate" }
    ],
    preferredSkills: ["SIEM Tools", "Python", "AWS Basics", "Git & GitHub"],
    educationFit: ["Computer Science", "Cybersecurity", "Information Technology", "Networking", "Engineering"],
    alignedInterests: ["Technology", "Research", "Problem Solving"],
    workStyles: ["Hybrid", "On-site", "Remote"],
    typicalLearningPhases: [
      { phase: 1, title: "Networking Fundamentals", description: "TCP/IP, OSI model, DNS, subnets, routers, firewalls, and ports.", skills: ["Network Security"] },
      { phase: 2, title: "Linux & Command Line", description: "Shell scripting, file permissions, daemon management, and log auditing.", skills: ["Linux Basics"] },
      { phase: 3, title: "Defensive Security & Threat Hunting", description: "Intrusion detection, SIEM log analysis, and incident triage.", skills: ["SIEM Tools"] },
      { phase: 4, title: "Vulnerability Assessment & Pen Testing", description: "OWASP Top 10, penetration testing methodology, and vulnerability remediation.", skills: ["Ethical Hacking"] },
      { phase: 5, title: "Security Certifications & Labs", description: "CompTIA Security+ practice, TryHackMe labs, and security audit reports.", skills: ["Problem Solving", "Communication"] }
    ],
    relatedCareerIds: ["cloud-engineer", "software-developer"],
    recommendedResourceIds: ["res-sec-1", "res-linux-1"]
  },
  {
    id: "cloud-engineer",
    title: "Cloud Engineer",
    category: "Technology",
    description: "Architect, deploy, and scale highly available cloud infrastructure using AWS, Docker, and automation.",
    overview: "Cloud Engineers build the backbone of modern tech. You provision compute, storage, and networking in the cloud, configure auto-scaling, and ensure high reliability and disaster recovery.",
    salaryRange: "$85,000 - $135,000 / year",
    jobGrowth: "+27% (High demand)",
    difficulty: "Moderate",
    estimatedEffort: "6 - 9 months",
    requiredSkills: [
      { name: "AWS Basics", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Linux Basics", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Docker", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Git & GitHub", importance: "important", minimumLevel: "Intermediate" }
    ],
    preferredSkills: ["Kubernetes", "CI/CD Pipelines", "Python", "Node.js"],
    educationFit: ["Computer Science", "Information Technology", "Software Engineering", "Engineering"],
    alignedInterests: ["Technology", "Problem Solving"],
    workStyles: ["Remote", "Hybrid"],
    typicalLearningPhases: [
      { phase: 1, title: "Operating Systems & Networks", description: "Linux system administration, bash scripting, and IP networking.", skills: ["Linux Basics"] },
      { phase: 2, title: "Cloud Platform Architecture", description: "AWS EC2, S3, VPC, IAM policies, and serverless compute.", skills: ["AWS Basics"] },
      { phase: 3, title: "Containerization & Docker", description: "Writing Dockerfiles, multi-stage builds, container registries, and docker-compose.", skills: ["Docker"] },
      { phase: 4, title: "Automation & CI/CD", description: "Infrastructure as Code (Terraform) and GitHub Actions automation pipelines.", skills: ["CI/CD Pipelines"] },
      { phase: 5, title: "Kubernetes & Production Readiness", description: "Cluster orchestration, ingress controllers, observability, and certification preparation.", skills: ["Kubernetes"] }
    ],
    relatedCareerIds: ["devops-engineer", "software-developer", "cybersecurity-analyst"],
    recommendedResourceIds: ["res-aws-1", "res-docker-1", "res-linux-1"]
  },
  {
    id: "business-analyst",
    title: "Business Analyst",
    category: "Business",
    description: "Bridge business requirements with technical implementations through process mapping and data evaluation.",
    overview: "Business Analysts analyze operational workflows, document technical specifications, and calculate ROI to ensure projects deliver measurable business value.",
    salaryRange: "$65,000 - $100,000 / year",
    jobGrowth: "+14% (Steady growth)",
    difficulty: "Beginner-Friendly",
    estimatedEffort: "3 - 6 months",
    requiredSkills: [
      { name: "Excel", importance: "critical", minimumLevel: "Intermediate" },
      { name: "SQL", importance: "important", minimumLevel: "Beginner" },
      { name: "Communication", importance: "critical", minimumLevel: "Advanced" },
      { name: "Problem Solving", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Data Visualization", importance: "important", minimumLevel: "Beginner" }
    ],
    preferredSkills: ["Agile & Scrum", "Power BI", "Market Research"],
    educationFit: ["Business", "Commerce", "Economics", "Information Systems", "Engineering"],
    alignedInterests: ["Business", "Management", "Data"],
    workStyles: ["Hybrid", "On-site", "Remote"],
    typicalLearningPhases: [
      { phase: 1, title: "Business Process Modeling", description: "Workflow diagrams, stakeholder interview techniques, and gap analysis.", skills: ["Problem Solving", "Communication"] },
      { phase: 2, title: "Advanced Spreadsheets", description: "Financial formulas, scenario analysis, pivot tables, and lookup functions.", skills: ["Excel"] },
      { phase: 3, title: "SQL & Data Extraction", description: "Querying relational databases to validate business assumptions.", skills: ["SQL"] },
      { phase: 4, title: "Requirements & Agile Documentation", description: "Writing user stories, acceptance criteria, and managing change requests.", skills: ["Agile & Scrum"] },
      { phase: 5, title: "Executive Reporting & Presentation", description: "Designing dashboards and presenting business case proposals to leadership.", skills: ["Data Visualization", "Data Storytelling"] }
    ],
    relatedCareerIds: ["data-analyst", "product-manager", "financial-analyst"],
    recommendedResourceIds: ["res-excel-1", "res-sql-1"]
  },
  {
    id: "digital-marketing-specialist",
    title: "Digital Marketing Specialist",
    category: "Business",
    description: "Grow organic and paid audience acquisition through SEO, content strategy, email, and performance analytics.",
    overview: "Digital Marketers create data-backed growth strategies. You audit search engine rankings, run ad campaigns, measure user conversion funnels, and write engaging content.",
    salaryRange: "$55,000 - $85,000 / year",
    jobGrowth: "+19% (Fast growth)",
    difficulty: "Beginner-Friendly",
    estimatedEffort: "3 - 5 months",
    requiredSkills: [
      { name: "SEO & SEM", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Google Analytics", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Content Marketing", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Communication", importance: "critical", minimumLevel: "Intermediate" }
    ],
    preferredSkills: ["Conversion Optimization", "Excel", "Figma"],
    educationFit: ["Marketing", "Communications", "Business", "Journalism", "Liberal Arts"],
    alignedInterests: ["Business", "Creativity"],
    workStyles: ["Remote", "Hybrid", "Flexible"],
    typicalLearningPhases: [
      { phase: 1, title: "Search Engine Optimization (SEO)", description: "Keyword research, on-page optimization, backlink building, and technical SEO audits.", skills: ["SEO & SEM"] },
      { phase: 2, title: "Web Analytics & Tracking", description: "Setting up Google Analytics 4, event tracking, and conversion funnels.", skills: ["Google Analytics"] },
      { phase: 3, title: "Content Marketing & Copywriting", description: "Drafting high-ranking articles, newsletter funnels, and social strategies.", skills: ["Content Marketing", "Communication"] },
      { phase: 4, title: "Paid Advertising (PPC)", description: "Google Ads, LinkedIn campaigns, budget optimization, and A/B ad creative testing.", skills: ["Conversion Optimization"] },
      { phase: 5, title: "Growth Portfolio", description: "Run a live growth campaign for a project or blog with documented CAC, traffic, and leads.", skills: ["Excel"] }
    ],
    relatedCareerIds: ["growth-marketing-manager", "product-manager"],
    recommendedResourceIds: ["res-mkt-1"]
  },
  {
    id: "financial-analyst",
    title: "Financial Analyst",
    category: "Finance",
    description: "Analyze financial statements, forecast budgets, and evaluate investment opportunities for organizations.",
    overview: "Financial Analysts help companies make smart money decisions. You build 3-statement financial models, forecast quarterly cash flows, and conduct competitor financial benchmarking.",
    salaryRange: "$70,000 - $105,000 / year",
    jobGrowth: "+11% (Average growth)",
    difficulty: "Moderate",
    estimatedEffort: "4 - 8 months",
    requiredSkills: [
      { name: "Excel", importance: "critical", minimumLevel: "Advanced" },
      { name: "Financial Modeling", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Corporate Finance", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Critical Thinking", importance: "important", minimumLevel: "Intermediate" }
    ],
    preferredSkills: ["Valuation", "Statistics", "Power BI"],
    educationFit: ["Finance", "Economics", "Accounting", "Business", "Mathematics"],
    alignedInterests: ["Finance", "Data", "Business"],
    workStyles: ["On-site", "Hybrid"],
    typicalLearningPhases: [
      { phase: 1, title: "Accounting & Financial Statements", description: "Income statement, balance sheet, and cash flow statement interconnections.", skills: ["Corporate Finance"] },
      { phase: 2, title: "Advanced Financial Excel", description: "Dynamic formulas, sensitivity tables, Monte Carlo basics, and shortcut efficiency.", skills: ["Excel"] },
      { phase: 3, title: "Discounted Cash Flow & Valuation", description: "DCF modeling, WACC calculation, comparable company analysis, and precedent transactions.", skills: ["Financial Modeling", "Valuation"] },
      { phase: 4, title: "Financial Presentation", description: "Building executive pitch decks with clean financial visualization.", skills: ["Power BI", "Critical Thinking"] },
      { phase: 5, title: "Case Study Portfolio", description: "Perform full investment thesis on a public company with forecast model.", skills: ["Data Storytelling"] }
    ],
    relatedCareerIds: ["quantitative-analyst", "data-analyst", "business-analyst"],
    recommendedResourceIds: ["res-excel-1"]
  },
  {
    id: "ai-ml-engineer",
    title: "AI / Machine Learning Engineer",
    category: "Data",
    description: "Build, fine-tune, and deploy artificial intelligence models and large language model systems at scale.",
    overview: "AI/ML Engineers bridge research and software engineering. You build data pipelines, train neural networks, evaluate foundation models, and optimize inference latency in production.",
    salaryRange: "$110,000 - $175,000 / year",
    jobGrowth: "+40% (Explosive demand)",
    difficulty: "Advanced",
    estimatedEffort: "8 - 14 months",
    requiredSkills: [
      { name: "Python", importance: "critical", minimumLevel: "Advanced" },
      { name: "Machine Learning", importance: "critical", minimumLevel: "Advanced" },
      { name: "Deep Learning", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Git & GitHub", importance: "important", minimumLevel: "Intermediate" }
    ],
    preferredSkills: ["Docker", "REST APIs", "Statistics", "Kubernetes"],
    educationFit: ["Computer Science", "Artificial Intelligence", "Data Science", "Mathematics", "Engineering"],
    alignedInterests: ["Technology", "Data", "Research"],
    workStyles: ["Remote", "Hybrid"],
    typicalLearningPhases: [
      { phase: 1, title: "Math Foundations of AI", description: "Linear algebra, matrix decomposition, multivariate calculus, and probabilistic reasoning.", skills: ["Statistics"] },
      { phase: 2, title: "Deep Learning Architectures", description: "Convolutional networks, RNNs, transformers, and attention mechanisms in PyTorch.", skills: ["Deep Learning", "Python"] },
      { phase: 3, title: "LLMs & Modern GenAI", description: "Prompt engineering, embeddings, RAG pipelines, and model fine-tuning.", skills: ["Machine Learning"] },
      { phase: 4, title: "MLOps & Model Serving", description: "FastAPI model endpoints, ONNX quantization, model registries, and Docker containers.", skills: ["Docker", "REST APIs"] },
      { phase: 5, title: "Production AI Portfolio", description: "Deploy an end-to-end intelligent agent or semantic search engine on cloud infrastructure.", skills: ["Git & GitHub"] }
    ],
    relatedCareerIds: ["data-scientist", "software-developer", "cloud-engineer"],
    recommendedResourceIds: ["res-py-1", "res-ml-1"]
  },
  {
    id: "devops-engineer",
    title: "DevOps Engineer",
    category: "Technology",
    description: "Automate software delivery pipelines, manage cloud clusters, and uphold 99.99% system uptime.",
    overview: "DevOps Engineers eliminate the barrier between writing code and running it reliably. You build CI/CD automation, monitor alerts, manage Kubernetes clusters, and codify infrastructure.",
    salaryRange: "$90,000 - $140,000 / year",
    jobGrowth: "+26% (Very high demand)",
    difficulty: "Advanced",
    estimatedEffort: "6 - 10 months",
    requiredSkills: [
      { name: "Linux Basics", importance: "critical", minimumLevel: "Advanced" },
      { name: "Docker", importance: "critical", minimumLevel: "Intermediate" },
      { name: "CI/CD Pipelines", importance: "critical", minimumLevel: "Intermediate" },
      { name: "Git & GitHub", importance: "critical", minimumLevel: "Intermediate" }
    ],
    preferredSkills: ["Kubernetes", "AWS Basics", "Python", "REST APIs"],
    educationFit: ["Computer Science", "Information Technology", "Software Engineering"],
    alignedInterests: ["Technology", "Problem Solving"],
    workStyles: ["Remote", "Hybrid"],
    typicalLearningPhases: [
      { phase: 1, title: "Advanced Linux Administration", description: "System internals, bash scripting, network troubleshooting, and security hardening.", skills: ["Linux Basics"] },
      { phase: 2, title: "Continuous Integration & Delivery", description: "Building automated test and build pipelines using GitHub Actions.", skills: ["Git & GitHub", "CI/CD Pipelines"] },
      { phase: 3, title: "Containerization & Docker Orchestration", description: "Multi-stage Dockerfiles and container lifecycle management.", skills: ["Docker"] },
      { phase: 4, title: "Cloud Infrastructure Automation", description: "AWS infrastructure provisioning with Terraform and declarative configs.", skills: ["AWS Basics"] },
      { phase: 5, title: "Kubernetes & Observability", description: "Deploying workloads on K8s, Prometheus metrics, and Grafana dashboards.", skills: ["Kubernetes"] }
    ],
    relatedCareerIds: ["cloud-engineer", "software-developer"],
    recommendedResourceIds: ["res-linux-1", "res-docker-1", "res-aws-1"]
  }
];
var INITIAL_RESOURCES = [
  {
    id: "res-sql-1",
    title: "SQL for Data Analysis: Complete Interactive Course",
    provider: "Khan Academy & Mode Analytics",
    skill: "SQL",
    level: "Beginner",
    type: "Course",
    duration: "15 hours",
    isFree: true,
    url: "https://www.khanacademy.org/computing/computer-programming/sql",
    rating: 4.8,
    description: "Learn relational database queries, SELECT statements, WHERE filters, aggregate functions, and JOINs with live exercises."
  },
  {
    id: "res-excel-1",
    title: "Excel Skills for Business & Analytics",
    provider: "Macquarie University / Coursera",
    skill: "Excel",
    level: "Beginner",
    type: "Course",
    duration: "20 hours",
    isFree: true,
    url: "https://www.coursera.org/learn/excel-essentials",
    rating: 4.9,
    description: "Master Excel spreadsheets, dynamic formulas (VLOOKUP, XLOOKUP, INDEX/MATCH), pivot tables, and conditional formatting."
  },
  {
    id: "res-stats-1",
    title: "Introductory Statistics & Probability",
    provider: "Harvard University / edX",
    skill: "Statistics",
    level: "Beginner",
    type: "Course",
    duration: "25 hours",
    isFree: true,
    url: "https://online-learning.harvard.edu/course/introduction-probability",
    rating: 4.8,
    description: "Understand central tendency, variance, normal distributions, confidence intervals, and hypothesis testing intuitively."
  },
  {
    id: "res-pbi-1",
    title: "Microsoft Power BI Data Analyst Official Track",
    provider: "Microsoft Learn",
    skill: "Power BI",
    level: "Beginner",
    type: "Documentation",
    duration: "18 hours",
    isFree: true,
    url: "https://learn.microsoft.com/en-us/training/paths/data-analytics-microsoft/",
    rating: 4.7,
    description: "Create interactive dashboards, connect varied data sources, write DAX measures, and publish business intelligence reports."
  },
  {
    id: "res-py-1",
    title: "CS50's Introduction to Programming with Python",
    provider: "Harvard University",
    skill: "Python",
    level: "Beginner",
    type: "Course",
    duration: "35 hours",
    isFree: true,
    url: "https://cs50.harvard.edu/python/",
    rating: 4.9,
    description: "An approachable, world-class introduction to Python syntax, functions, object-oriented principles, and unit testing."
  },
  {
    id: "res-js-1",
    title: "JavaScript Algorithms and Data Structures",
    provider: "freeCodeCamp",
    skill: "JavaScript",
    level: "Beginner",
    type: "Practice",
    duration: "40 hours",
    isFree: true,
    url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/",
    rating: 4.9,
    description: "Hands-on interactive challenges covering variables, ES6+ methods, arrays, objects, recursion, and algorithm practice."
  },
  {
    id: "res-react-1",
    title: "Full Modern React Course with Hooks & State",
    provider: "React Official Documentation & Scrimba",
    skill: "React",
    level: "Intermediate",
    type: "Tutorial",
    duration: "22 hours",
    isFree: true,
    url: "https://react.dev/learn",
    rating: 4.9,
    description: "Official interactive guides on components, state management, useEffect best practices, and clean architecture."
  },
  {
    id: "res-node-1",
    title: "Node.js & Express RESTful API Development",
    provider: "Mozilla Developer Network (MDN)",
    skill: "Node.js",
    level: "Intermediate",
    type: "Documentation",
    duration: "16 hours",
    isFree: true,
    url: "https://developer.mozilla.org/en-US/docs/Learn/Server-side/Express_Nodejs",
    rating: 4.8,
    description: "Learn routing, middleware, asynchronous event loops, request validation, and database connections in Express."
  },
  {
    id: "res-git-1",
    title: "Git Immersion & GitHub Workflow",
    provider: "GitHub Skills",
    skill: "Git & GitHub",
    level: "Beginner",
    type: "Practice",
    duration: "8 hours",
    isFree: true,
    url: "https://skills.github.com/",
    rating: 4.8,
    description: "Step-by-step interactive repository management: branch management, commits, pull requests, merge conflict resolution."
  },
  {
    id: "res-figma-1",
    title: "Figma for UI/UX: Design From Scratch to Prototype",
    provider: "Figma Official Education",
    skill: "Figma",
    level: "Beginner",
    type: "Tutorial",
    duration: "14 hours",
    isFree: true,
    url: "https://www.figma.com/resources/learn-design/",
    rating: 4.9,
    description: "Learn frames, autolayout 5.0, components, variable tokens, interactive smart animate transitions, and wireframing."
  },
  {
    id: "res-ux-1",
    title: "Google UX Design Professional Certificate",
    provider: "Google / Coursera",
    skill: "UX Research",
    level: "Beginner",
    type: "Certification",
    duration: "45 hours",
    isFree: false,
    url: "https://www.coursera.org/professional-certificates/google-ux-design",
    rating: 4.8,
    description: "Comprehensive curriculum covering empathetic research, usability testing, persona development, and portfolio construction."
  },
  {
    id: "res-ui-1",
    title: "Refactoring UI & Visual Hierarchy Masterclass",
    provider: "Adam Wathan & Steve Schoger",
    skill: "UI Design",
    level: "Intermediate",
    type: "Documentation",
    duration: "10 hours",
    isFree: false,
    url: "https://www.refactoringui.com/",
    rating: 4.9,
    description: "Practical tactics to make digital interfaces look clean, polished, and balanced without relying on arbitrary decorations."
  },
  {
    id: "res-pm-1",
    title: "Product Management Fundamentals",
    provider: "University of Virginia / Coursera",
    skill: "Product Strategy",
    level: "Beginner",
    type: "Course",
    duration: "18 hours",
    isFree: true,
    url: "https://www.coursera.org/learn/uva-darden-digital-product-management",
    rating: 4.7,
    description: "Learn hypothesis-driven product discovery, metrics definition, stakeholder alignment, and product roadmapping."
  },
  {
    id: "res-agile-1",
    title: "Applied Scrum & Agile for Modern Teams",
    provider: "Atlassian Agile Coach",
    skill: "Agile & Scrum",
    level: "Beginner",
    type: "Documentation",
    duration: "6 hours",
    isFree: true,
    url: "https://www.atlassian.com/agile",
    rating: 4.8,
    description: "Comprehensive guides on sprints, backlog refinement, standups, sprint retrospectives, and velocity metrics."
  },
  {
    id: "res-ml-1",
    title: "Machine Learning Specialization",
    provider: "DeepLearning.AI & Andrew Ng",
    skill: "Machine Learning",
    level: "Intermediate",
    type: "Course",
    duration: "45 hours",
    isFree: true,
    url: "https://www.coursera.org/specializations/machine-learning-introduction",
    rating: 4.9,
    description: "The definitive course on linear regression, logistic regression, neural networks, decision trees, and un-supervised learning."
  },
  {
    id: "res-linux-1",
    title: "Introduction to Linux & Bash Shell",
    provider: "Linux Foundation / edX",
    skill: "Linux Basics",
    level: "Beginner",
    type: "Course",
    duration: "16 hours",
    isFree: true,
    url: "https://www.edx.org/learn/linux/the-linux-foundation-introduction-to-linux",
    rating: 4.7,
    description: "Filesystem navigation, permissions, process monitoring, piping, redirection, and practical command-line productivity."
  },
  {
    id: "res-docker-1",
    title: "Docker & Containers for Developers",
    provider: "Docker Official Get Started Track",
    skill: "Docker",
    level: "Beginner",
    type: "Tutorial",
    duration: "10 hours",
    isFree: true,
    url: "https://docs.docker.com/get-started/",
    rating: 4.8,
    description: "Container fundamentals, building minimal images, volume persistence, multi-container compose, and networking."
  },
  {
    id: "res-aws-1",
    title: "AWS Cloud Practitioner Essentials",
    provider: "Amazon Web Services (AWS)",
    skill: "AWS Basics",
    level: "Beginner",
    type: "Course",
    duration: "12 hours",
    isFree: true,
    url: "https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials/",
    rating: 4.7,
    description: "Cloud computing concepts, AWS compute (EC2, Lambda), storage (S3, EBS), database services, and security models."
  },
  {
    id: "res-sec-1",
    title: "Foundations of Cybersecurity",
    provider: "Google Cybersecurity Certificate",
    skill: "Network Security",
    level: "Beginner",
    type: "Certification",
    duration: "30 hours",
    isFree: false,
    url: "https://www.coursera.org/professional-certificates/google-cybersecurity",
    rating: 4.8,
    description: "Hands-on network security, SIEM tools, packet sniffing with Wireshark, and incident mitigation strategies."
  },
  {
    id: "res-mkt-1",
    title: "HubSpot Inbound & Digital Marketing Certification",
    provider: "HubSpot Academy",
    skill: "SEO & SEM",
    level: "Beginner",
    type: "Certification",
    duration: "8 hours",
    isFree: true,
    url: "https://academy.hubspot.com/courses/digital-marketing",
    rating: 4.8,
    description: "Foundations of search engine optimization, content strategy, email marketing workflows, and conversion optimization."
  }
];
var INITIAL_ASSESSMENT_QUESTIONS = [
  {
    id: "q1",
    order: 1,
    category: "Interests & Passion",
    title: "What kind of problem would you naturally enjoy solving the most?",
    helperText: "Think about what keeps you curious and engaged without feeling like boring homework.",
    type: "single",
    options: [
      { id: "q1_o1", text: "Finding patterns and answers hidden in large tables of data", categoryAffinity: "Data", skillsAssociated: ["SQL", "Excel", "Statistics"], interestsAssociated: ["Data", "Research"] },
      { id: "q1_o2", text: "Building a working digital tool, website, or mobile application", categoryAffinity: "Technology", skillsAssociated: ["JavaScript", "HTML & CSS", "Python"], interestsAssociated: ["Technology", "Creativity"] },
      { id: "q1_o3", text: "Designing how an app looks, feels, and is navigated by users", categoryAffinity: "Design", skillsAssociated: ["Figma", "UI Design", "UX Research"], interestsAssociated: ["Design", "Creativity"] },
      { id: "q1_o4", text: "Deciding what product to build, organizing tasks, and talking to clients", categoryAffinity: "Business", skillsAssociated: ["Product Strategy", "Communication", "User Stories"], interestsAssociated: ["Business", "Management"] },
      { id: "q1_o5", text: "Investigating security weaknesses and protecting systems from unauthorized access", categoryAffinity: "Technology", skillsAssociated: ["Network Security", "Linux Basics"], interestsAssociated: ["Technology", "Research"] }
    ]
  },
  {
    id: "q2",
    order: 2,
    category: "Work Environment & Style",
    title: "How do you prefer to spend the majority of your daily work hours?",
    helperText: "Be honest with what suits your personality best.",
    type: "single",
    options: [
      { id: "q2_o1", text: "Deep focus time writing code or building architecture independently", categoryAffinity: "Technology", interestsAssociated: ["Technology"] },
      { id: "q2_o2", text: "Balancing solo analysis with presenting dashboards and insights to team members", categoryAffinity: "Data", interestsAssociated: ["Data", "Business"] },
      { id: "q2_o3", text: "Brainstorming flows with teammates, talking to users, and refining visual prototypes", categoryAffinity: "Design", interestsAssociated: ["Design"] },
      { id: "q2_o4", text: "Leading discussions, aligning cross-functional teams, and clearing project roadblocks", categoryAffinity: "Business", interestsAssociated: ["Business", "Management"] }
    ]
  },
  {
    id: "q3",
    order: 3,
    category: "Mathematics & Numbers",
    title: "How comfortable do you feel working with numbers, formulas, and statistics?",
    helperText: "Different careers rely on different levels of quantitative rigor.",
    type: "single",
    options: [
      { id: "q3_o1", text: "I love numbers, statistical correlations, and finding mathematical trends", categoryAffinity: "Data", skillsAssociated: ["Statistics", "Excel", "Machine Learning"] },
      { id: "q3_o2", text: "I am comfortable with basic arithmetic, averages, and spreadsheet formulas", categoryAffinity: "Business", skillsAssociated: ["Excel"] },
      { id: "q3_o3", text: "I prefer logical rules and conditional logic rather than heavy math", categoryAffinity: "Technology", skillsAssociated: ["Problem Solving", "JavaScript"] },
      { id: "q3_o4", text: "I prefer visual thinking, user empathy, and aesthetics over mathematics", categoryAffinity: "Design", skillsAssociated: ["UI Design"] }
    ]
  },
  {
    id: "q4",
    order: 4,
    category: "Technology & Tools",
    title: "Which technical activities sound most appealing to you right now?",
    helperText: "Select up to 2 options that excite you.",
    type: "multiple",
    options: [
      { id: "q4_o1", text: "Writing code to automate repetitive tasks or fetch data via APIs", categoryAffinity: "Technology", skillsAssociated: ["Python", "JavaScript"] },
      { id: "q4_o2", text: "Creating charts that tell an impactful story to non-technical people", categoryAffinity: "Data", skillsAssociated: ["Data Visualization", "Power BI"] },
      { id: "q4_o3", text: "Crafting pixel-perfect layouts, color palettes, and interactive prototypes", categoryAffinity: "Design", skillsAssociated: ["Figma", "UI Design"] },
      { id: "q4_o4", text: "Reviewing business metrics like user retention, profit margins, and growth", categoryAffinity: "Business", skillsAssociated: ["Product Strategy", "Market Research"] },
      { id: "q4_o5", text: "Configuring servers, containers, and deployment automation", categoryAffinity: "Technology", skillsAssociated: ["Docker", "AWS Basics"] }
    ]
  },
  {
    id: "q5",
    order: 5,
    category: "Communication Style",
    title: "When working in a team, which role do you naturally fall into?",
    type: "single",
    options: [
      { id: "q5_o1", text: "The Builder: I translate requirements into working code and technical solutions", categoryAffinity: "Technology" },
      { id: "q5_o2", text: "The Detective: I dig into the details and provide evidence to back up decisions", categoryAffinity: "Data" },
      { id: "q5_o3", text: "The Empath: I advocate for the customer experience and user simplicity", categoryAffinity: "Design" },
      { id: "q5_o4", text: "The Organizer: I set priorities, keep everyone on schedule, and articulate goals", categoryAffinity: "Business" }
    ]
  },
  {
    id: "q6",
    order: 6,
    category: "Learning Goals",
    title: "How do you prefer to learn new technical or business skills?",
    type: "single",
    options: [
      { id: "q6_o1", text: "Building practical hands-on portfolio projects right away", interestsAssociated: ["Technology"] },
      { id: "q6_o2", text: "Structured interactive video courses with guided walkthroughs" },
      { id: "q6_o3", text: "Reading thorough documentation, books, and reference guides" },
      { id: "q6_o4", text: "Solving small daily problem sets and coding challenges" }
    ]
  },
  {
    id: "q7",
    order: 7,
    category: "Career Outcome",
    title: "What matters most to you in your first post-college job?",
    type: "single",
    options: [
      { id: "q7_o1", text: "High market demand and competitive entry-level compensation" },
      { id: "q7_o2", text: "Strong creative freedom and building tangible consumer experiences" },
      { id: "q7_o3", text: "Working with cutting-edge innovations (like AI, Cloud, or Big Data)" },
      { id: "q7_o4", text: "Clear path toward product leadership and management" }
    ]
  },
  {
    id: "q8",
    order: 8,
    category: "Aptitude & Problem Solving",
    title: "When an unexpected error or bug occurs in a system, what is your first reaction?",
    type: "single",
    options: [
      { id: "q8_o1", text: "Read the logs, isolate the failing step, and test hypotheses methodically", categoryAffinity: "Technology", skillsAssociated: ["Problem Solving"] },
      { id: "q8_o2", text: "Inspect the incoming data to see if corrupted inputs triggered the issue", categoryAffinity: "Data", skillsAssociated: ["Problem Solving", "SQL"] },
      { id: "q8_o3", text: "Evaluate whether the user interface misled the user into making an error", categoryAffinity: "Design", skillsAssociated: ["UX Research"] },
      { id: "q8_o4", text: "Communicate the impact to stakeholders and coordinate team mitigation", categoryAffinity: "Business", skillsAssociated: ["Communication"] }
    ]
  },
  {
    id: "q9",
    order: 9,
    category: "Data & Analytics Intuition",
    title: "Have you ever enjoyed working with Excel, spreadsheets, or organizing structured lists?",
    type: "single",
    options: [
      { id: "q9_o1", text: "Yes, I like organizing sheets, sorting filters, and using formulas", categoryAffinity: "Data", skillsAssociated: ["Excel"] },
      { id: "q9_o2", text: "I have used them when necessary, but prefer visual or conceptual tools" },
      { id: "q9_o3", text: "No, I prefer writing scripts or using code editors directly", categoryAffinity: "Technology" }
    ]
  },
  {
    id: "q10",
    order: 10,
    category: "Design & Visual Sensitivity",
    title: "When using an app or website, do you notice clunky layouts, poor contrast, or confusing buttons?",
    type: "single",
    options: [
      { id: "q10_o1", text: "Constantly! I immediately think about how the interface should be improved", categoryAffinity: "Design", skillsAssociated: ["UI Design"] },
      { id: "q10_o2", text: "Sometimes, but I care more whether it functions quickly without lag", categoryAffinity: "Technology" },
      { id: "q10_o3", text: "I care mostly about whether the information and numbers are accurate", categoryAffinity: "Data" }
    ]
  },
  {
    id: "q11",
    order: 11,
    category: "Industry Affinity",
    title: "Which industry would you be most excited to build solutions for?",
    type: "single",
    options: [
      { id: "q11_o1", text: "Software & Cloud SaaS Products" },
      { id: "q11_o2", text: "Fintech, Banking & Economic Markets" },
      { id: "q11_o3", text: "Healthcare & Scientific Research" },
      { id: "q11_o4", text: "E-commerce, Consumer Apps & Creator Economy" }
    ]
  },
  {
    id: "q12",
    order: 12,
    category: "Technical Foundation",
    title: "What is your current level of programming experience?",
    type: "single",
    options: [
      { id: "q12_o1", text: "Complete beginner (I have never written code or just tried tutorials)" },
      { id: "q12_o2", text: "Familiar with basics (variables, loops, basic functions in Python or JS)" },
      { id: "q12_o3", text: "Intermediate (built small projects, comfortable with Git and syntax)" },
      { id: "q12_o4", text: "Advanced (built full-stack or multi-tier apps with databases)" }
    ]
  },
  {
    id: "q13",
    order: 13,
    category: "Collaboration Style",
    title: "How do you feel about presenting your work and speaking in front of groups?",
    type: "single",
    options: [
      { id: "q13_o1", text: "I am confident presenting and explaining concepts to varied audiences", categoryAffinity: "Business", skillsAssociated: ["Communication"] },
      { id: "q13_o2", text: "I do fine if I have clear data, slides, and preparation", categoryAffinity: "Data", skillsAssociated: ["Communication"] },
      { id: "q13_o3", text: "I prefer written documentation and one-on-one code reviews", categoryAffinity: "Technology" }
    ]
  },
  {
    id: "q14",
    order: 14,
    category: "Work Pace & Risk",
    title: "What kind of work rhythm keeps you energized?",
    type: "single",
    options: [
      { id: "q14_o1", text: "Iterative, fast-paced sprints with frequent visual output" },
      { id: "q14_o2", text: "Thorough, structured projects with high emphasis on correctness and accuracy" },
      { id: "q14_o3", text: "Strategic, long-horizon planning with market feedback" }
    ]
  },
  {
    id: "q15",
    order: 15,
    category: "Creative vs Analytical",
    title: "If you had an entire afternoon to yourself, which would you pick?",
    type: "single",
    options: [
      { id: "q15_o1", text: "Tinkering with a side project, coding a feature, or setting up a server", categoryAffinity: "Technology" },
      { id: "q15_o2", text: "Analyzing a dataset to uncover surprising facts and statistics", categoryAffinity: "Data" },
      { id: "q15_o3", text: "Sketching layouts, redesigning an app screen, or drawing assets", categoryAffinity: "Design" },
      { id: "q15_o4", text: "Reading about startups, business models, or market strategies", categoryAffinity: "Business" }
    ]
  },
  {
    id: "q16",
    order: 16,
    category: "Confidence & Commitment",
    title: "How much time can you dedicate per week to career upskilling?",
    type: "single",
    options: [
      { id: "q16_o1", text: "3 - 5 hours per week (steady, manageable pace)" },
      { id: "q16_o2", text: "6 - 10 hours per week (consistent dedicated study)" },
      { id: "q16_o3", text: "12+ hours per week (accelerated, intensive roadmap)" }
    ]
  }
];

// server/db/atomicFile.ts
import fs from "node:fs";
import path from "node:path";
var WriteQueue = class {
  constructor() {
    this.queue = Promise.resolve();
  }
  async run(fn) {
    const resultPromise = this.queue.then(async () => {
      return await fn();
    });
    this.queue = resultPromise.then(
      () => {
      },
      () => {
      }
    );
    return resultPromise;
  }
};
var fileQueue = new WriteQueue();
async function writeAtomicJson(filePath, data, backup = true) {
  return fileQueue.run(async () => {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tempPath = `${filePath}.tmp.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 7)}`;
    const content = JSON.stringify(data, null, 2);
    try {
      const fd = fs.openSync(tempPath, "w");
      fs.writeSync(fd, content, 0, "utf-8");
      fs.fsyncSync(fd);
      fs.closeSync(fd);
      if (backup && fs.existsSync(filePath)) {
        const backupPath = `${filePath}.bak`;
        try {
          fs.copyFileSync(filePath, backupPath);
        } catch {
        }
      }
      fs.renameSync(tempPath, filePath);
    } catch (err) {
      if (fs.existsSync(tempPath)) {
        try {
          fs.unlinkSync(tempPath);
        } catch {
        }
      }
      throw err;
    }
  });
}
function readSafeJson(filePath, defaultValue) {
  if (!fs.existsSync(filePath)) {
    return defaultValue;
  }
  try {
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error(`[AtomicFile] Failed to parse ${filePath}:`, err);
    const backupPath = `${filePath}.bak`;
    if (fs.existsSync(backupPath)) {
      try {
        console.warn(`[AtomicFile] Attempting recovery from backup: ${backupPath}`);
        const rawBackup = fs.readFileSync(backupPath, "utf-8");
        return JSON.parse(rawBackup);
      } catch (backupErr) {
        console.error(`[AtomicFile] Backup file also invalid:`, backupErr);
      }
    }
    return defaultValue;
  }
}

// server/db/mongoErrorHandler.ts
function sanitizeUri(uri) {
  if (!uri) return "";
  return uri.replace(/\/\/(.*?):(.*?)@/, "//$1:****@");
}
function sanitizeError(err) {
  if (!err) return "Unknown error";
  const msg = err.message || String(err);
  return sanitizeUri(msg);
}
function isMongoConnectionError(err) {
  if (!err) return false;
  const errorName = err.name || "";
  const errorMessage = (err.message || "").toLowerCase();
  const errorCode = err.code || "";
  const connectionErrorNames = [
    "MongoNetworkError",
    "MongoServerSelectionError",
    "MongoTimeoutError",
    "MongoNotConnectedError",
    "MongoTopologyClosedError",
    "MongoNetworkTimeoutError",
    "MongoCompatibilityError"
  ];
  if (connectionErrorNames.includes(errorName)) {
    return true;
  }
  const networkErrorCodes = [
    "ECONNREFUSED",
    "ETIMEDOUT",
    "ENOTFOUND",
    "EPIPE",
    "EHOSTUNREACH",
    "ECONNRESET",
    "ENETUNREACH",
    "EAI_AGAIN"
  ];
  if (networkErrorCodes.includes(errorCode)) {
    return true;
  }
  if (errorMessage.includes("connect econnrefused") || errorMessage.includes("serverselectiontimeout") || errorMessage.includes("topology was destroyed") || errorMessage.includes("connection timed out") || errorMessage.includes("client must be connected") || errorMessage.includes("closed before receiving a response") || errorMessage.includes("no connection available") || errorMessage.includes("socket closed") || errorMessage.includes("pool was destroyed") || errorMessage.includes("not connected to any servers")) {
    return true;
  }
  return false;
}

// server/db/syncManager.ts
import { MongoClient } from "mongodb";

// server/db/syncJournal.ts
import path2 from "node:path";
var SyncJournal = class {
  constructor(customPath) {
    this.entries = [];
    this.isLoaded = false;
    this.journalPath = customPath || path2.join(process.cwd(), "data", "sync_journal.json");
  }
  async init() {
    if (this.isLoaded) return;
    this.entries = readSafeJson(this.journalPath, []);
    this.isLoaded = true;
  }
  async record(op) {
    await this.init();
    const entry = {
      id: `journal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      collection: op.collection,
      docId: op.docId,
      operation: op.operation,
      data: op.data ? JSON.parse(JSON.stringify(op.data)) : void 0,
      timestamp: op.timestamp || (/* @__PURE__ */ new Date()).toISOString(),
      synced: false
    };
    this.entries.push(entry);
    await this.persist();
    return entry;
  }
  async getPending() {
    await this.init();
    return this.entries.filter((e) => !e.synced);
  }
  async getPendingCount() {
    await this.init();
    return this.entries.filter((e) => !e.synced).length;
  }
  async markSynced(entryIds) {
    await this.init();
    const idSet = new Set(entryIds);
    this.entries = this.entries.filter((e) => !idSet.has(e.id));
    await this.persist();
  }
  async clear() {
    this.entries = [];
    await this.persist();
  }
  async persist() {
    await writeAtomicJson(this.journalPath, this.entries, false);
  }
};

// server/db/syncManager.ts
var COLLECTION_KEYS = {
  users: "id",
  profiles: "userId",
  careers: "id",
  skills: "name",
  resources: "id",
  assessmentQuestions: "id",
  assessmentSubmissions: "userId",
  roadmaps: "id",
  savedItems: "id",
  notifications: "id",
  activityLogs: "id"
};
var SyncManager = class {
  constructor(options, journal) {
    this.mongoClient = null;
    this.mongoDb = null;
    this.mode = "file";
    this.connectionStatus = "disconnected";
    this.syncStatus = "idle";
    this.lastSyncAt = null;
    this.lastError = null;
    this.isSyncing = false;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.isStopping = false;
    this.mongoUri = options.mongoUri;
    this.dbFile = options.dbFile;
    this.getLocalData = options.getLocalData;
    this.setLocalData = options.setLocalData;
    this.saveLocalFile = options.saveLocalFile;
    this.onModeChange = options.onModeChange;
    this.journal = journal || new SyncJournal();
  }
  getJournal() {
    return this.journal;
  }
  getDb() {
    return this.mongoDb;
  }
  getClient() {
    return this.mongoClient;
  }
  getMode() {
    return this.mode;
  }
  setMode(newMode) {
    if (this.mode !== newMode) {
      this.mode = newMode;
      console.log(`[Database] Mode changed: now using ${newMode === "mongodb" ? "MongoDB (Primary)" : "JSON Fallback (data/db.json)"}`);
      if (this.onModeChange) {
        this.onModeChange(newMode);
      }
    }
  }
  async getStatus() {
    const pendingCount = await this.journal.getPendingCount();
    return {
      mode: this.mode,
      connectionStatus: this.connectionStatus,
      syncStatus: this.syncStatus,
      lastSyncAt: this.lastSyncAt,
      lastError: this.lastError,
      pendingChangesCount: pendingCount,
      mongoUri: sanitizeUri(this.mongoUri),
      databaseName: this.mongoDb ? this.mongoDb.databaseName : "pathpilot",
      reconnectAttempts: this.reconnectAttempts
    };
  }
  /**
   * Initializes connection to MongoDB.
   * If available, runs initial migration/recovery sync and sets mode to 'mongodb'.
   * If unavailable, sets mode to 'file' and schedules background reconnect loop.
   */
  async initConnection() {
    await this.journal.init();
    if (!this.mongoUri || this.mongoUri.trim() === "") {
      console.log("[Database] MONGODB_URI not specified. Operating in JSON fallback mode (data/db.json).");
      this.setMode("file");
      this.connectionStatus = "disconnected";
      return;
    }
    this.connectionStatus = "connecting";
    console.log(`[Database] Attempting connection to MongoDB at: ${sanitizeUri(this.mongoUri)}...`);
    try {
      await this.connectToMongo();
      console.log(`[Database] Connected successfully to MongoDB database: "${this.mongoDb.databaseName}"`);
      this.connectionStatus = "connected";
      this.reconnectAttempts = 0;
      this.lastError = null;
      await this.synchronize();
      this.setMode("mongodb");
    } catch (err) {
      this.lastError = sanitizeError(err);
      console.warn(`[Database] Initial MongoDB connection failed (${this.lastError}). Switched to JSON fallback (data/db.json).`);
      this.setMode("file");
      this.connectionStatus = "disconnected";
      this.scheduleReconnect();
    }
  }
  /**
   * Establishes a MongoClient connection with event monitors.
   */
  async connectToMongo() {
    if (!this.mongoUri) throw new Error("MONGODB_URI is required");
    if (this.mongoClient) {
      try {
        await this.mongoClient.close();
      } catch {
      }
      this.mongoClient = null;
      this.mongoDb = null;
    }
    const client = new MongoClient(this.mongoUri, {
      serverSelectionTimeoutMS: 3e3,
      connectTimeoutMS: 3e3,
      socketTimeoutMS: 5e3
    });
    client.on("close", () => this.handleDisconnect("Connection closed"));
    client.on("error", (err) => this.handleDisconnect(`Client error: ${sanitizeError(err)}`));
    client.on("topologyClosed", () => this.handleDisconnect("Topology closed"));
    client.on("serverClosed", () => this.handleDisconnect("Server closed"));
    await client.connect();
    this.mongoClient = client;
    this.mongoDb = client.db();
  }
  /**
   * Called whenever a connection error occurs during an active operation or event.
   */
  handleDisconnect(reason = "Connection error") {
    if (this.isStopping) return;
    if (this.connectionStatus === "connected" || this.mode === "mongodb") {
      console.warn(`[Database] MongoDB connection lost (${reason}). Switching instantly to JSON fallback store.`);
      this.setMode("file");
      this.connectionStatus = "disconnected";
      this.lastError = reason;
      this.scheduleReconnect();
    }
  }
  /**
   * Background reconnection loop with exponential backoff and jitter.
   * Keeps app responsive without blocking any incoming requests.
   */
  scheduleReconnect() {
    if (this.reconnectTimer || this.isStopping || !this.mongoUri) return;
    this.connectionStatus = "reconnecting";
    this.reconnectAttempts++;
    const baseDelay = 2e3;
    const factor = Math.min(Math.pow(1.5, this.reconnectAttempts - 1), 12.5);
    const jitter = Math.floor(Math.random() * 500);
    const delay = Math.round(baseDelay * factor + jitter);
    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null;
      await this.attemptReconnect();
    }, delay);
    if (this.reconnectTimer && typeof this.reconnectTimer.unref === "function") {
      this.reconnectTimer.unref();
    }
  }
  async attemptReconnect() {
    if (this.isStopping) return;
    try {
      await this.connectToMongo();
      console.log(`[Database] MongoDB reconnected successfully to "${this.mongoDb.databaseName}". Starting recovery synchronization...`);
      this.connectionStatus = "connected";
      this.reconnectAttempts = 0;
      this.lastError = null;
      await this.synchronize();
      this.setMode("mongodb");
    } catch (err) {
      this.lastError = sanitizeError(err);
      this.connectionStatus = "reconnecting";
      this.scheduleReconnect();
    }
  }
  /**
   * Safe, Idempotent Synchronization & Reconciliation Engine.
   * 1. Confirms MongoDB ping.
   * 2. Takes safety backup of local JSON.
   * 3. Migrates initial data if MongoDB is empty.
   * 4. Replays journaled operations.
   * 5. Reconciles all 11 collections with conflict resolution (newest timestamp wins).
   * 6. Updates local cache and persists.
   */
  async synchronize() {
    if (!this.mongoDb) {
      return { success: false, syncedItems: 0, error: "MongoDB is not connected" };
    }
    if (this.isSyncing) {
      console.log("[Sync] Synchronization already in progress. Skipping redundant request.");
      return { success: true, syncedItems: 0 };
    }
    this.isSyncing = true;
    this.syncStatus = "syncing";
    let syncedCount = 0;
    try {
      await this.mongoDb.command({ ping: 1 });
      const localData = this.getLocalData();
      if (!localData) {
        throw new Error("Local data is not loaded");
      }
      const userCol = this.mongoDb.collection("users");
      const mongoUserCount = await userCol.countDocuments();
      if (mongoUserCount === 0 && Array.isArray(localData.users) && localData.users.length > 0) {
        console.log("[Sync] MongoDB is empty. Migrating all initial JSON data to MongoDB...");
        for (const [colName, pKey] of Object.entries(COLLECTION_KEYS)) {
          const items = localData[colName];
          if (Array.isArray(items) && items.length > 0) {
            const collection = this.mongoDb.collection(colName);
            for (const item of items) {
              const filter = { [pKey]: item[pKey] };
              await collection.replaceOne(filter, item, { upsert: true });
              syncedCount++;
            }
          }
        }
        console.log(`[Sync] Initial migration complete. Migrated ${syncedCount} records into MongoDB.`);
      }
      const pendingEntries = await this.journal.getPending();
      const processedEntryIds = [];
      if (pendingEntries.length > 0) {
        console.log(`[Sync] Replaying ${pendingEntries.length} offline journaled operations to MongoDB...`);
        for (const entry of pendingEntries) {
          const pKey = COLLECTION_KEYS[entry.collection] || "id";
          const collection = this.mongoDb.collection(entry.collection);
          try {
            if (entry.operation === "delete") {
              await collection.deleteOne({ [pKey]: entry.docId });
              syncedCount++;
              processedEntryIds.push(entry.id);
            } else if (entry.operation === "insert" || entry.operation === "update") {
              if (entry.data) {
                await collection.replaceOne({ [pKey]: entry.docId }, entry.data, { upsert: true });
                syncedCount++;
                processedEntryIds.push(entry.id);
              }
            }
          } catch (entryErr) {
            if (isMongoConnectionError(entryErr)) {
              throw entryErr;
            }
            console.error(`[Sync] Failed to apply journal entry ${entry.id}:`, entryErr);
          }
        }
        await this.journal.markSynced(processedEntryIds);
      }
      for (const [colName, pKey] of Object.entries(COLLECTION_KEYS)) {
        const collection = this.mongoDb.collection(colName);
        const mongoDocs = await collection.find({}).toArray();
        const localList = Array.isArray(localData[colName]) ? localData[colName] : [];
        const mongoMap = /* @__PURE__ */ new Map();
        for (const mDoc of mongoDocs) {
          const { _id, ...cleanDoc } = mDoc;
          const keyVal = cleanDoc[pKey];
          if (keyVal) {
            mongoMap.set(String(keyVal), cleanDoc);
          }
        }
        const localMap = /* @__PURE__ */ new Map();
        for (const lDoc of localList) {
          const keyVal = lDoc[pKey];
          if (keyVal) {
            localMap.set(String(keyVal), lDoc);
          }
        }
        for (const [keyVal, lDoc] of localMap.entries()) {
          if (!mongoMap.has(keyVal)) {
            await collection.replaceOne({ [pKey]: lDoc[pKey] }, lDoc, { upsert: true });
            mongoMap.set(keyVal, lDoc);
            syncedCount++;
          } else {
            const mDoc = mongoMap.get(keyVal);
            const localTimestamp = new Date(lDoc.updatedAt || lDoc.createdAt || 0).getTime();
            const mongoTimestamp = new Date(mDoc.updatedAt || mDoc.createdAt || 0).getTime();
            if (localTimestamp > mongoTimestamp && localTimestamp > 0) {
              await collection.replaceOne({ [pKey]: lDoc[pKey] }, lDoc, { upsert: true });
              mongoMap.set(keyVal, lDoc);
              syncedCount++;
            } else if (mongoTimestamp > localTimestamp && mongoTimestamp > 0) {
              localMap.set(keyVal, mDoc);
            }
          }
        }
        localData[colName] = Array.from(mongoMap.values());
      }
      this.setLocalData(localData);
      await this.saveLocalFile();
      this.lastSyncAt = (/* @__PURE__ */ new Date()).toISOString();
      this.syncStatus = "completed";
      console.log(`[Sync] Synchronization complete! ${syncedCount} items reconciled/synchronized.`);
      return { success: true, syncedItems: syncedCount };
    } catch (err) {
      this.syncStatus = "failed";
      this.lastError = sanitizeError(err);
      console.error(`[Sync] Synchronization failed: ${this.lastError}`);
      if (isMongoConnectionError(err)) {
        this.handleDisconnect(`Sync connection lost: ${this.lastError}`);
      }
      return { success: false, syncedItems: syncedCount, error: this.lastError };
    } finally {
      this.isSyncing = false;
    }
  }
  async close() {
    this.isStopping = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.mongoClient) {
      try {
        await this.mongoClient.close();
      } catch {
      }
      this.mongoClient = null;
      this.mongoDb = null;
    }
  }
};

// server/db/store.ts
var DATA_DIR = path3.join(process.cwd(), "data");
var DB_FILE = path3.join(DATA_DIR, "db.json");
function escapeRegex(text) {
  return text.replace(/[/\-\\^$*+?.()|[\]{}]/g, "\\$&");
}
function sanitizeMongoDoc(doc) {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return rest;
}
var DatabaseStore = class {
  constructor(options) {
    this.data = {
      users: [],
      profiles: [],
      careers: [],
      skills: [],
      resources: [],
      assessmentQuestions: [],
      assessmentSubmissions: [],
      roadmaps: [],
      savedItems: [],
      notifications: [],
      activityLogs: []
    };
    this.isInitialized = false;
    this.customDbFile = options?.dbFile;
    const targetFile = this.customDbFile || DB_FILE;
    const journalPath = options?.journalPath || path3.join(path3.dirname(targetFile), "sync_journal.json");
    this.syncJournal = new SyncJournal(journalPath);
    this.syncManager = new SyncManager(
      {
        mongoUri: options?.mongoUri || process.env.MONGODB_URI,
        dbFile: targetFile,
        getLocalData: () => this.data,
        setLocalData: (newData) => {
          this.data = newData;
        },
        saveLocalFile: () => this.saveFile(),
        onModeChange: (newMode) => {
          console.log(`[DatabaseStore] Active storage mode transitioned to: ${newMode.toUpperCase()}`);
        }
      },
      this.syncJournal
    );
  }
  getSyncManager() {
    return this.syncManager;
  }
  getJournal() {
    return this.syncJournal;
  }
  getDatabaseInfo() {
    const mode = this.syncManager.getMode();
    const db2 = this.syncManager.getDb();
    const mongoUri = process.env.MONGODB_URI;
    if (mode === "mongodb" && db2) {
      return {
        type: "mongodb",
        status: "connected",
        databaseName: db2.databaseName,
        uri: sanitizeUri(mongoUri),
        compassConnectionString: sanitizeUri(mongoUri) || "mongodb://localhost:27017"
      };
    }
    return {
      type: "file",
      status: "fallback",
      databaseName: "db.json",
      compassConnectionString: sanitizeUri(mongoUri) || "mongodb://localhost:27017/pathpilot"
    };
  }
  async getSyncStatus() {
    await this.init();
    return this.syncManager.getStatus();
  }
  async triggerSync() {
    await this.init();
    return this.syncManager.synchronize();
  }
  async init() {
    if (this.isInitialized) return;
    const targetFile = this.customDbFile || DB_FILE;
    const dir = path3.dirname(targetFile);
    if (!fs2.existsSync(dir)) {
      fs2.mkdirSync(dir, { recursive: true });
    }
    if (fs2.existsSync(targetFile)) {
      try {
        const raw = fs2.readFileSync(targetFile, "utf-8");
        const parsed = JSON.parse(raw);
        this.data = {
          users: Array.isArray(parsed.users) ? parsed.users : [],
          profiles: Array.isArray(parsed.profiles) ? parsed.profiles : [],
          careers: Array.isArray(parsed.careers) ? parsed.careers : [],
          skills: Array.isArray(parsed.skills) ? parsed.skills : [],
          resources: Array.isArray(parsed.resources) ? parsed.resources : [],
          assessmentQuestions: Array.isArray(parsed.assessmentQuestions) ? parsed.assessmentQuestions : [],
          assessmentSubmissions: Array.isArray(parsed.assessmentSubmissions) ? parsed.assessmentSubmissions : [],
          roadmaps: Array.isArray(parsed.roadmaps) ? parsed.roadmaps : [],
          savedItems: Array.isArray(parsed.savedItems) ? parsed.savedItems : [],
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
          activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : []
        };
        this.data.careers.forEach((c) => {
          if (c.salaryRange && !c.averageSalary) c.averageSalary = c.salaryRange;
          if (c.averageSalary && !c.salaryRange) c.salaryRange = c.averageSalary;
          if (c.jobGrowth && !c.jobOutlook) c.jobOutlook = c.jobGrowth;
          if (c.jobOutlook && !c.jobGrowth) c.jobGrowth = c.jobOutlook;
        });
        this.data.resources.forEach((r) => {
          if (!r.duration && r.estimatedHours) r.duration = `${r.estimatedHours} hours`;
          if (!r.estimatedHours && r.duration) {
            const parsedHours = parseInt(r.duration, 10);
            if (!isNaN(parsedHours)) r.estimatedHours = parsedHours;
          }
        });
        console.log(`[Database] Loaded local database safely from disk (${targetFile}).`);
      } catch (err) {
        console.error("[Database] Failed to read db.json, generating seed fallback...", err);
        await this.seedFile();
      }
    } else {
      await this.seedFile();
    }
    try {
      const adminEmail = "admin@gmail.com";
      let admin = this.data.users.find((u) => u.email.toLowerCase() === adminEmail);
      const adminPassHash = await bcrypt.hash("Admin2026", 10);
      if (!admin) {
        const legacyAdmin = this.data.users.find((u) => u.role === "admin" || u.id === "user-admin-demo");
        if (legacyAdmin) {
          legacyAdmin.id = "user-admin-main";
          legacyAdmin.email = "Admin@gmail.com";
          legacyAdmin.name = "Administrator";
          legacyAdmin.role = "admin";
          legacyAdmin.passwordHash = adminPassHash;
        } else {
          this.data.users.push({
            id: "user-admin-main",
            email: "Admin@gmail.com",
            name: "Administrator",
            role: "admin",
            avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
            createdAt: (/* @__PURE__ */ new Date()).toISOString(),
            passwordHash: adminPassHash
          });
        }
        await this.saveFile();
      }
    } catch (adminInitErr) {
      console.error("[Database] Error guaranteeing admin user:", adminInitErr);
    }
    await this.syncManager.initConnection();
    this.isInitialized = true;
  }
  async saveFile() {
    const targetFile = this.customDbFile || DB_FILE;
    try {
      await writeAtomicJson(targetFile, this.data, true);
    } catch (err) {
      console.error("[Database] Failed to atomically persist file database:", err);
    }
  }
  /**
   * Resilient execution wrapper:
   * 1. Attempts operation on MongoDB if connected.
   * 2. If MongoDB disconnects or fails with a connection error, logs cleanly,
   *    switches instantly to JSON fallback, and records write in sync journal.
   * 3. Non-connection errors (e.g. duplicate keys, application validation) are re-thrown.
   * 4. When in file mode, persists to db.json atomically and journals writes.
   */
  async executeWithFallback(mongoOp, fileOp, options) {
    await this.init();
    const mode = this.syncManager.getMode();
    const db2 = this.syncManager.getDb();
    if (mode === "mongodb" && db2) {
      try {
        const result2 = await mongoOp(db2);
        if (options?.isWrite) {
          try {
            await fileOp();
          } catch (fileErr) {
            console.warn("[Database] Failed to mirror write to local cache:", fileErr);
          }
        }
        return result2;
      } catch (err) {
        if (isMongoConnectionError(err)) {
          console.warn(
            `[Database] Connection error during ${options?.collection || "operation"}: ${sanitizeError(err)}. Falling back to local store.`
          );
          this.syncManager.handleDisconnect(sanitizeError(err));
        } else {
          throw err;
        }
      }
    }
    const result = await fileOp();
    if (options?.isWrite && options.collection && options.docId && options.operation) {
      try {
        const data = options.getData ? options.getData() : void 0;
        await this.syncJournal.record({
          collection: options.collection,
          docId: options.docId,
          operation: options.operation,
          data
        });
      } catch (journalErr) {
        console.error("[Database] Failed to record fallback write in sync journal:", journalErr);
      }
    }
    return result;
  }
  // --- SEEDERS ---
  async seedFile() {
    const studentPasswordHash = await bcrypt.hash("student123", 10);
    const adminPasswordHash = await bcrypt.hash("Admin2026", 10);
    const studentUser = {
      id: "user-student-demo",
      email: "student@pathpilot.dev",
      name: "Ayush Sharma",
      role: "student",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      passwordHash: studentPasswordHash
    };
    const adminUser = {
      id: "user-admin-main",
      email: "Admin@gmail.com",
      name: "Administrator",
      role: "admin",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      passwordHash: adminPasswordHash
    };
    const studentProfile = {
      userId: studentUser.id,
      bio: "B.Tech Computer Science student eager to launch an impactful career in data analytics and business intelligence.",
      location: "New Delhi, India",
      education: {
        level: "Undergraduate",
        degree: "B.Tech",
        branch: "Computer Science & Engineering",
        college: "Delhi Technological University",
        graduationYear: 2026,
        academicInterests: ["Database Systems", "Statistics", "Software Engineering"]
      },
      skills: [
        { name: "Python", level: "Intermediate" },
        { name: "SQL", level: "Intermediate" },
        { name: "Excel", level: "Intermediate" }
      ],
      interests: ["Data", "Technology", "Business", "Problem Solving"],
      careerPreferences: {
        preferredDomains: ["Technology", "Analytics", "Business Intelligence"],
        workStyle: "Hybrid",
        industryPreferences: ["Fintech", "Edtech", "E-commerce"],
        careerGoals: "Secure an analytical role transforming raw data into real-world business decisions.",
        learningPreference: "Hands-on Projects"
      },
      targetCareerId: "data-analyst",
      completedOnboarding: true,
      profileStrength: 85
    };
    const dataAnalystCareer = INITIAL_CAREERS.find((c) => c.id === "data-analyst");
    const sampleRoadmap = {
      id: "roadmap-student-demo",
      userId: studentUser.id,
      careerId: dataAnalystCareer.id,
      careerTitle: dataAnalystCareer.title,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      progressPercent: 40,
      items: [
        {
          id: "item-1",
          phase: 1,
          phaseTitle: "Foundations of Data",
          title: "Master Spreadsheet Analytics & Excel Functions",
          description: "Advanced lookup formulas, conditional aggregation, pivot tables, and statistical summaries.",
          skill: "Excel",
          difficulty: "Beginner",
          estimatedHours: 15,
          status: "completed",
          completedAt: (/* @__PURE__ */ new Date()).toISOString(),
          notes: "Completed practice modules with sales datasets.",
          resourceId: "res-excel-1"
        },
        {
          id: "item-2",
          phase: 1,
          phaseTitle: "Foundations of Data",
          title: "Introductory Statistics & Probability",
          description: "Distributions, variance, p-values, hypothesis tests, and standard deviation.",
          skill: "Statistics",
          difficulty: "Beginner",
          estimatedHours: 20,
          status: "in-progress",
          notes: "Currently working on Chapter 3: Normal distributions.",
          resourceId: "res-stats-1"
        },
        {
          id: "item-3",
          phase: 2,
          phaseTitle: "Relational Databases & SQL",
          title: "Relational Database Queries & Joins",
          description: "Complex SQL queries, INNER/LEFT/FULL joins, GROUP BY aggregations, and window functions.",
          skill: "SQL",
          difficulty: "Intermediate",
          estimatedHours: 20,
          status: "completed",
          completedAt: (/* @__PURE__ */ new Date()).toISOString(),
          notes: "Reviewed window functions and CTEs.",
          resourceId: "res-sql-1"
        },
        {
          id: "item-4",
          phase: 3,
          phaseTitle: "Business Intelligence & Dashboards",
          title: "Power BI Dashboard Architecture",
          description: "Build interactive dashboards with KPI cards, slicers, and DAX calculations.",
          skill: "Power BI",
          difficulty: "Beginner",
          estimatedHours: 18,
          status: "pending",
          resourceId: "res-pbi-1"
        },
        {
          id: "item-5",
          phase: 4,
          phaseTitle: "Python for Analysis",
          title: "Exploratory Data Analysis with Pandas",
          description: "Clean dirty CSVs, handle missing values, and generate summary statistics.",
          skill: "Pandas & NumPy",
          difficulty: "Intermediate",
          estimatedHours: 25,
          status: "pending",
          resourceId: "res-py-1"
        }
      ]
    };
    const initialNotifications = [
      {
        id: "notif-1",
        userId: studentUser.id,
        title: "Career Recommendation Ready",
        message: "Based on your profile, Data Analyst and Business Analyst are top matches.",
        timestamp: new Date(Date.now() - 36e5 * 2).toISOString(),
        read: false,
        link: "/matches",
        type: "assessment"
      },
      {
        id: "notif-2",
        userId: studentUser.id,
        title: "Roadmap Milestone",
        message: "You completed 'Foundations of Data' with flying colors!",
        timestamp: new Date(Date.now() - 36e5 * 24).toISOString(),
        read: true,
        link: "/roadmap",
        type: "roadmap"
      }
    ];
    const initialActivity = [
      {
        id: "act-1",
        userId: studentUser.id,
        action: "Completed Module",
        details: "Finished 'Relational Database Queries & Joins'",
        timestamp: new Date(Date.now() - 36e5 * 5).toISOString()
      },
      {
        id: "act-2",
        userId: studentUser.id,
        action: "Saved Career",
        details: "Added Data Analyst to target goals",
        timestamp: new Date(Date.now() - 36e5 * 12).toISOString()
      }
    ];
    this.data = {
      users: [studentUser, adminUser],
      profiles: [studentProfile],
      careers: INITIAL_CAREERS,
      skills: INITIAL_SKILLS,
      resources: INITIAL_RESOURCES,
      assessmentQuestions: INITIAL_ASSESSMENT_QUESTIONS,
      assessmentSubmissions: [],
      roadmaps: [sampleRoadmap],
      savedItems: [
        {
          id: "save-1",
          userId: studentUser.id,
          type: "career",
          targetId: "data-analyst",
          savedAt: (/* @__PURE__ */ new Date()).toISOString()
        }
      ],
      notifications: initialNotifications,
      activityLogs: initialActivity
    };
    await this.saveFile();
    console.log("[Database] Seed data successfully generated.");
  }
  // --- USERS & AUTH ---
  async findUserByEmail(email) {
    return this.executeWithFallback(
      async (db2) => {
        const doc = await db2.collection("users").findOne({
          email: { $regex: new RegExp(`^${escapeRegex(email.trim())}$`, "i") }
        });
        return doc ? sanitizeMongoDoc(doc) : void 0;
      },
      () => {
        return this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      }
    );
  }
  async findUserById(id) {
    return this.executeWithFallback(
      async (db2) => {
        const doc = await db2.collection("users").findOne({ id });
        if (!doc) return void 0;
        const safe = sanitizeMongoDoc(doc);
        delete safe.passwordHash;
        return safe;
      },
      () => {
        const user = this.data.users.find((u) => u.id === id);
        if (!user) return void 0;
        const { ...safeUser } = user;
        delete safeUser.passwordHash;
        return safeUser;
      }
    );
  }
  async createUser(userData) {
    await this.init();
    const existing = await this.findUserByEmail(userData.email);
    if (existing) {
      throw new Error("This email is already registered. Try logging in instead.");
    }
    const passwordHash = await bcrypt.hash(userData.password, 10);
    const id = `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newUser = {
      id,
      email: userData.email.toLowerCase().trim(),
      name: userData.name.trim(),
      role: userData.role || "student",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      passwordHash
    };
    const defaultProfile = {
      userId: id,
      bio: "",
      location: "",
      education: {
        level: "Undergraduate",
        degree: "",
        branch: "",
        college: "",
        graduationYear: (/* @__PURE__ */ new Date()).getFullYear() + 2,
        academicInterests: []
      },
      skills: [],
      interests: [],
      careerPreferences: {
        preferredDomains: [],
        workStyle: "Hybrid",
        industryPreferences: [],
        careerGoals: "",
        learningPreference: "Hands-on Projects"
      },
      completedOnboarding: false,
      profileStrength: 20
    };
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("users").insertOne(newUser);
        if (newUser.role === "student") {
          await db2.collection("profiles").insertOne(defaultProfile);
        }
        const { passwordHash: _, ...safeUser } = newUser;
        return safeUser;
      },
      async () => {
        this.data.users.push(newUser);
        if (newUser.role === "student") {
          this.data.profiles.push(defaultProfile);
        }
        await this.saveFile();
        const { passwordHash: _, ...safeUser } = newUser;
        return safeUser;
      },
      {
        isWrite: true,
        collection: "users",
        docId: id,
        operation: "insert",
        getData: () => newUser
      }
    );
  }
  async verifyPassword(user, plain) {
    if (!user.passwordHash) return false;
    return bcrypt.compare(plain, user.passwordHash);
  }
  async updateUserPassword(userId, newPlain) {
    const passwordHash = await bcrypt.hash(newPlain, 10);
    return this.executeWithFallback(
      async (db2) => {
        const result = await db2.collection("users").updateOne(
          { id: userId },
          { $set: { passwordHash, updatedAt: (/* @__PURE__ */ new Date()).toISOString() } }
        );
        if (result.matchedCount === 0) throw new Error("User not found.");
      },
      async () => {
        const user = this.data.users.find((u) => u.id === userId);
        if (!user) throw new Error("User not found.");
        user.passwordHash = passwordHash;
        user.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
        await this.saveFile();
      },
      {
        isWrite: true,
        collection: "users",
        docId: userId,
        operation: "update",
        getData: () => this.data.users.find((u) => u.id === userId)
      }
    );
  }
  async deleteUser(userId) {
    return this.executeWithFallback(
      async (db2) => {
        await Promise.all([
          db2.collection("users").deleteOne({ id: userId }),
          db2.collection("profiles").deleteOne({ userId }),
          db2.collection("roadmaps").deleteMany({ userId }),
          db2.collection("savedItems").deleteMany({ userId }),
          db2.collection("notifications").deleteMany({ userId }),
          db2.collection("assessmentSubmissions").deleteMany({ userId }),
          db2.collection("activityLogs").deleteMany({ userId })
        ]);
      },
      async () => {
        this.data.users = this.data.users.filter((u) => u.id !== userId);
        this.data.profiles = this.data.profiles.filter((p) => p.userId !== userId);
        this.data.roadmaps = this.data.roadmaps.filter((r) => r.userId !== userId);
        this.data.savedItems = this.data.savedItems.filter((s) => s.userId !== userId);
        this.data.notifications = this.data.notifications.filter((n) => n.userId !== userId);
        this.data.assessmentSubmissions = this.data.assessmentSubmissions.filter((a) => a.userId !== userId);
        this.data.activityLogs = this.data.activityLogs.filter((a) => a.userId !== userId);
        await this.saveFile();
      },
      {
        isWrite: true,
        collection: "users",
        docId: userId,
        operation: "delete"
      }
    );
  }
  // --- PROFILES ---
  async getProfile(userId) {
    return this.executeWithFallback(
      async (db2) => {
        const doc = await db2.collection("profiles").findOne({ userId });
        return doc ? sanitizeMongoDoc(doc) : void 0;
      },
      () => {
        return this.data.profiles.find((p) => p.userId === userId);
      }
    );
  }
  async updateProfile(userId, partial) {
    let currentProfile = await this.getProfile(userId);
    if (!currentProfile) {
      currentProfile = {
        userId,
        bio: "",
        location: "",
        education: {
          level: "Undergraduate",
          degree: "",
          branch: "",
          college: "",
          graduationYear: 2026,
          academicInterests: []
        },
        skills: [],
        interests: [],
        careerPreferences: {
          preferredDomains: [],
          workStyle: "Hybrid",
          industryPreferences: [],
          careerGoals: "",
          learningPreference: "Hands-on Projects"
        },
        completedOnboarding: false,
        profileStrength: 20
      };
    }
    const updatedProfile = {
      ...currentProfile,
      ...partial,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    updatedProfile.profileStrength = this.calculateProfileStrength(updatedProfile);
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("profiles").updateOne(
          { userId },
          { $set: updatedProfile },
          { upsert: true }
        );
        return updatedProfile;
      },
      async () => {
        const idx = this.data.profiles.findIndex((p) => p.userId === userId);
        if (idx !== -1) {
          this.data.profiles[idx] = updatedProfile;
        } else {
          this.data.profiles.push(updatedProfile);
        }
        await this.saveFile();
        return updatedProfile;
      },
      {
        isWrite: true,
        collection: "profiles",
        docId: userId,
        operation: "update",
        getData: () => updatedProfile
      }
    );
  }
  calculateProfileStrength(profile) {
    let score = 20;
    if (profile.education?.degree && profile.education?.college) score += 20;
    if (profile.skills && profile.skills.length >= 3) score += 25;
    else if (profile.skills && profile.skills.length >= 1) score += 15;
    if (profile.interests && profile.interests.length >= 2) score += 15;
    if (profile.careerPreferences?.preferredDomains?.length) score += 10;
    if (profile.bio && profile.location) score += 10;
    return Math.min(100, score);
  }
  // --- CAREERS ---
  async getCareers() {
    return this.executeWithFallback(
      async (db2) => {
        const docs = await db2.collection("careers").find({}).toArray();
        return docs.map((d) => sanitizeMongoDoc(d));
      },
      () => this.data.careers
    );
  }
  async getCareerById(id) {
    return this.executeWithFallback(
      async (db2) => {
        const doc = await db2.collection("careers").findOne({ id });
        return doc ? sanitizeMongoDoc(doc) : void 0;
      },
      () => this.data.careers.find((c) => c.id === id)
    );
  }
  async saveCareer(careerData) {
    const newId = careerData.id || careerData.title?.toLowerCase().replace(/[^a-z0-9]+/g, "-") || `career-${Date.now()}`;
    const newCareer = {
      id: newId,
      title: careerData.title || "Untitled Career",
      category: careerData.category || "Technology",
      description: careerData.description || "",
      overview: careerData.overview || "",
      salaryRange: careerData.salaryRange || careerData.averageSalary || "$60,000 - $100,000",
      jobGrowth: careerData.jobGrowth || careerData.jobOutlook || "+15%",
      averageSalary: careerData.averageSalary || careerData.salaryRange || "$60,000 - $100,000",
      jobOutlook: careerData.jobOutlook || careerData.jobGrowth || "+15%",
      difficulty: careerData.difficulty || "Moderate",
      estimatedEffort: careerData.estimatedEffort || "3 - 6 months",
      requiredSkills: careerData.requiredSkills || [],
      preferredSkills: careerData.preferredSkills || [],
      educationFit: careerData.educationFit || [],
      alignedInterests: careerData.alignedInterests || [],
      workStyles: careerData.workStyles || [],
      typicalLearningPhases: careerData.typicalLearningPhases || [],
      relatedCareerIds: careerData.relatedCareerIds || [],
      recommendedResourceIds: careerData.recommendedResourceIds || []
    };
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("careers").updateOne({ id: newId }, { $set: newCareer }, { upsert: true });
        return newCareer;
      },
      async () => {
        const idx = this.data.careers.findIndex((c) => c.id === newId);
        if (idx !== -1) {
          this.data.careers[idx] = newCareer;
        } else {
          this.data.careers.push(newCareer);
        }
        await this.saveFile();
        return newCareer;
      },
      {
        isWrite: true,
        collection: "careers",
        docId: newId,
        operation: "update",
        getData: () => newCareer
      }
    );
  }
  async deleteCareer(id) {
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("careers").deleteOne({ id });
      },
      async () => {
        this.data.careers = this.data.careers.filter((c) => c.id !== id);
        await this.saveFile();
      },
      {
        isWrite: true,
        collection: "careers",
        docId: id,
        operation: "delete"
      }
    );
  }
  // --- SKILLS ---
  async getSkills() {
    return this.executeWithFallback(
      async (db2) => {
        const docs = await db2.collection("skills").find({}).toArray();
        return docs.map((d) => sanitizeMongoDoc(d));
      },
      () => this.data.skills
    );
  }
  async addSkill(skill) {
    const cleanSkill = { name: skill.name.trim(), category: skill.category.trim() };
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("skills").updateOne({ name: cleanSkill.name }, { $set: cleanSkill }, { upsert: true });
      },
      async () => {
        const idx = this.data.skills.findIndex((s) => s.name.toLowerCase() === cleanSkill.name.toLowerCase());
        if (idx !== -1) {
          this.data.skills[idx] = cleanSkill;
        } else {
          this.data.skills.push(cleanSkill);
        }
        await this.saveFile();
      },
      {
        isWrite: true,
        collection: "skills",
        docId: cleanSkill.name,
        operation: "update",
        getData: () => cleanSkill
      }
    );
  }
  async deleteSkill(name) {
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("skills").deleteOne({ name });
      },
      async () => {
        this.data.skills = this.data.skills.filter((s) => s.name.toLowerCase() !== name.toLowerCase());
        await this.saveFile();
      },
      {
        isWrite: true,
        collection: "skills",
        docId: name,
        operation: "delete"
      }
    );
  }
  // --- RESOURCES ---
  async getResources() {
    return this.executeWithFallback(
      async (db2) => {
        const docs = await db2.collection("resources").find({}).toArray();
        return docs.map((d) => sanitizeMongoDoc(d));
      },
      () => this.data.resources
    );
  }
  async getResourceById(id) {
    return this.executeWithFallback(
      async (db2) => {
        const doc = await db2.collection("resources").findOne({ id });
        return doc ? sanitizeMongoDoc(doc) : void 0;
      },
      () => this.data.resources.find((r) => r.id === id)
    );
  }
  async saveResource(resourceData) {
    const newId = resourceData.id || `res-${Date.now()}`;
    const newResource = {
      id: newId,
      title: resourceData.title || "Untitled Resource",
      skill: resourceData.skill || "General",
      provider: resourceData.provider || "PathPilot Library",
      level: resourceData.level || "Beginner",
      type: resourceData.type || "Course",
      isFree: resourceData.isFree ?? true,
      url: resourceData.url || "https://pathpilot.dev",
      duration: resourceData.duration || "5 hours",
      rating: resourceData.rating || 4.7,
      description: resourceData.description || "",
      skillsCovered: resourceData.skillsCovered || [],
      estimatedHours: resourceData.estimatedHours || 5
    };
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("resources").updateOne({ id: newId }, { $set: newResource }, { upsert: true });
        return newResource;
      },
      async () => {
        const idx = this.data.resources.findIndex((r) => r.id === newId);
        if (idx !== -1) {
          this.data.resources[idx] = newResource;
        } else {
          this.data.resources.push(newResource);
        }
        await this.saveFile();
        return newResource;
      },
      {
        isWrite: true,
        collection: "resources",
        docId: newId,
        operation: "update",
        getData: () => newResource
      }
    );
  }
  async deleteResource(id) {
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("resources").deleteOne({ id });
      },
      async () => {
        this.data.resources = this.data.resources.filter((r) => r.id !== id);
        await this.saveFile();
      },
      {
        isWrite: true,
        collection: "resources",
        docId: id,
        operation: "delete"
      }
    );
  }
  // --- ASSESSMENTS ---
  async getAssessmentQuestions() {
    return this.executeWithFallback(
      async (db2) => {
        const docs = await db2.collection("assessmentQuestions").find({}).toArray();
        return docs.map((d) => sanitizeMongoDoc(d));
      },
      () => this.data.assessmentQuestions
    );
  }
  async saveAssessmentQuestion(questionData) {
    const newId = questionData.id || `q-${Date.now()}`;
    const newQuestion = {
      id: newId,
      order: questionData.order || Date.now(),
      category: questionData.category || "Interests",
      title: questionData.title || questionData.question || "Untitled Question",
      prompt: questionData.prompt || "",
      helperText: questionData.helperText || "",
      type: questionData.type || "single",
      options: questionData.options || []
    };
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("assessmentQuestions").updateOne({ id: newId }, { $set: newQuestion }, { upsert: true });
        return newQuestion;
      },
      async () => {
        const idx = this.data.assessmentQuestions.findIndex((q) => q.id === newId);
        if (idx !== -1) {
          this.data.assessmentQuestions[idx] = newQuestion;
        } else {
          this.data.assessmentQuestions.push(newQuestion);
        }
        await this.saveFile();
        return newQuestion;
      },
      {
        isWrite: true,
        collection: "assessmentQuestions",
        docId: newId,
        operation: "update",
        getData: () => newQuestion
      }
    );
  }
  async deleteAssessmentQuestion(id) {
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("assessmentQuestions").deleteOne({ id });
      },
      async () => {
        this.data.assessmentQuestions = this.data.assessmentQuestions.filter((q) => q.id !== id);
        await this.saveFile();
      },
      {
        isWrite: true,
        collection: "assessmentQuestions",
        docId: id,
        operation: "delete"
      }
    );
  }
  async submitAssessment(submission) {
    const cleanSub = {
      userId: submission.userId,
      completedAt: submission.completedAt || (/* @__PURE__ */ new Date()).toISOString(),
      answers: submission.answers || []
    };
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("assessmentSubmissions").updateOne({ userId: cleanSub.userId }, { $set: cleanSub }, { upsert: true });
      },
      async () => {
        const idx = this.data.assessmentSubmissions.findIndex((s) => s.userId === cleanSub.userId);
        if (idx !== -1) {
          this.data.assessmentSubmissions[idx] = cleanSub;
        } else {
          this.data.assessmentSubmissions.push(cleanSub);
        }
        await this.saveFile();
      },
      {
        isWrite: true,
        collection: "assessmentSubmissions",
        docId: cleanSub.userId,
        operation: "update",
        getData: () => cleanSub
      }
    );
  }
  async getAssessmentSubmission(userId) {
    return this.executeWithFallback(
      async (db2) => {
        const doc = await db2.collection("assessmentSubmissions").findOne({ userId });
        return doc ? sanitizeMongoDoc(doc) : void 0;
      },
      () => this.data.assessmentSubmissions.find((s) => s.userId === userId)
    );
  }
  // --- ROADMAPS ---
  async getRoadmap(userId) {
    return this.executeWithFallback(
      async (db2) => {
        const doc = await db2.collection("roadmaps").findOne({ userId });
        return doc ? sanitizeMongoDoc(doc) : void 0;
      },
      () => this.data.roadmaps.find((r) => r.userId === userId)
    );
  }
  async saveRoadmap(roadmap) {
    const cleanRoadmap = {
      ...roadmap,
      id: roadmap.id || `roadmap-${roadmap.userId}`,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("roadmaps").updateOne({ userId: cleanRoadmap.userId }, { $set: cleanRoadmap }, { upsert: true });
        return cleanRoadmap;
      },
      async () => {
        const idx = this.data.roadmaps.findIndex((r) => r.userId === cleanRoadmap.userId);
        if (idx !== -1) {
          this.data.roadmaps[idx] = cleanRoadmap;
        } else {
          this.data.roadmaps.push(cleanRoadmap);
        }
        await this.saveFile();
        return cleanRoadmap;
      },
      {
        isWrite: true,
        collection: "roadmaps",
        docId: cleanRoadmap.id,
        operation: "update",
        getData: () => cleanRoadmap
      }
    );
  }
  // --- SAVED ITEMS ---
  async getSavedItems(userId) {
    return this.executeWithFallback(
      async (db2) => {
        const docs = await db2.collection("savedItems").find({ userId }).toArray();
        return docs.map((d) => sanitizeMongoDoc(d));
      },
      () => this.data.savedItems.filter((s) => s.userId === userId)
    );
  }
  async toggleSavedItem(userId, type, targetId) {
    const existing = await this.executeWithFallback(
      async (db2) => {
        const doc = await db2.collection("savedItems").findOne({ userId, type, targetId });
        return doc ? sanitizeMongoDoc(doc) : void 0;
      },
      () => this.data.savedItems.find((s) => s.userId === userId && s.type === type && s.targetId === targetId)
    );
    if (existing) {
      await this.executeWithFallback(
        async (db2) => {
          await db2.collection("savedItems").deleteOne({ id: existing.id });
        },
        async () => {
          this.data.savedItems = this.data.savedItems.filter((s) => s.id !== existing.id);
          await this.saveFile();
        },
        {
          isWrite: true,
          collection: "savedItems",
          docId: existing.id,
          operation: "delete"
        }
      );
      return { saved: false };
    } else {
      const newItem = {
        id: `save-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        userId,
        type,
        targetId,
        savedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      await this.executeWithFallback(
        async (db2) => {
          await db2.collection("savedItems").insertOne(newItem);
        },
        async () => {
          this.data.savedItems.push(newItem);
          await this.saveFile();
        },
        {
          isWrite: true,
          collection: "savedItems",
          docId: newItem.id,
          operation: "insert",
          getData: () => newItem
        }
      );
      return { saved: true };
    }
  }
  // --- NOTIFICATIONS ---
  async getNotifications(userId) {
    return this.executeWithFallback(
      async (db2) => {
        const docs = await db2.collection("notifications").find({ userId }).sort({ timestamp: -1 }).toArray();
        return docs.map((d) => sanitizeMongoDoc(d));
      },
      () => {
        return this.data.notifications.filter((n) => n.userId === userId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      }
    );
  }
  async markNotificationRead(id, userId) {
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("notifications").updateOne({ id, userId }, { $set: { read: true } });
      },
      async () => {
        const notif = this.data.notifications.find((n) => n.id === id && n.userId === userId);
        if (notif) {
          notif.read = true;
          await this.saveFile();
        }
      },
      {
        isWrite: true,
        collection: "notifications",
        docId: id,
        operation: "update",
        getData: () => this.data.notifications.find((n) => n.id === id)
      }
    );
  }
  async markAllNotificationsRead(userId) {
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("notifications").updateMany({ userId }, { $set: { read: true } });
      },
      async () => {
        this.data.notifications.forEach((n) => {
          if (n.userId === userId) n.read = true;
        });
        await this.saveFile();
      },
      {
        isWrite: true,
        collection: "notifications",
        docId: `bulk-${userId}`,
        operation: "update",
        getData: () => this.data.notifications.filter((n) => n.userId === userId)
      }
    );
  }
  async addNotification(notif) {
    const id = `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newNotif = {
      ...notif,
      id,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      read: false
    };
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("notifications").insertOne(newNotif);
        return newNotif;
      },
      async () => {
        this.data.notifications.unshift(newNotif);
        await this.saveFile();
        return newNotif;
      },
      {
        isWrite: true,
        collection: "notifications",
        docId: id,
        operation: "insert",
        getData: () => newNotif
      }
    );
  }
  // --- ACTIVITY LOGS ---
  async logActivity(userId, action, details) {
    const id = `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newLog = {
      id,
      userId,
      action,
      details,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    };
    return this.executeWithFallback(
      async (db2) => {
        await db2.collection("activityLogs").insertOne(newLog);
      },
      async () => {
        this.data.activityLogs.unshift(newLog);
        await this.saveFile();
      },
      {
        isWrite: true,
        collection: "activityLogs",
        docId: id,
        operation: "insert",
        getData: () => newLog
      }
    );
  }
  async getActivityLogs(userId) {
    return this.executeWithFallback(
      async (db2) => {
        const docs = await db2.collection("activityLogs").find({ userId }).sort({ timestamp: -1 }).limit(20).toArray();
        return docs.map((d) => sanitizeMongoDoc(d));
      },
      () => {
        return this.data.activityLogs.filter((a) => a.userId === userId).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 20);
      }
    );
  }
  // --- ADMIN STATS ---
  async getAdminStats() {
    return this.executeWithFallback(
      async (db2) => {
        const [
          totalStudents,
          completedAssessments,
          activeRoadmaps,
          totalCareers,
          totalResources,
          totalSkills,
          careers,
          profiles
        ] = await Promise.all([
          db2.collection("users").countDocuments({ role: "student" }),
          db2.collection("assessmentSubmissions").countDocuments(),
          db2.collection("roadmaps").countDocuments(),
          db2.collection("careers").countDocuments(),
          db2.collection("resources").countDocuments(),
          db2.collection("skills").countDocuments(),
          db2.collection("careers").find({}).toArray(),
          db2.collection("profiles").find({}).toArray()
        ]);
        const popularCareerMap = {};
        profiles.forEach((p) => {
          if (p.targetCareerId) {
            popularCareerMap[p.targetCareerId] = (popularCareerMap[p.targetCareerId] || 0) + 1;
          }
        });
        const popularCareers = Object.entries(popularCareerMap).map(([careerId, count]) => {
          const career = careers.find((c) => c.id === careerId);
          const title = career?.title || careerId;
          return {
            title,
            careerTitle: title,
            count
          };
        }).sort((a, b) => b.count - a.count).slice(0, 5);
        const categoryMap = {};
        careers.forEach((c) => {
          categoryMap[c.category] = (categoryMap[c.category] || 0) + 1;
        });
        const categoryDistribution = Object.entries(categoryMap).map(([category, count]) => ({
          category,
          count
        }));
        return {
          totalStudents,
          completedAssessments,
          activeRoadmaps,
          totalCareers,
          totalResources,
          totalSkills,
          popularCareers,
          categoryDistribution
        };
      },
      () => {
        const students = this.data.users.filter((u) => u.role === "student");
        const popularCareerMap = {};
        this.data.profiles.forEach((p) => {
          if (p.targetCareerId) {
            popularCareerMap[p.targetCareerId] = (popularCareerMap[p.targetCareerId] || 0) + 1;
          }
        });
        const popularCareers = Object.entries(popularCareerMap).map(([careerId, count]) => {
          const career = this.data.careers.find((c) => c.id === careerId);
          const title = career?.title || careerId;
          return {
            title,
            careerTitle: title,
            count
          };
        }).sort((a, b) => b.count - a.count).slice(0, 5);
        const categoryMap = {};
        this.data.careers.forEach((c) => {
          categoryMap[c.category] = (categoryMap[c.category] || 0) + 1;
        });
        const categoryDistribution = Object.entries(categoryMap).map(([category, count]) => ({
          category,
          count
        }));
        return {
          totalStudents: students.length,
          completedAssessments: this.data.assessmentSubmissions.length,
          activeRoadmaps: this.data.roadmaps.length,
          totalCareers: this.data.careers.length,
          totalResources: this.data.resources.length,
          totalSkills: this.data.skills.length,
          popularCareers,
          categoryDistribution
        };
      }
    );
  }
  async getAllStudents() {
    return this.executeWithFallback(
      async (db2) => {
        const studentDocs = await db2.collection("users").find({ role: "student" }).toArray();
        const profiles = await db2.collection("profiles").find({}).toArray();
        const roadmaps = await db2.collection("roadmaps").find({}).toArray();
        return studentDocs.map((studentDoc) => {
          const safeUser = sanitizeMongoDoc(studentDoc);
          delete safeUser.passwordHash;
          const profile = profiles.find((p) => p.userId === safeUser.id);
          const roadmap = roadmaps.find((r) => r.userId === safeUser.id);
          return {
            user: safeUser,
            profile: profile ? sanitizeMongoDoc(profile) : void 0,
            roadmap: roadmap ? sanitizeMongoDoc(roadmap) : void 0
          };
        });
      },
      () => {
        const students = this.data.users.filter((u) => u.role === "student");
        return students.map((student) => {
          const { ...safeUser } = student;
          delete safeUser.passwordHash;
          return {
            user: safeUser,
            profile: this.data.profiles.find((p) => p.userId === student.id),
            roadmap: this.data.roadmaps.find((r) => r.userId === student.id)
          };
        });
      }
    );
  }
};
var db = new DatabaseStore();

// server/routes/authRoutes.ts
import { Router } from "express";

// server/middleware/auth.ts
import jwt from "jsonwebtoken";
var JWT_SECRET = process.env.JWT_SECRET || "pathpilot-secure-dev-secret-key-2026";
var signToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
};
var requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ error: "Please log in to continue." });
      return;
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await db.findUserById(decoded.id);
    if (!user) {
      res.status(401).json({ error: "Session expired or user not found. Please log in again." });
      return;
    }
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid or expired session. Please log in again." });
  }
};
var optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      const user = await db.findUserById(decoded.id);
      if (user) {
        req.user = user;
      }
    }
  } catch (err) {
  }
  next();
};
var requireAdmin = async (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    res.status(403).json({ error: "Access denied: Admin privileges required." });
    return;
  }
  next();
};

// server/routes/authRoutes.ts
var router = Router();
router.post("/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      res.status(400).json({ error: "Please provide your full name, email address, and a secure password." });
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: "Please enter a valid email address." });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters long." });
      return;
    }
    const newUser = await db.createUser({ email, password, name, role: "student" });
    const token = signToken(newUser);
    const profile = await db.getProfile(newUser.id);
    res.status(201).json({
      message: "Account created successfully!",
      user: newUser,
      profile,
      token
    });
  } catch (err) {
    res.status(400).json({ error: err.message || "Could not complete registration." });
  }
});
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: "Please enter both email and password." });
      return;
    }
    const user = await db.findUserByEmail(email);
    if (!user) {
      res.status(401).json({ error: "No account found with this email. Please check your spelling or sign up." });
      return;
    }
    const isValid = await db.verifyPassword(user, password);
    if (!isValid) {
      res.status(401).json({ error: "Incorrect password. Please try again or use the reset password option." });
      return;
    }
    const safeUser = await db.findUserById(user.id);
    if (!safeUser) {
      res.status(500).json({ error: "Failed to retrieve user profile." });
      return;
    }
    const token = signToken(safeUser);
    const profile = await db.getProfile(safeUser.id);
    res.json({
      message: "Login successful!",
      user: safeUser,
      profile,
      token
    });
  } catch (err) {
    res.status(500).json({ error: "An unexpected error occurred during login. Please try again." });
  }
});
router.post("/demo-login", async (req, res) => {
  try {
    const { role = "student" } = req.body;
    const targetEmail = role === "admin" ? "admin@pathpilot.dev" : "student@pathpilot.dev";
    const user = await db.findUserByEmail(targetEmail);
    if (!user) {
      res.status(404).json({ error: "Demo account not initialized." });
      return;
    }
    const safeUser = await db.findUserById(user.id);
    if (!safeUser) {
      res.status(404).json({ error: "Demo account user profile not found." });
      return;
    }
    const token = signToken(safeUser);
    const profile = await db.getProfile(safeUser.id);
    res.json({
      message: `Signed in as Demo ${role === "admin" ? "Administrator" : "Student"}!`,
      user: safeUser,
      profile,
      token
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to sign in with demo account." });
  }
});
router.get("/me", requireAuth, async (req, res) => {
  try {
    const profile = await db.getProfile(req.user.id);
    res.json({
      user: req.user,
      profile
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve profile data." });
  }
});
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    res.status(400).json({ error: "Please provide an email address." });
    return;
  }
  res.json({
    message: `If an account exists for ${email}, a password reset link has been dispatched to your inbox.`
  });
});
router.post("/reset-password", async (req, res) => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword || newPassword.length < 6) {
    res.status(400).json({ error: "Please provide a valid email and new password (min 6 characters)." });
    return;
  }
  const user = await db.findUserByEmail(email);
  if (user) {
    await db.updateUserPassword(user.id, newPassword);
  }
  res.json({ message: "Password has been updated. You can now log in." });
});
router.put("/settings", requireAuth, async (req, res) => {
  try {
    const { name, currentPassword, newPassword } = req.body;
    const user = await db.findUserByEmail(req.user.email);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }
    if (newPassword) {
      if (!currentPassword) {
        res.status(400).json({ error: "Please enter your current password to change password." });
        return;
      }
      const isValid = await db.verifyPassword(user, currentPassword);
      if (!isValid) {
        res.status(400).json({ error: "Current password does not match." });
        return;
      }
      if (newPassword.length < 6) {
        res.status(400).json({ error: "New password must be at least 6 characters long." });
        return;
      }
      await db.updateUserPassword(user.id, newPassword);
    }
    if (name && name.trim()) {
      user.name = name.trim();
    }
    const safeUser = await db.findUserById(user.id);
    res.json({ message: "Settings updated successfully.", user: safeUser });
  } catch (err) {
    res.status(500).json({ error: "Failed to update settings." });
  }
});
router.delete("/account", requireAuth, async (req, res) => {
  try {
    await db.deleteUser(req.user.id);
    res.json({ message: "Your account and associated progress have been removed." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete account." });
  }
});
var authRoutes_default = router;

// server/routes/profileRoutes.ts
import { Router as Router2 } from "express";
var router2 = Router2();
router2.get("/", requireAuth, async (req, res) => {
  try {
    const profile = await db.getProfile(req.user.id);
    if (!profile) {
      res.status(404).json({ error: "Profile not found." });
      return;
    }
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve profile." });
  }
});
router2.put("/", requireAuth, async (req, res) => {
  try {
    const updated = await db.updateProfile(req.user.id, req.body);
    await db.logActivity(req.user.id, "Updated Profile", "Saved changes to career and education profile");
    res.json({ message: "Profile updated successfully.", profile: updated });
  } catch (err) {
    res.status(500).json({ error: "Failed to save profile changes." });
  }
});
router2.get("/completeness", optionalAuth, async (req, res) => {
  try {
    if (!req.user) {
      res.json({ profileStrength: 25, missingItems: ["Sign in or complete profile to unlock tailored recommendations"] });
      return;
    }
    const profile = await db.getProfile(req.user.id);
    if (!profile) {
      res.json({ profileStrength: 0, missingItems: ["Complete initial onboarding"] });
      return;
    }
    const missingItems = [];
    if (!profile.education?.degree || !profile.education?.college) {
      missingItems.push("Add your college and degree details");
    }
    if (!profile.skills || profile.skills.length < 3) {
      const needed = 3 - (profile.skills?.length || 0);
      missingItems.push(`Add ${needed} more skill${needed > 1 ? "s" : ""}`);
    }
    if (!profile.interests || profile.interests.length < 2) {
      missingItems.push("Select at least 2 career interest areas");
    }
    if (!profile.careerPreferences?.preferredDomains?.length) {
      missingItems.push("Select your preferred work domain");
    }
    if (!profile.bio) {
      missingItems.push("Write a short bio describing your goals");
    }
    res.json({
      profileStrength: profile.profileStrength,
      missingItems
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to calculate profile completeness." });
  }
});
var profileRoutes_default = router2;

// server/routes/careerRoutes.ts
import { Router as Router3 } from "express";
var router3 = Router3();
router3.get("/", async (req, res) => {
  try {
    const { category, search, difficulty } = req.query;
    let careers = await db.getCareers();
    if (category && category !== "All") {
      careers = careers.filter((c) => c.category.toLowerCase() === category.toLowerCase());
    }
    if (difficulty && difficulty !== "All") {
      careers = careers.filter((c) => c.difficulty.toLowerCase() === difficulty.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      careers = careers.filter(
        (c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.requiredSkills.some((s) => s.name.toLowerCase().includes(q))
      );
    }
    res.json(careers);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch careers." });
  }
});
router3.get("/:id", async (req, res) => {
  try {
    const career = await db.getCareerById(req.params.id);
    if (!career) {
      res.status(404).json({ error: "Career not found." });
      return;
    }
    const allCareers = await db.getCareers();
    const relatedCareers = allCareers.filter((c) => career.relatedCareerIds.includes(c.id) || c.category === career.category && c.id !== career.id).slice(0, 3);
    const allResources = await db.getResources();
    const recommendedResources = allResources.filter(
      (r) => career.recommendedResourceIds.includes(r.id) || career.requiredSkills.some((rs) => rs.name.toLowerCase() === r.skill.toLowerCase())
    ).slice(0, 5);
    res.json({
      career,
      relatedCareers,
      recommendedResources
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch career details." });
  }
});
router3.get("/:id/skill-gap", optionalAuth, async (req, res) => {
  try {
    const career = await db.getCareerById(req.params.id);
    if (!career) {
      res.status(404).json({ error: "Career not found." });
      return;
    }
    const profile = req.user ? await db.getProfile(req.user.id) : null;
    const userSkillsMap = /* @__PURE__ */ new Map();
    (profile?.skills || []).forEach((s) => {
      userSkillsMap.set(s.name.toLowerCase().trim(), s.level);
    });
    const strongSkills = [];
    const developingSkills = [];
    const toLearnSkills = [];
    career.requiredSkills.forEach((reqSkill) => {
      const userLevel = userSkillsMap.get(reqSkill.name.toLowerCase().trim());
      if (userLevel === "Advanced") {
        strongSkills.push({ name: reqSkill.name, studentLevel: userLevel, requiredLevel: reqSkill.minimumLevel });
      } else if (userLevel === "Intermediate") {
        if (reqSkill.minimumLevel === "Advanced") {
          developingSkills.push({ name: reqSkill.name, studentLevel: userLevel, requiredLevel: reqSkill.minimumLevel });
        } else {
          strongSkills.push({ name: reqSkill.name, studentLevel: userLevel, requiredLevel: reqSkill.minimumLevel });
        }
      } else if (userLevel === "Beginner") {
        if (reqSkill.minimumLevel === "Beginner") {
          strongSkills.push({ name: reqSkill.name, studentLevel: userLevel, requiredLevel: reqSkill.minimumLevel });
        } else {
          developingSkills.push({ name: reqSkill.name, studentLevel: userLevel, requiredLevel: reqSkill.minimumLevel });
        }
      } else {
        toLearnSkills.push({
          name: reqSkill.name,
          importance: reqSkill.importance,
          requiredLevel: reqSkill.minimumLevel
        });
      }
    });
    const allResources = await db.getResources();
    const skillsToLearnNames = [...developingSkills.map((s) => s.name.toLowerCase()), ...toLearnSkills.map((s) => s.name.toLowerCase())];
    const targetedResources = allResources.filter(
      (r) => skillsToLearnNames.includes(r.skill.toLowerCase())
    );
    const totalRequired = career.requiredSkills.length;
    const readinessPercent = totalRequired > 0 ? Math.round(strongSkills.length / totalRequired * 100) : 0;
    res.json({
      careerTitle: career.title,
      careerId: career.id,
      readinessPercent,
      strongSkills,
      developingSkills,
      toLearnSkills,
      targetedResources
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to compute skill gap." });
  }
});
var careerRoutes_default = router3;

// server/routes/recommendationRoutes.ts
import { Router as Router4 } from "express";

// server/services/recommendationService.ts
var RecommendationService = class {
  /**
   * Computes explainable match scores for all careers against a student profile & assessment
   */
  static async computeRecommendations(userId) {
    const profile = await db.getProfile(userId);
    const careers = await db.getCareers();
    const assessment = await db.getAssessmentSubmission(userId);
    const questions = await db.getAssessmentQuestions();
    if (!profile) {
      return careers.map((career) => ({
        career,
        matchScore: 50,
        matchTier: "Explore Match",
        whyItMatches: ["Complete your profile to unlock customized insights"],
        strongSkills: [],
        developingSkills: [],
        missingSkills: career.requiredSkills.map((s) => s.name),
        scoreBreakdown: {
          interestScore: 50,
          skillScore: 50,
          educationScore: 50,
          preferenceScore: 50,
          goalScore: 50
        }
      }));
    }
    const studentSkillsMap = /* @__PURE__ */ new Map();
    (profile.skills || []).forEach((s) => {
      studentSkillsMap.set(s.name.toLowerCase().trim(), s.level);
    });
    const assessmentFavoredCategories = /* @__PURE__ */ new Set();
    const assessmentFavoredSkills = /* @__PURE__ */ new Set();
    if (assessment && assessment.answers) {
      assessment.answers.forEach((ans) => {
        const q = questions.find((question) => question.id === ans.questionId);
        if (q) {
          ans.selectedOptionIds.forEach((optId) => {
            const opt = q.options.find((o) => o.id === optId);
            if (opt?.categoryAffinity) {
              assessmentFavoredCategories.add(opt.categoryAffinity.toLowerCase());
            }
            if (opt?.skillsAssociated) {
              opt.skillsAssociated.forEach((s) => assessmentFavoredSkills.add(s.toLowerCase()));
            }
          });
        }
      });
    }
    const results = careers.map((career) => {
      let interestHits = 0;
      const userInterests = (profile.interests || []).map((i) => i.toLowerCase());
      career.alignedInterests.forEach((ci) => {
        if (userInterests.includes(ci.toLowerCase())) interestHits++;
      });
      if (assessmentFavoredCategories.has(career.category.toLowerCase())) {
        interestHits += 2;
      }
      const interestScore = Math.min(
        100,
        Math.round(interestHits / Math.max(2, career.alignedInterests.length) * 100)
      );
      const strongSkills = [];
      const developingSkills = [];
      const missingSkills = [];
      let totalSkillPointsEarned = 0;
      const totalPossibleSkillPoints = career.requiredSkills.length * 10;
      career.requiredSkills.forEach((req) => {
        const userLevel = studentSkillsMap.get(req.name.toLowerCase().trim());
        if (userLevel === "Advanced") {
          strongSkills.push(req.name);
          totalSkillPointsEarned += 10;
        } else if (userLevel === "Intermediate") {
          strongSkills.push(req.name);
          totalSkillPointsEarned += req.minimumLevel === "Advanced" ? 7.5 : 10;
        } else if (userLevel === "Beginner") {
          if (req.minimumLevel === "Beginner") {
            strongSkills.push(req.name);
            totalSkillPointsEarned += 10;
          } else {
            developingSkills.push(req.name);
            totalSkillPointsEarned += 4;
          }
        } else {
          if (assessmentFavoredSkills.has(req.name.toLowerCase())) {
            developingSkills.push(req.name);
            totalSkillPointsEarned += 2.5;
          } else {
            missingSkills.push(req.name);
          }
        }
      });
      career.preferredSkills.forEach((ps) => {
        if (studentSkillsMap.has(ps.toLowerCase().trim())) {
          totalSkillPointsEarned += 3;
          if (!strongSkills.includes(ps)) strongSkills.push(ps);
        }
      });
      const skillScore = Math.min(
        100,
        Math.round(totalSkillPointsEarned / Math.max(10, totalPossibleSkillPoints) * 100)
      );
      let educationScore = 40;
      const studentBranch = (profile.education?.branch || "").toLowerCase();
      const studentDegree = (profile.education?.degree || "").toLowerCase();
      const fitsBranch = career.educationFit.some(
        (ef) => studentBranch.includes(ef.toLowerCase()) || ef.toLowerCase().includes(studentBranch)
      );
      const fitsDegree = career.educationFit.some(
        (ef) => studentDegree.includes(ef.toLowerCase()) || ef.toLowerCase().includes(studentDegree)
      );
      if (fitsBranch) educationScore = 100;
      else if (fitsDegree) educationScore = 80;
      else if (profile.education?.level === "Undergraduate" || profile.education?.level === "Postgraduate") {
        educationScore = 60;
      }
      let preferenceScore = 50;
      const userWorkStyle = profile.careerPreferences?.workStyle;
      if (userWorkStyle && career.workStyles.includes(userWorkStyle)) {
        preferenceScore += 30;
      }
      if (profile.careerPreferences?.preferredDomains?.some(
        (d) => d.toLowerCase().includes(career.category.toLowerCase()) || career.title.toLowerCase().includes(d.toLowerCase())
      )) {
        preferenceScore += 20;
      }
      preferenceScore = Math.min(100, preferenceScore);
      let goalScore = 60;
      const goals = (profile.careerPreferences?.careerGoals || "").toLowerCase();
      if (goals.includes(career.title.toLowerCase()) || goals.includes(career.category.toLowerCase())) {
        goalScore = 100;
      } else if (goals.length > 10) {
        goalScore = 75;
      }
      const weightedScore = Math.round(
        interestScore * 0.3 + skillScore * 0.3 + educationScore * 0.15 + preferenceScore * 0.15 + goalScore * 0.1
      );
      let matchTier = "Explore Match";
      if (weightedScore >= 75) matchTier = "Strong Match";
      else if (weightedScore >= 55) matchTier = "Good Match";
      const whyItMatches = [];
      if (interestHits > 0) {
        const matchedInterest = profile.interests.find(
          (i) => career.alignedInterests.map((ai) => ai.toLowerCase()).includes(i.toLowerCase())
        ) || career.alignedInterests[0];
        whyItMatches.push(`You selected ${matchedInterest} as a core interest`);
      }
      if (strongSkills.length > 0) {
        const sampleSkills = strongSkills.slice(0, 2).join(" and ");
        whyItMatches.push(`You already have proficiency in ${sampleSkills}`);
      }
      if (fitsBranch || fitsDegree) {
        whyItMatches.push(`Your education in ${profile.education.degree || profile.education.branch} directly complements this path`);
      }
      if (userWorkStyle && career.workStyles.includes(userWorkStyle)) {
        whyItMatches.push(`Supports your preferred ${userWorkStyle.toLowerCase()} working arrangement`);
      }
      if (assessmentFavoredCategories.has(career.category.toLowerCase())) {
        whyItMatches.push(`Your assessment answers revealed a natural aptitude for ${career.category} challenges`);
      }
      if (whyItMatches.length === 0) {
        whyItMatches.push(`Great foundation to transition into high-growth ${career.category} fields`);
      }
      return {
        career,
        matchScore: weightedScore,
        matchTier,
        whyItMatches,
        strongSkills,
        developingSkills,
        missingSkills,
        scoreBreakdown: {
          interestScore,
          skillScore,
          educationScore,
          preferenceScore,
          goalScore
        }
      };
    });
    return results.sort((a, b) => b.matchScore - a.matchScore);
  }
  /**
   * Generates or switches a tailored 5-phase learning roadmap for a student and target career
   */
  static async generateRoadmapForCareer(userId, careerId) {
    const career = await db.getCareerById(careerId);
    if (!career) throw new Error("Career not found");
    const profile = await db.getProfile(userId);
    const resources = await db.getResources();
    const studentSkills = new Set((profile?.skills || []).map((s) => s.name.toLowerCase()));
    const items = [];
    let orderId = 1;
    career.typicalLearningPhases.forEach((phase) => {
      phase.skills.forEach((skillName) => {
        const hasSkill = studentSkills.has(skillName.toLowerCase());
        const matchedResource = resources.find((r) => r.skill.toLowerCase() === skillName.toLowerCase());
        items.push({
          id: `item-${Date.now()}-${orderId++}`,
          phase: phase.phase,
          phaseTitle: phase.title,
          title: `Master ${skillName} Fundamentals & Practical Applications`,
          description: `Learn core concepts, best practices, and build practical exercises for ${skillName}.`,
          skill: skillName,
          difficulty: phase.phase <= 2 ? "Beginner" : phase.phase === 3 ? "Intermediate" : "Advanced",
          estimatedHours: 15 + phase.phase * 3,
          status: hasSkill ? "completed" : "pending",
          completedAt: hasSkill ? (/* @__PURE__ */ new Date()).toISOString() : void 0,
          resourceId: matchedResource?.id
        });
      });
    });
    const firstPending = items.find((i) => i.status === "pending");
    if (firstPending) {
      firstPending.status = "in-progress";
    }
    const completedCount = items.filter((i) => i.status === "completed").length;
    const progressPercent = items.length > 0 ? Math.round(completedCount / items.length * 100) : 0;
    const roadmap = {
      id: `roadmap-${userId}-${career.id}`,
      userId,
      careerId: career.id,
      careerTitle: career.title,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      progressPercent,
      items
    };
    await db.saveRoadmap(roadmap);
    if (profile) {
      await db.updateProfile(userId, { targetCareerId: career.id });
    }
    await db.logActivity(userId, "Created Roadmap", `Generated personalized roadmap for ${career.title}`);
    await db.addNotification({
      userId,
      title: "Roadmap Ready",
      message: `Your personalized 5-phase learning roadmap for ${career.title} is now active!`,
      link: "/roadmap",
      type: "roadmap"
    });
    return roadmap;
  }
};

// server/routes/recommendationRoutes.ts
var router4 = Router4();
router4.get("/", optionalAuth, async (req, res) => {
  try {
    const userId = req.user?.id || "guest-session";
    const recommendations = await RecommendationService.computeRecommendations(userId);
    res.json(recommendations);
  } catch (err) {
    console.error("Error generating recommendations:", err);
    res.status(500).json({ error: "Failed to compute career recommendations." });
  }
});
var recommendationRoutes_default = router4;

// server/routes/resourceRoutes.ts
import { Router as Router5 } from "express";
var router5 = Router5();
router5.get("/", async (req, res) => {
  try {
    const { skill, level, type, freeOnly, search } = req.query;
    let resources = await db.getResources();
    if (skill && skill !== "All") {
      resources = resources.filter((r) => r.skill.toLowerCase() === skill.toLowerCase());
    }
    if (level && level !== "All") {
      resources = resources.filter((r) => r.level.toLowerCase() === level.toLowerCase());
    }
    if (type && type !== "All") {
      resources = resources.filter((r) => r.type.toLowerCase() === type.toLowerCase());
    }
    if (freeOnly === "true") {
      resources = resources.filter((r) => r.isFree);
    }
    if (search) {
      const q = search.toLowerCase();
      resources = resources.filter(
        (r) => r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q) || r.skill.toLowerCase().includes(q) || r.provider.toLowerCase().includes(q)
      );
    }
    res.json(resources);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch learning resources." });
  }
});
router5.get("/skills-list", async (req, res) => {
  try {
    const skills = await db.getSkills();
    res.json(skills);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch skills list." });
  }
});
var resourceRoutes_default = router5;

// server/routes/assessmentRoutes.ts
import { Router as Router6 } from "express";
var router6 = Router6();
router6.get("/questions", async (req, res) => {
  try {
    const questions = await db.getAssessmentQuestions();
    res.json(questions.sort((a, b) => a.order - b.order));
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch assessment questions." });
  }
});
router6.get("/submission", optionalAuth, async (req, res) => {
  try {
    if (!req.user) {
      res.json(null);
      return;
    }
    const submission = await db.getAssessmentSubmission(req.user.id);
    res.json(submission || null);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch assessment submission." });
  }
});
router6.post("/submit", requireAuth, async (req, res) => {
  try {
    const rawAnswers = req.body.answers || req.body.responses || (Array.isArray(req.body) ? req.body : null);
    if (!rawAnswers || !Array.isArray(rawAnswers)) {
      res.status(400).json({ error: "Valid answer submissions are required." });
      return;
    }
    const answers = rawAnswers;
    const submission = {
      userId: req.user.id,
      completedAt: (/* @__PURE__ */ new Date()).toISOString(),
      answers
    };
    await db.submitAssessment(submission);
    await db.addNotification({
      userId: req.user.id,
      title: "Assessment Complete! \u{1F3AF}",
      message: "Your career profile analysis has updated based on your recent aptitude responses.",
      link: "/matches",
      type: "assessment"
    });
    res.json({
      message: "Assessment submitted successfully! Analyzing your career profile...",
      submission
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to submit assessment." });
  }
});
var assessmentRoutes_default = router6;

// server/routes/roadmapRoutes.ts
import { Router as Router7 } from "express";
var router7 = Router7();
router7.get("/", optionalAuth, async (req, res) => {
  try {
    if (!req.user) {
      const sampleRoadmap = await RecommendationService.generateRoadmapForCareer("sample-guest", "software-engineer");
      res.json(sampleRoadmap);
      return;
    }
    let roadmap = await db.getRoadmap(req.user.id);
    if (!roadmap) {
      const profile = await db.getProfile(req.user.id);
      if (profile?.targetCareerId) {
        roadmap = await RecommendationService.generateRoadmapForCareer(req.user.id, profile.targetCareerId);
      }
    }
    res.json(roadmap || null);
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve roadmap." });
  }
});
router7.post("/generate", requireAuth, async (req, res) => {
  try {
    const careerId = req.body.careerId || req.body.targetCareerId;
    if (!careerId) {
      res.status(400).json({ error: "Career ID is required to generate a roadmap." });
      return;
    }
    const roadmap = await RecommendationService.generateRoadmapForCareer(req.user.id, careerId);
    res.json({
      message: `Roadmap generated for ${roadmap.careerTitle}!`,
      roadmap
    });
  } catch (err) {
    res.status(500).json({ error: err.message || "Failed to generate roadmap." });
  }
});
router7.post("/items/:id/status", requireAuth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "in-progress", "completed"].includes(status)) {
      res.status(400).json({ error: "Invalid status value." });
      return;
    }
    const roadmap = await db.getRoadmap(req.user.id);
    if (!roadmap) {
      res.status(404).json({ error: "No active roadmap found." });
      return;
    }
    const item = roadmap.items.find((i) => i.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: "Roadmap item not found." });
      return;
    }
    item.status = status;
    if (status === "completed") {
      item.completedAt = (/* @__PURE__ */ new Date()).toISOString();
      await db.logActivity(req.user.id, "Completed Task", `Finished: ${item.title}`);
      const profile = await db.getProfile(req.user.id);
      if (profile && !profile.skills.some((s) => s.name.toLowerCase() === item.skill.toLowerCase())) {
        profile.skills.push({ name: item.skill, level: item.difficulty === "Advanced" ? "Intermediate" : "Beginner" });
        await db.updateProfile(req.user.id, { skills: profile.skills });
      }
    } else {
      item.completedAt = void 0;
    }
    const completedCount = roadmap.items.filter((i) => i.status === "completed").length;
    roadmap.progressPercent = Math.round(completedCount / roadmap.items.length * 100);
    roadmap.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    await db.saveRoadmap(roadmap);
    res.json({
      message: "Task updated.",
      roadmap
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to update roadmap item." });
  }
});
router7.post("/items/:id/note", requireAuth, async (req, res) => {
  try {
    const { notes } = req.body;
    const roadmap = await db.getRoadmap(req.user.id);
    if (!roadmap) {
      res.status(404).json({ error: "Roadmap not found." });
      return;
    }
    const item = roadmap.items.find((i) => i.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: "Roadmap item not found." });
      return;
    }
    item.notes = notes;
    roadmap.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
    await db.saveRoadmap(roadmap);
    res.json({ message: "Note saved.", item });
  } catch (err) {
    res.status(500).json({ error: "Failed to save note." });
  }
});
var roadmapRoutes_default = router7;

// server/routes/progressRoutes.ts
import { Router as Router8 } from "express";
var router8 = Router8();
router8.get("/", optionalAuth, async (req, res) => {
  try {
    if (!req.user) {
      res.json({
        targetCareerTitle: "Software Engineer",
        roadmapProgress: 0,
        completedTasksCount: 0,
        totalTasksCount: 15,
        skillsCount: 0,
        hasCompletedAssessment: false,
        savedCount: 0,
        profileStrength: 25,
        recentActivity: [],
        skills: []
      });
      return;
    }
    const userId = req.user.id;
    const profile = await db.getProfile(userId);
    const roadmap = await db.getRoadmap(userId);
    const assessment = await db.getAssessmentSubmission(userId);
    const saved = await db.getSavedItems(userId);
    const recentActivity = await db.getActivityLogs(userId);
    const completedRoadmapTasks = roadmap?.items.filter((i) => i.status === "completed") || [];
    const totalRoadmapTasks = roadmap?.items.length || 0;
    const totalSkills = profile?.skills.length || 0;
    res.json({
      targetCareerTitle: roadmap?.careerTitle || profile?.targetCareerId || "Not Selected",
      roadmapProgress: roadmap?.progressPercent || 0,
      completedTasksCount: completedRoadmapTasks.length,
      totalTasksCount: totalRoadmapTasks,
      skillsCount: totalSkills,
      hasCompletedAssessment: !!assessment,
      savedCount: saved.length,
      profileStrength: profile?.profileStrength || 0,
      recentActivity,
      skills: profile?.skills || []
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch progress metrics." });
  }
});
var progressRoutes_default = router8;

// server/routes/savedRoutes.ts
import { Router as Router9 } from "express";
var router9 = Router9();
router9.get("/", optionalAuth, async (req, res) => {
  try {
    if (!req.user) {
      res.json({
        savedCareers: [],
        savedResources: []
      });
      return;
    }
    const saved = await db.getSavedItems(req.user.id);
    const careers = await db.getCareers();
    const resources = await db.getResources();
    const savedCareers = saved.filter((s) => s.type === "career").map((s) => {
      const career = careers.find((c) => c.id === s.targetId);
      return career ? { ...career, savedAt: s.savedAt } : null;
    }).filter(Boolean);
    const savedResources = saved.filter((s) => s.type === "resource").map((s) => {
      const resource = resources.find((r) => r.id === s.targetId);
      return resource ? { ...resource, savedAt: s.savedAt } : null;
    }).filter(Boolean);
    res.json({
      savedCareers,
      savedResources
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve saved items." });
  }
});
var handleToggleSave = async (req, res) => {
  try {
    const type = req.body.type || req.body.itemType;
    const targetId = req.body.targetId || req.body.itemId;
    if (!type || !targetId || !["career", "resource"].includes(type)) {
      res.status(400).json({ error: 'Invalid save payload. Expected type ("career" | "resource") and targetId.' });
      return;
    }
    const result = await db.toggleSavedItem(req.user.id, type, targetId);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Failed to toggle bookmark." });
  }
};
router9.post("/toggle", requireAuth, handleToggleSave);
router9.post("/", requireAuth, handleToggleSave);
var savedRoutes_default = router9;

// server/routes/notificationRoutes.ts
import { Router as Router10 } from "express";
var router10 = Router10();
router10.get("/", optionalAuth, async (req, res) => {
  try {
    if (!req.user) {
      res.json({ notifications: [], unreadCount: 0 });
      return;
    }
    const notifications = await db.getNotifications(req.user.id);
    const unreadCount = notifications.filter((n) => !n.read).length;
    res.json({ notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch notifications." });
  }
});
router10.post("/:id/read", requireAuth, async (req, res) => {
  try {
    await db.markNotificationRead(req.params.id, req.user.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to mark notification as read." });
  }
});
router10.post("/read-all", requireAuth, async (req, res) => {
  try {
    await db.markAllNotificationsRead(req.user.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to mark all notifications as read." });
  }
});
var notificationRoutes_default = router10;

// server/routes/searchRoutes.ts
import { Router as Router11 } from "express";
var router11 = Router11();
router11.get("/", async (req, res) => {
  try {
    const q = (req.query.q || "").trim().toLowerCase();
    if (!q) {
      res.json({
        careers: [],
        skills: [],
        resources: []
      });
      return;
    }
    const [allCareers, allSkills, allResources] = await Promise.all([
      db.getCareers(),
      db.getSkills(),
      db.getResources()
    ]);
    const matchingCareers = allCareers.filter(
      (c) => c.title.toLowerCase().includes(q) || c.category.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.requiredSkills.some((s) => s.name.toLowerCase().includes(q))
    ).slice(0, 6);
    const matchingSkills = allSkills.filter((s) => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)).slice(0, 8);
    const matchingResources = allResources.filter(
      (r) => r.title.toLowerCase().includes(q) || r.skill.toLowerCase().includes(q) || r.provider.toLowerCase().includes(q)
    ).slice(0, 6);
    res.json({
      careers: matchingCareers,
      skills: matchingSkills,
      resources: matchingResources,
      totalResults: matchingCareers.length + matchingSkills.length + matchingResources.length
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to perform search query." });
  }
});
var searchRoutes_default = router11;

// server/routes/adminRoutes.ts
import { Router as Router12 } from "express";
var router12 = Router12();
router12.use(requireAuth);
router12.use(requireAdmin);
router12.get("/stats", async (req, res) => {
  try {
    const stats = await db.getAdminStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve admin analytics." });
  }
});
router12.get("/students", async (req, res) => {
  try {
    const students = await db.getAllStudents();
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch student registry." });
  }
});
router12.post("/careers", async (req, res) => {
  try {
    const career = await db.saveCareer(req.body);
    res.status(201).json({ message: "Career created successfully.", career });
  } catch (err) {
    res.status(400).json({ error: "Failed to save career." });
  }
});
router12.put("/careers/:id", async (req, res) => {
  try {
    const career = await db.saveCareer({ ...req.body, id: req.params.id });
    res.json({ message: "Career updated successfully.", career });
  } catch (err) {
    res.status(400).json({ error: "Failed to update career." });
  }
});
router12.delete("/careers/:id", async (req, res) => {
  try {
    await db.deleteCareer(req.params.id);
    res.json({ message: "Career removed from catalog." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete career." });
  }
});
router12.post("/skills", async (req, res) => {
  try {
    const { name, category } = req.body;
    if (!name || !category) {
      res.status(400).json({ error: "Skill name and category are required." });
      return;
    }
    await db.addSkill({ name: name.trim(), category: category.trim() });
    res.status(201).json({ message: "Skill added to registry." });
  } catch (err) {
    res.status(500).json({ error: "Failed to add skill." });
  }
});
router12.delete("/skills/:name", async (req, res) => {
  try {
    await db.deleteSkill(req.params.name);
    res.json({ message: "Skill removed." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete skill." });
  }
});
router12.post("/resources", async (req, res) => {
  try {
    const resource = await db.saveResource(req.body);
    res.status(201).json({ message: "Resource published.", resource });
  } catch (err) {
    res.status(400).json({ error: "Failed to save resource." });
  }
});
router12.put("/resources/:id", async (req, res) => {
  try {
    const resource = await db.saveResource({ ...req.body, id: req.params.id });
    res.json({ message: "Resource updated.", resource });
  } catch (err) {
    res.status(400).json({ error: "Failed to update resource." });
  }
});
router12.delete("/resources/:id", async (req, res) => {
  try {
    await db.deleteResource(req.params.id);
    res.json({ message: "Resource deleted." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete resource." });
  }
});
router12.post("/questions", async (req, res) => {
  try {
    const question = await db.saveAssessmentQuestion(req.body);
    res.status(201).json({ message: "Assessment question saved.", question });
  } catch (err) {
    res.status(400).json({ error: "Failed to save assessment question." });
  }
});
router12.put("/questions/:id", async (req, res) => {
  try {
    const question = await db.saveAssessmentQuestion({ ...req.body, id: req.params.id });
    res.json({ message: "Assessment question updated.", question });
  } catch (err) {
    res.status(400).json({ error: "Failed to update assessment question." });
  }
});
router12.delete("/questions/:id", async (req, res) => {
  try {
    await db.deleteAssessmentQuestion(req.params.id);
    res.json({ message: "Assessment question deleted." });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete assessment question." });
  }
});
router12.get("/database/status", async (req, res) => {
  try {
    const status = await db.getSyncStatus();
    res.json(status);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch database status." });
  }
});
router12.post("/database/sync", async (req, res) => {
  try {
    const result = await db.triggerSync();
    res.json({
      message: result.success ? "Synchronization completed successfully." : "Synchronization could not complete.",
      result
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to execute synchronization.", details: err.message });
  }
});
var adminRoutes_default = router12;

// server/serverApp.ts
dotenv.config();
var PORT = Number(process.env.PORT) || 3e3;
var HOST = "0.0.0.0";
async function startServer() {
  const app = express();
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));
  await db.init();
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      service: "PathPilot API",
      database: db.getDatabaseInfo(),
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
  });
  app.use("/api/auth", authRoutes_default);
  app.use("/api/profile", profileRoutes_default);
  app.use("/api/careers", careerRoutes_default);
  app.use("/api/recommendations", recommendationRoutes_default);
  app.use("/api/resources", resourceRoutes_default);
  app.use("/api/assessment", assessmentRoutes_default);
  app.use("/api/roadmap", roadmapRoutes_default);
  app.use("/api/progress", progressRoutes_default);
  app.use("/api/saved", savedRoutes_default);
  app.use("/api/notifications", notificationRoutes_default);
  app.use("/api/search", searchRoutes_default);
  app.use("/api/admin", adminRoutes_default);
  app.use("/api/*", (err, req, res, next) => {
    console.error("[API Error]", err);
    res.status(err.status || 500).json({
      error: err.message || "An unexpected server error occurred. Please try again."
    });
  });
  const distPath = path4.join(process.cwd(), "dist");
  const isDev = process.env.NODE_ENV === "development" || !process.env.NODE_ENV && process.execArgv.some((a) => a.includes("tsx"));
  if (isDev) {
    try {
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: "spa"
      });
      app.use(vite.middlewares);
      console.log("[PathPilot] Vite middleware mounted for development.");
    } catch (viteErr) {
      console.warn("[PathPilot] Vite dev middleware failed, serving dist instead:", viteErr);
      if (fs3.existsSync(distPath)) {
        app.use(express.static(distPath));
        app.get("*", (req, res) => {
          res.sendFile(path4.join(distPath, "index.html"));
        });
      }
    }
  } else {
    if (fs3.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (req, res) => {
        res.sendFile(path4.join(distPath, "index.html"));
      });
      console.log("[PathPilot] Serving production build from /dist.");
    } else {
      console.warn("[PathPilot] /dist directory not found in production mode!");
    }
  }
  const server = app.listen(PORT, HOST, () => {
    console.log(`\u{1F680} PathPilot Server running at http://${HOST}:${PORT}`);
  });
  return server;
}
if (process.env.RUN_DIRECT === "true") {
  startServer().catch((err) => {
    console.error("Failed to launch server:", err);
    process.exit(1);
  });
}
export {
  startServer
};
//# sourceMappingURL=server.bundle.js.map
