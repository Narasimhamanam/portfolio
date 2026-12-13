export interface Certification {
  title: string;
  issuer: string;
  year?: string;
  url?: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  location: string;
  period: string;
  grade: string;
  details: string;
}

export const config = {
  developer: {
    name: "Narasimha",
    fullName: "Narasimha Manam",
    monogram: "NM",
    title: "Full Stack Developer | Generative AI Engineer",
    headline: "Building Intelligent Digital Experiences",
    description:
      "I'm Narasimha Manam — a Full Stack Developer and Generative AI Engineer passionate about building intelligent applications, useful AI systems, and immersive web experiences.",
    location: "Guntur, Andhra Pradesh, India",
    resumeUrl: "/Narasimha-Manam-Resume.pdf",
  },
  social: {
    github: "https://github.com/Narasimhamanam",
    linkedin: "https://www.linkedin.com/in/narasimha-manam-032a9634b",
    email: "narasimhamanam6014@gmail.com",
    location: "Guntur, Andhra Pradesh, India",
    resumeUrl: "/Narasimha-Manam-Resume.pdf",
  },
  contact: {
    email: "narasimhamanam6014@gmail.com",
    github: "https://github.com/Narasimhamanam",
    linkedin: "https://www.linkedin.com/in/narasimha-manam-032a9634b",
    location: "Guntur, Andhra Pradesh, India",
    resumeUrl: "/Narasimha-Manam-Resume.pdf",
  },
  about: {
    title: "About Me",
    headline: "B.Tech Computer Science & Engineering Undergraduate",
    description:
      "I am an undergraduate in Computer Science & Engineering at R.V.R & J.C College of Engineering (Expected 2027) with a CGPA of 9.41. I specialize in full-stack development and generative AI architectures, building Retrieval-Augmented Generation (RAG) pipelines, interactive user interfaces, and machine-learning systems. I focus on solving real-world challenges through rigorous engineering and clean, scalable code.",
    highlights: [
      { label: "Institution", value: "R.V.R & J.C College of Engineering" },
      { label: "Degree", value: "B.Tech in Computer Science & Engineering" },
      { label: "Period", value: "2023 – Present (Expected 2027)" },
      { label: "Academic CGPA", value: "9.41 / 10.0" },
    ],
    interests: [
      "Full-Stack Web Application Development (MERN Stack)",
      "Generative AI & LLM-Powered Systems",
      "Retrieval-Augmented Generation (RAG) Pipelines",
      "Machine Learning & Predictive Data Analytics",
      "Interactive Frontend & 3D Web Graphics",
      "Data Structures & Algorithmic Problem Solving",
    ],
  },
  education: [
    {
      degree: "Bachelor of Technology, Computer Science & Engineering",
      institution: "R.V.R & J.C College of Engineering",
      location: "Guntur, Andhra Pradesh",
      period: "2023 – 2027 (expected)",
      grade: "CGPA: 9.41 / 10",
      details:
        "Department of Computer Science & Engineering. Coursework in Data Structures & Algorithms, DBMS, Operating Systems, Computer Networks, and Artificial Intelligence. Expected Graduation: 2027.",
    },
    {
      degree: "Intermediate Education (Class XII)",
      institution: "Sri Saraswathi Junior College",
      location: "Guntur, Andhra Pradesh",
      period: "2021 – 2023",
      grade: "Percentage: 97.2%",
      details:
        "Focused study in Mathematics, Physics, and Chemistry (MPC) with academic distinction.",
    },
  ] as EducationItem[],
  internships: [
    {
      role: "Software Engineering Intern",
      company: "Medivera Technologies Pvt Ltd",
      period: "2026 – Present",
      description:
        "Contributing to software development for Medivera’s product team.",
    },
    {
      role: "MERN Stack Virtual Intern",
      company: "AICTE EduSkills",
      period: "April 2026 – July 2026",
      description:
        "Completed hands-on virtual internship focused on full-stack web development using MERN technologies (MongoDB, Express, React, Node.js).",
    },
    {
      role: "Web Development Intern",
      company: "CodSoft",
      period: "May 2025 – June 2025",
      description:
        "Developed responsive web pages and interactive user interfaces using HTML, CSS, and JavaScript.",
    },
  ],
  certifications: [
    {
      title: "NPTEL Certification in Internet of Things (IoT)",
      issuer: "NPTEL / IIT",
    },
    {
      title: "Career Essentials in Generative AI",
      issuer: "Microsoft and LinkedIn",
    },
    {
      title: "GEN AI Certification",
      issuer: "Google",
    },
  ] as Certification[],
  skills: {
    "AI and ML": [
      "Python",
      "Machine Learning",
      "RAG Pipelines",
      "Scikit-learn",
    ],
    Backend: ["FastAPI", "Node.js", "Express.js"],
    Frontend: ["React", "JavaScript", "HTML", "CSS", "Streamlit"],
    Data: ["MongoDB", "SQL", "Pandas", "NumPy", "Matplotlib", "Seaborn"],
    Tools: ["Git/GitHub", "Postman"],
  },
};
export interface Project {
  title: string;
  repo: string;
  image: string;
  categories: ("Gen AI" | "Machine learning" | "Full stack")[];
  problem: string;
  features: [string, string, string];
  stack: string[];
  approach: string;
  flow: string[];
  built: string;
  demo?: string;
  caveat?: string;
}
export const projects: Project[] = [
  {
    title: "ADAM-1 Enhanced",
    repo: "ADAM-project",
    image: "adam",
    categories: ["Machine learning", "Full stack"],
    problem:
      "Explore how gut microbiome data relates to Alzheimer’s disease across research cohorts.",
    features: ["Cohort explorer", "Model validation", "Literature search"],
    stack: ["React", "FastAPI", "PostgreSQL", "XGBoost"],
    approach:
      "Keep dataset provenance and evaluation results visible alongside model explanations. The platform is for research use only.",
    caveat: "For research use only.",
    flow: ["React workspace", "FastAPI", "Cohort data & models"],
    built:
      "I connected the dataset registry, model reports and literature retrieval in one research workspace.",
    demo: "https://adam-enhanced-frontend.onrender.com/",
  },
  {
    title: "Simha AI",
    repo: "simha-ai",
    image: "simha",
    categories: ["Gen AI", "Full stack"],
    problem:
      "Ask questions about documents and manage everyday tasks in one conversation.",
    features: ["Streaming chat", "PDF retrieval", "Calendar integration"],
    stack: ["React", "FastAPI", "MongoDB", "RAG"],
    approach:
      "Route each request to a specialist agent and retrieve relevant document passages for questions about files.",
    flow: ["Chat", "Agent router", "Retrieval & tools"],
    built:
      "I built the chat interface, connected the document pipeline and integrated Google Calendar.",
    demo: "https://simha-ai-frontend-production.onrender.com/",
  },
  {
    title: "AI Loan Risk System",
    repo: "AI-Loan-Risk-System",
    image: "loan",
    caveat:
      "Rule-based thresholds and simulated probabilities. The Flask inference endpoint is separate.",
    categories: ["Machine learning"],
    problem:
      "Explore how income and credit history affect a simulated loan decision.",
    features: ["Applicant inputs", "Rule-based outcomes", "Simulated gauge"],
    stack: ["Python", "Streamlit", "Plotly"],
    approach:
      "The dashboard uses thresholds and random percentages within bands. These are illustrative values. A separate Flask API contains the model inference path.",
    flow: ["Applicant inputs", "Risk rules", "Plotly gauge"],
    built:
      "I built the interactive dashboard and a separate endpoint for model predictions.",
  },
  {
    title: "ResumePilot",
    repo: "ResumePilot",
    image: "resume",
    categories: ["Gen AI", "Full stack"],
    problem: "Find gaps between a résumé and a specific job description.",
    features: ["Résumé parsing", "Job matching", "Tailored applications"],
    stack: ["TypeScript", "React", "Express"],
    approach:
      "Parse the résumé and job listing separately so the matching step can compare structured inputs.",
    flow: ["React editor", "Express API", "AI analysis"],
    built:
      "I connected the résumé editor to parsing, matching and application tailoring endpoints.",
  },
  {
    title: "DSA Master",
    repo: "DsaMaster",
    image: "dsa",
    categories: ["Full stack"],
    problem:
      "Organize algorithm practice and revisit problems that need more work.",
    features: ["Topic roadmaps", "Revision queue", "Contest rooms"],
    stack: ["React", "Express", "MongoDB"],
    approach:
      "Group practice by topic and bring progress, revisions and contests into the same learning dashboard.",
    flow: ["Practice UI", "Node.js API", "MongoDB"],
    built:
      "I built the roadmap and revision views and connected contest rooms to real-time updates.",
  },
  {
    title: "CineSnap Pro",
    repo: "cinesnap-pro",
    image: "cine",
    categories: ["Full stack"],
    problem:
      "Choose a movie, showtime and seats without losing track of the booking.",
    features: ["Show selection", "Seat selection", "Ticket history"],
    stack: ["React", "Express", "MongoDB"],
    approach:
      "Separate show selection from seat selection and keep completed bookings accessible through the user account.",
    flow: ["Booking UI", "Express routes", "MongoDB"],
    built:
      "I implemented the booking flow, ticket view and administrative screens for movies and shows.",
  },
];
