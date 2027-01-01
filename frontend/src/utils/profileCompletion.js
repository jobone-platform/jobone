export const MIN_PROFILE_COMPLETION_TO_APPLY = 70;
export const PROFILE_COMPLETION_ERROR =
  "Complete at least 70% of your profile to apply for jobs.";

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

/**
 * Shared Candidate Profile Completion Calculator (Frontend)
 * Mirrors backend/src/utils/profileCompletion.js 1:1.
 *
 * Weights:
 * - Contact Info (name, email, real phone): 20%
 * - Profile Summary (description > 20 chars): 15%
 * - Core Skills (min 3): 20%
 * - Work Experience or Education (min 1): 20%
 * - Resume or Saved Resume Data: 25%
 */
export function calculateProfileCompletion(profileData = {}, userFallback = {}) {
  const data = profileData || {};
  const fb = userFallback || {};

  let score = 0;
  const missingChecklist = [];

  const name = String(data.name || fb.name || "").trim();
  const email = String(data.email || fb.email || "").trim();
  const phone = String(data.phone || data.phoneNumber || fb.phone || "").trim();
  const hasRealPhone = Boolean(phone && !phone.startsWith("G-"));

  const headline = String(
    data.description || data.headline || data.resumeData?.description || ""
  ).trim();

  const rawSkills = safeArray(data.skills);
  const resumeSkills = safeArray(data.resumeData?.skills);
  const skillsList = rawSkills.length > 0 ? rawSkills : resumeSkills;

  const rawExperience = safeArray(data.experience);
  const resumeExperience = safeArray(data.resumeData?.experience);
  const experienceList = rawExperience.length > 0 ? rawExperience : resumeExperience;

  const rawEducation = safeArray(data.education);
  const resumeEducation = safeArray(data.resumeData?.education);
  const educationList = rawEducation.length > 0 ? rawEducation : resumeEducation;

  const hasResume = Boolean(
    (data.resume && String(data.resume).trim()) ||
      (data.resumeFileKey && String(data.resumeFileKey).trim()) ||
      hasMeaningfulResumeData(data.resumeData)
  );

  // 1. Contact Info (20%)
  if (name && email && hasRealPhone) {
    score += 20;
  } else {
    missingChecklist.push({
      id: "contact",
      label: "Contact Info",
      description: "Add your full name, email address, and phone number",
      path: "/editprofile",
      weight: 20,
    });
  }

  // 2. Profile Summary (15%)
  if (headline.length > 20) {
    score += 15;
  } else {
    missingChecklist.push({
      id: "headline",
      label: "Profile Summary",
      description: "Write a short summary about your background and skills",
      path: "/editprofile",
      weight: 15,
    });
  }

  // 3. Skills (20%)
  if (skillsList.length >= 3) {
    score += 20;
  } else {
    missingChecklist.push({
      id: "skills",
      label: "Skills (Min 3)",
      description: `Add ${Math.max(1, 3 - skillsList.length)} more skills to improve job matching`,
      path: "/editprofile",
      weight: 20,
    });
  }

  // 4. Work Experience or Education (20%)
  if (experienceList.length > 0 || educationList.length > 0) {
    score += 20;
  } else {
    missingChecklist.push({
      id: "history",
      label: "Experience or Education",
      description: "Add at least one job experience or education record",
      path: "/editprofile",
      weight: 20,
    });
  }

  // 5. Resume (25%)
  if (hasResume) {
    score += 25;
  } else {
    missingChecklist.push({
      id: "resume",
      label: "Resume & Documents",
      description: "Create a resume in Resume Builder or upload your PDF resume",
      path: "/resume-builder",
      weight: 25,
    });
  }

  const finalScore = Math.min(score, 100);
  const canApply = finalScore >= MIN_PROFILE_COMPLETION_TO_APPLY;
  const isVerifiedStatus = finalScore >= MIN_PROFILE_COMPLETION_TO_APPLY;

  const strengthTier =
    finalScore >= 85
      ? "All-Star Profile"
      : finalScore >= 70
      ? "Verified Profile"
      : finalScore >= 40
      ? "In Progress"
      : "Needs Attention";

  return {
    score: finalScore,
    profileStrength: finalScore,
    strengthTier,
    canApply,
    isVerifiedStatus,
    missingChecklist,
  };
}

/**
 * Syncs recalculated profile completion fields into localStorage userInfo.
 */
export function syncProfileCompletionToStorage(profileObj) {
  if (!profileObj) return null;
  const result = calculateProfileCompletion(profileObj);
  try {
    const raw = localStorage.getItem("userInfo");
    if (raw) {
      const parsed = JSON.parse(raw);
      localStorage.setItem(
        "userInfo",
        JSON.stringify({
          ...parsed,
          profileCompletion: result.score,
          isVerifiedStatus: result.isVerifiedStatus,
          isProfileComplete: result.canApply,
        })
      );
    }
  } catch {
    /* ignore */
  }
  return result;
}
