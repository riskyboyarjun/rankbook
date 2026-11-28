export type Exam = {
  slug: string;
  name: string;
  category: string;
  description: string;
  subjects: string[];
};

export type TestSeries = {
  slug: string;
  title: string;
  exam: string;
  tests: number;
  language: string;
  price: number;
  free: boolean;
  description: string;
  trending?: boolean;
  rating?: number;
  attempts?: number;
};

export const examCategories = [
  { name: "Civil Services", description: "UPSC and state civil services examinations", icon: "01" },
  { name: "SSC & Railways", description: "SSC CGL, CHSL, MTS and Railway exams", icon: "02" },
  { name: "Banking", description: "SBI, IBPS and RBI exam preparation", icon: "03" },
  { name: "Defence", description: "NDA, CDS and AFCAT practice", icon: "04" },
  { name: "Teaching", description: "CTET, STET and state TET exams", icon: "05" },
  { name: "State & Police", description: "State PCS, police and government exams", icon: "06" },
];

export const exams: Exam[] = [
  { slug: "upsc", name: "UPSC Civil Services", category: "Civil Services", description: "Build a steady preparation routine for the Civil Services Examination with structured practice.", subjects: ["General Studies", "History", "Geography", "Polity", "Economy"] },
  { slug: "bpsc", name: "BPSC", category: "Civil Services", description: "Practice for Bihar Public Service Commission examinations with focused tests.", subjects: ["General Studies", "History", "Geography", "Bihar Special"] },
  { slug: "ssc-cgl", name: "SSC CGL", category: "SSC & Railways", description: "Practice quantitative aptitude, reasoning, English, and general awareness.", subjects: ["Quantitative Aptitude", "Reasoning", "English", "General Awareness"] },
  { slug: "ssc-chsl", name: "SSC CHSL", category: "SSC & Railways", description: "Build speed and accuracy across the CHSL examination subjects.", subjects: ["Quantitative Aptitude", "Reasoning", "English", "General Awareness"] },
  { slug: "railway-ntpc", name: "Railway NTPC", category: "SSC & Railways", description: "Prepare with focused practice for Railway NTPC examinations.", subjects: ["Mathematics", "Reasoning", "General Awareness"] },
  { slug: "sbi-po", name: "SBI PO", category: "Banking", description: "Strengthen core banking examination skills through regular practice.", subjects: ["Quantitative Aptitude", "Reasoning", "English", "Banking Awareness"] },
  { slug: "nda", name: "NDA", category: "Defence", description: "Prepare for NDA with subject-focused practice and mock tests.", subjects: ["Mathematics", "General Ability Test"] },
  { slug: "ctet", name: "CTET", category: "Teaching", description: "Review pedagogy and subject knowledge with structured practice.", subjects: ["Child Development", "Language", "Mathematics", "Environmental Studies"] },
  { slug: "state-pcs", name: "State PCS", category: "State & Police", description: "Explore state public service exam preparation and practice.", subjects: ["General Studies", "State-specific Studies"] },
];

export const series: TestSeries[] = [
  { slug: "upsc-prelims-free", title: "UPSC Prelims Starter Test", exam: "UPSC Civil Services", tests: 1, language: "English & Hindi", price: 0, free: true, description: "A free sample test to explore the RANKBOOK practice experience.", trending: true, rating: 4.7, attempts: 1463 },
  { slug: "upsc-practice-pack", title: "UPSC Practice Pack", exam: "UPSC Civil Services", tests: 1, language: "English", price: 499, free: false, description: "A focused practice pack with a server-evaluated test and result review.", trending: true, rating: 4.6, attempts: 11834 },
  { slug: "ssc-cgl-foundation", title: "SSC CGL (Tier I + Tier II) 2026 Mock Test Series", exam: "SSC CGL", tests: 12, language: "English & Hindi", price: 499, free: false, description: "Structured practice across the core SSC CGL subjects.", trending: true, rating: 4.8, attempts: 62183 },
  { slug: "bpsc-practice-pack", title: "Bihar PSC CET Group C 2026 Mock Test Series", exam: "BPSC", tests: 10, language: "English & Hindi", price: 399, free: false, description: "Focused practice for BPSC with general studies and Bihar topics.", trending: true, rating: 4.2, attempts: 62983 },
  { slug: "banking-speed-builder", title: "SBI PO Pre + Mains Speed Builder", exam: "SBI PO", tests: 8, language: "English", price: 349, free: false, description: "Build speed and accuracy with timed banking practice.", trending: true, rating: 4.5, attempts: 23106 },
];

export const sampleQuestions = [
  {
    id: "q1",
    prompt: "Which part of the Indian Constitution deals with Fundamental Rights?",
    options: ["Part II", "Part III", "Part IV", "Part V"],
    answer: 1,
    explanation: "Fundamental Rights are contained in Part III of the Constitution of India.",
    subject: "Polity",
  },
  {
    id: "q2",
    prompt: "The idea of a written Constitution is most closely associated with which feature?",
    options: ["A codified set of governing rules", "An unwritten convention only", "A temporary executive order", "A local administrative circular"],
    answer: 0,
    explanation: "A written Constitution sets out governing principles and institutional rules in a formal document.",
    subject: "Polity",
  },
  {
    id: "q3",
    prompt: "Which body is responsible for conducting elections to the Lok Sabha?",
    options: ["Union Public Service Commission", "Election Commission of India", "Finance Commission", "NITI Aayog"],
    answer: 1,
    explanation: "The Election Commission of India conducts elections to Parliament and state legislatures.",
    subject: "Governance",
  },
];

export const currentAffairs = [
  { slug: "weekly-review", title: "Weekly Current Affairs Review", date: "November 24, 2026", category: "Weekly Review", summary: "A concise revision checklist for important national and international developments." },
  { slug: "economy-brief", title: "Understanding key economic indicators", date: "November 21, 2026", category: "Economy", summary: "A learner-friendly overview of commonly discussed economic indicators." },
  { slug: "science-notes", title: "Science and technology: concepts to revise", date: "November 18, 2026", category: "Science", summary: "A short topic guide to help structure your science and technology revision." },
];
