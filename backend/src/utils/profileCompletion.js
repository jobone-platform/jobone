/**
 * Shared Candidate Profile Completion Calculator (Backend)
 * Single source of truth used for 70% application eligibility and Verified profile status.
 */

const safeArray = (val) => {
  if (Array.isArray(val)) return val;
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return val.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
};

const hasMeaningfulResumeData = (rd) => {
  if (!rd || typeof rd !== "object") return false;
  return Boolean(
    (rd.name && String(rd.name).trim()) ||
      (rd.description && String(rd.description).trim()) ||
      (Array.isArray(rd.skills) && rd.skills.length > 0) ||
      (Array.isArray(rd.experience) && rd.experience.length > 0) ||
      (Array.isArray(rd.education) && rd.education.length > 0) ||
      (Array.isArray(rd.projects) && rd.projects.length > 0) ||
      (Array.isArray(rd.certifications) && rd.certifications.length > 0)
  );
};

export const MIN_PROFILE_COMPLETION_TO_APPLY = 70;

export const calculateProfileCompletion = (userDoc = {}) => {
  const user = userDoc?.toObject ? userDoc.toObject() : userDoc || {};

  let score = 0;
  const missing = [];

  const name = user.name ? String(user.name).trim() : "";
  const email = user.email ? String(user.email).trim() : "";
  const phone = user.phone ? String(user.phone).trim() : "";
  const hasRealPhone = Boolean(phone && !phone.startsWith("G-"));

  const headline = (user.description || user.resumeData?.description || "").trim();

  const rawSkills = safeArray(user.skills);
  const resumeSkills = safeArray(user.resumeData?.skills);
  const skillsList = rawSkills.length > 0 ? rawSkills : resumeSkills;

  const rawExperience = safeArray(user.experience);
  const resumeExperience = safeArray(user.resumeData?.experience);
  const experienceList = rawExperience.length > 0 ? rawExperience : resumeExperience;

  const rawEducation = safeArray(user.education);
  const resumeEducation = safeArray(user.resumeData?.education);
  const educationList = rawEducation.length > 0 ? rawEducation : resumeEducation;

  const hasResume = Boolean(
    (user.resume && String(user.resume).trim()) ||
      (user.resumeFileKey && String(user.resumeFileKey).trim()) ||
      hasMeaningfulResumeData(user.resumeData)
  );

  // 1. Contact Info (20%)
  if (name && email && hasRealPhone) {
    score += 20;
  } else {
    missing.push({
      id: "contact",
      label: "Contact Info",
      description: "Add your full name, email address, and phone number",
    });
  }

  // 2. Profile Summary / Bio (15%)
  if (headline.length > 20) {
    score += 15;
  } else {
    missing.push({
      id: "headline",
      label: "Profile Summary",
      description: "Write a short summary about your background and skills",
    });
  }

  // 3. Core Skills - Min 3 (20%)
  if (skillsList.length >= 3) {
    score += 20;
  } else {
    missing.push({
      id: "skills",
      label: "Skills (Min 3)",
      description: `Add ${Math.max(1, 3 - skillsList.length)} more skills`,
    });
  }

  // 4. Work Experience or Education (20%)
  if (experienceList.length > 0 || educationList.length > 0) {
    score += 20;
  } else {
    missing.push({
      id: "history",
      label: "Experience or Education",
      description: "Add at least one work experience or education entry",
    });
  }

  // 5. Resume / Saved Resume Data (25%)
  if (hasResume) {
    score += 25;
  } else {
    missing.push({
      id: "resume",
      label: "Resume & Documents",
      description: "Build a resume or upload your resume PDF",
    });
  }

  return {
    score: Math.min(score, 100),
    canApply: score >= MIN_PROFILE_COMPLETION_TO_APPLY,
    isVerifiedStatus: score >= MIN_PROFILE_COMPLETION_TO_APPLY,
    missing,
  };
};
