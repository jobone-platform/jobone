export const JOB_ROLE_OPTIONS = [
  "Software Developer",
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "React Developer",
  "Node.js Developer",
  "Python Developer",
  "Java Developer",
  "Mobile App Developer",
  "UI/UX Designer",
  "Data Analyst",
  "Data Scientist",
  "Project Manager",
  "Product Manager",
  "DevOps Engineer",
  "Cloud Engineer",
  "QA Engineer",
  "Business Analyst",
  "Digital Marketing Specialist",
  "HR Executive",
  "Sales Executive",
  "Accountant",
  "Customer Support Specialist",
  "Operations Executive",
  "Other",
];

export const POPULAR_CITIES = [
  "Bengaluru",
  "Mumbai",
  "Delhi",
  "New Delhi",
  "Gurugram",
  "Noida",
  "Hyderabad",
  "Pune",
  "Chennai",
  "Kolkata",
  "Ahmedabad",
  "Jaipur",
  "Surat",
  "Chandigarh",
  "Indore",
  "Kochi",
  "Lucknow",
  "Bhopal",
  "Nagpur",
  "Coimbatore",
  "Visakhapatnam",
  "Patna",
  "Bhubaneswar",
  "Thiruvananthapuram",
  "Vadodara",
  "London",
  "New York",
  "San Francisco",
  "Singapore",
  "Dubai",
  "Toronto",
];

export const TARGET_LOCATION_OPTIONS = [
  "Remote",
  "Hybrid",
  "Anywhere in India",
  "Delhi NCR",
  ...POPULAR_CITIES,
];

export const EDUCATION_LEVELS = [
  "10th / Secondary School",
  "12th / Higher Secondary",
  "Diploma",
  "Undergraduate",
  "Postgraduate",
  "Doctorate",
  "Other",
];

export const DEGREES_BY_LEVEL = {
  "10th / Secondary School": ["10th / SSC / Matriculation", "Other"],
  "12th / Higher Secondary": [
    "12th / HSC - Science (PCM)",
    "12th / HSC - Science (PCB)",
    "12th / HSC - Commerce",
    "12th / HSC - Arts / Humanities",
    "Other",
  ],
  Diploma: [
    "Polytechnic Diploma",
    "PG Diploma",
    "ITI / Vocational Certificate",
    "Diploma in Computer Applications",
    "Other",
  ],
  Undergraduate: [
    "B.Tech",
    "B.E.",
    "B.Sc.",
    "BCA",
    "BBA",
    "B.Com",
    "B.A.",
    "B.Des",
    "B.Pharm",
    "LL.B.",
    "Other",
  ],
  Postgraduate: [
    "M.Tech",
    "M.E.",
    "M.Sc.",
    "MCA",
    "MBA",
    "M.Com",
    "M.A.",
    "M.Des",
    "M.Pharm",
    "Other",
  ],
  Doctorate: ["Ph.D.", "M.Phil", "Other"],
  Other: ["Certification Program", "Bootcamp / Fellowship", "Other"],
};

export const SPECIALIZATIONS_BY_DEGREE = {
  "B.Tech": [
    "Computer Science & Engineering",
    "Information Technology",
    "Electronics & Communication",
    "Mechanical Engineering",
    "Civil Engineering",
    "Electrical Engineering",
    "Artificial Intelligence & ML",
    "Data Science",
    "Other",
  ],
  "B.E.": [
    "Computer Science & Engineering",
    "Information Technology",
    "Electronics & Communication",
    "Mechanical Engineering",
    "Civil Engineering",
    "Electrical Engineering",
    "Other",
  ],
  "M.Tech": [
    "Computer Science & Engineering",
    "Software Engineering",
    "Data Science & AI",
    "VLSI & Embedded Systems",
    "Power Systems",
    "Structural Engineering",
    "Other",
  ],
  "M.E.": [
    "Computer Science",
    "Electronics & Communication",
    "Mechanical Engineering",
    "Other",
  ],
  "B.Sc.": [
    "Computer Science",
    "Information Technology",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Biotechnology",
    "Data Science",
    "Statistics",
    "Other",
  ],
  "M.Sc.": [
    "Computer Science",
    "Information Technology",
    "Data Science",
    "Mathematics",
    "Physics",
    "Biotechnology",
    "Other",
  ],
  BCA: [
    "Computer Applications",
    "Cloud Computing",
    "Cybersecurity",
    "Artificial Intelligence",
    "Data Analytics",
    "Other",
  ],
  MCA: [
    "Computer Applications",
    "Software Engineering",
    "Cloud & DevOps",
    "Data Science & AI",
    "Other",
  ],
  BBA: [
    "General Management",
    "Finance",
    "Marketing",
    "Human Resources",
    "International Business",
    "Operations",
    "Other",
  ],
  MBA: [
    "Finance",
    "Marketing",
    "Human Resources",
    "Operations & Supply Chain",
    "Business Analytics",
    "IT & Systems",
    "International Business",
    "General Management",
    "Other",
  ],
  "B.Com": [
    "Accounting & Finance",
    "Banking & Insurance",
    "Taxation",
    "E-Commerce",
    "General Commerce",
    "Other",
  ],
  "M.Com": [
    "Accounting & Finance",
    "Banking",
    "International Trade",
    "Business Studies",
    "Other",
  ],
  "B.A.": [
    "English Literature",
    "Economics",
    "Psychology",
    "Political Science",
    "History",
    "Sociology",
    "Journalism & Mass Communication",
    "Other",
  ],
  "M.A.": [
    "English",
    "Economics",
    "Psychology",
    "Public Administration",
    "Mass Communication",
    "Other",
  ],
  "Polytechnic Diploma": [
    "Computer Engineering",
    "Mechanical Engineering",
    "Electrical Engineering",
    "Civil Engineering",
    "Electronics Engineering",
    "Other",
  ],
  "Ph.D.": [
    "Computer Science",
    "Engineering",
    "Management",
    "Science",
    "Humanities",
    "Other",
  ],
};

export const getDegreesForLevel = (level) => {
  if (level && DEGREES_BY_LEVEL[level]) {
    return DEGREES_BY_LEVEL[level];
  }
  return [
    "B.Tech",
    "B.E.",
    "B.Sc.",
    "BCA",
    "BBA",
    "B.Com",
    "B.A.",
    "M.Tech",
    "M.Sc.",
    "MCA",
    "MBA",
    "M.Com",
    "Other",
  ];
};

export const getSpecializationsForDegree = (degree) => {
  if (degree && SPECIALIZATIONS_BY_DEGREE[degree]) {
    return SPECIALIZATIONS_BY_DEGREE[degree];
  }
  return [
    "General",
    "Computer Science",
    "Information Technology",
    "Business & Management",
    "Finance & Accounting",
    "Arts & Humanities",
    "Science",
    "Other",
  ];
};

export const YEAR_OPTIONS = (() => {
  const currentYear = new Date().getFullYear() + 5;
  const years = [];
  for (let y = currentYear; y >= 1970; y -= 1) {
    years.push(String(y));
  }
  return years;
})();

/**
 * Formats YYYY-MM-DD into readable "MMM YYYY" for duration display.
 */
export const formatMonthYear = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
};

export const formatExperienceDuration = (exp = {}) => {
  if (exp.startDate) {
    const startLabel = formatMonthYear(exp.startDate);
    const endLabel = exp.isCurrent
      ? "Present"
      : exp.endDate
      ? formatMonthYear(exp.endDate)
      : "";
    return endLabel ? `${startLabel} – ${endLabel}` : startLabel;
  }
  return exp.duration || "";
};
