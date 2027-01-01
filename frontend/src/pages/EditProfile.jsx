import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation, Link } from "react-router-dom";
import {
  User,
  Mail,
  Phone,
  FileText,
  Briefcase,
  Plus,
  Trash2,
  Save,
  Loader2,
  ArrowLeft,
  GraduationCap,
  AlertTriangle,
  Upload,
  Sparkles,
  Code2,
  Award,
  Globe,
  ShieldCheck,
  Check,
  Camera,
  MapPin,
  Sliders,
  Moon,
  Sun,
  Laptop,
  CheckCircle2,
  FileCode,
  Linkedin,
  Github,
  Calendar,
  ExternalLink,
} from "lucide-react";
import { fetch as tauriFetch } from "@tauri-apps/plugin-http";
import { API_BASE_URL } from "../config/api";
import CandidateLayout from "../components/candidate/CandidateLayout";
import SkillSelector from "../components/candidate/SkillSelector";
import LocationDropdown from "../components/candidate/LocationDropdown";
import { useTheme } from "../routes/Context";
import {
  MIN_PROFILE_COMPLETION_TO_APPLY,
  PROFILE_COMPLETION_ERROR,
  calculateProfileCompletion,
  syncProfileCompletionToStorage,
} from "../utils/profileCompletion";
import {
  JOB_ROLE_OPTIONS,
  POPULAR_CITIES,
  TARGET_LOCATION_OPTIONS,
  EDUCATION_LEVELS,
  getDegreesForLevel,
  getSpecializationsForDegree,
  YEAR_OPTIONS,
  formatMonthYear,
  formatExperienceDuration,
} from "../data/educationCatalog";

const DEFAULT_PORTFOLIO_PLATFORMS = [
  { key: "LinkedIn", label: "LinkedIn Profile", placeholder: "https://linkedin.com/in/your-profile" },
  { key: "GitHub", label: "GitHub Profile", placeholder: "https://github.com/your-username" },
  { key: "Personal Website", label: "Personal Portfolio Website", placeholder: "https://yourportfolio.com" },
];

const isValidHttpUrl = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const normalizeUrlValue = (value) => {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

export default function EditProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [activeTab, setActiveTab] = useState("personal"); // personal | skills | experience | education | projects | certs | links | privacy
  const [statusMessage, setStatusMessage] = useState(null);
  const [genderError, setGenderError] = useState(false);

  const { theme, setTheme } = useTheme();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    gender: "",
    description: "",
    profilePicture: "",
    resumeFileKey: "",
    city: "",
    pincode: "",
    location: "",
    title: "",
    isPublic: true,
  });

  const [skills, setSkills] = useState([]);
  const [experience, setExperience] = useState([]);
  const [education, setEducation] = useState([]);
  const [projects, setProjects] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [defaultLinks, setDefaultLinks] = useState({
    LinkedIn: "",
    GitHub: "",
    "Personal Website": "",
  });
  const [extraLinks, setExtraLinks] = useState([]);
  const [pincodeError, setPincodeError] = useState("");

  const [expForm, setExpForm] = useState({
    company: "",
    role: "Software Developer",
    customRole: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
    description: "",
  });
  const [eduForm, setEduForm] = useState({
    educationLevel: "Undergraduate",
    degree: "B.Tech",
    customDegree: "",
    specialization: "Computer Science & Engineering",
    customSpecialization: "",
    institution: "",
    university: "",
    started: "",
    ended: "",
    currentlyStudying: false,
    CGPA: "",
  });
  const [projForm, setProjForm] = useState({
    title: "",
    technologies: "",
    link: "",
    description: "",
  });
  const [certForm, setCertForm] = useState({
    name: "",
    issuer: "",
    issueDate: "",
    expirationDate: "",
    credentialId: "",
    credentialUrl: "",
  });
  const [linkForm, setLinkForm] = useState({ platform: "Behance", url: "" });

  const showNotification = (msg, type = "success") => {
    setStatusMessage({ msg, type });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const storedString = localStorage.getItem("userInfo");
        if (!storedString) return navigate("/login");
        const storedUser = JSON.parse(storedString);
        const userId = storedUser.id || storedUser.userId;

        if (!storedUser.token || !userId) return navigate("/login");

        const { data } = await axios.get(
          `${API_BASE_URL}/user/${userId}`,
          { headers: { Authorization: `Bearer ${storedUser.token}` } }
        );

        const safeList = (val) => (Array.isArray(val) ? val : []);

        setProfile({
          name: data.name || "",
          email: data.email || "",
          phone: data.phone || "",
          gender: data.gender || "",
          description: data.description || data.resumeData?.description || "",
          profilePicture: data.profilePicture || "",
          resumeFileKey: data.resumeFileKey || "",
          city: data.city || "",
          pincode: data.pincode || "",
          location: data.location || "",
          title: data.title || "",
          isPublic: data.isPublic !== false,
        });

        setSkills(safeList(data.skills?.length ? data.skills : data.resumeData?.skills));
        setExperience(safeList(data.experience?.length ? data.experience : data.resumeData?.experience));
        setEducation(safeList(data.education?.length ? data.education : data.resumeData?.education));
        setProjects(safeList(data.projects?.length ? data.projects : data.resumeData?.projects));
        setCertifications(safeList(data.certifications?.length ? data.certifications : data.resumeData?.certifications));

        const rawLinks = safeList(data.portfolioLinks);
        const nextDefaults = { LinkedIn: "", GitHub: "", "Personal Website": "" };
        const remaining = [];
        rawLinks.forEach((item) => {
          if (!item?.url) return;
          const plat = String(item.platform || "").trim();
          if (plat === "LinkedIn" || plat === "LinkedIn Profile") {
            if (!nextDefaults.LinkedIn) nextDefaults.LinkedIn = item.url;
            else remaining.push(item);
          } else if (plat === "GitHub" || plat === "GitHub Profile") {
            if (!nextDefaults.GitHub) nextDefaults.GitHub = item.url;
            else remaining.push(item);
          } else if (
            plat === "Personal Website" ||
            plat === "Personal Portfolio Website" ||
            plat === "Portfolio"
          ) {
            if (!nextDefaults["Personal Website"]) nextDefaults["Personal Website"] = item.url;
            else remaining.push(item);
          } else {
            remaining.push(item);
          }
        });
        setDefaultLinks(nextDefaults);
        setExtraLinks(remaining);
      } catch (error) {
        console.error("Error loading candidate profile:", error);
        showNotification("Failed to load existing profile records.", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [navigate, location]);

  // AI Resume Parser Integration
  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
    ];
    if (!validTypes.includes(file.type)) {
      showNotification("Please upload a PDF, DOC, or DOCX resume.", "error");
      return;
    }

    setIsParsing(true);
    const storedData = JSON.parse(localStorage.getItem("userInfo"));
    const userId = storedData.id || storedData.userId;

    try {
      showNotification("Uploading resume to secure vault...", "info");
      const { data: s3Data } = await axios.post(
        `${API_BASE_URL}/user/${userId}/resume/upload-url`,
        { fileType: file.type },
        { headers: { Authorization: `Bearer ${storedData.token}` } }
      );

      if (window.__TAURI__) {
        const arrayBuffer = await file.arrayBuffer();
        await tauriFetch(s3Data.uploadUrl, {
          method: "PUT",
          body: new Uint8Array(arrayBuffer),
          headers: { "Content-Type": file.type },
        });
      } else {
        await fetch(s3Data.uploadUrl, {
          method: "PUT",
          body: file,
          headers: { "Content-Type": file.type },
        });
      }

      await axios.post(
        `${API_BASE_URL}/user/${userId}/resume/save-key`,
        { key: s3Data.key },
        { headers: { Authorization: `Bearer ${storedData.token}` } }
      );
      setProfile((prev) => ({ ...prev, resumeFileKey: s3Data.key }));

      showNotification("AI is parsing your credentials...", "info");
      let parsedData;
      if (window.__TAURI__) {
        const res = await axios.post(
          `${API_BASE_URL}/ai/parse-resume`,
          { key: s3Data.key },
          { headers: { Authorization: `Bearer ${storedData.token}` } }
        );
        parsedData = res.data;
      } else {
        const formData = new FormData();
        formData.append("resume", file);
        const res = await axios.post(
          `${API_BASE_URL}/ai/parse-resume`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${storedData.token}`,
              "Content-Type": "multipart/form-data",
            },
          }
        );
        parsedData = res.data;
      }

      if (parsedData.name) setProfile((p) => ({ ...p, name: parsedData.name }));
      if (parsedData.phone) setProfile((p) => ({ ...p, phone: parsedData.phone }));
      if (parsedData.description) setProfile((p) => ({ ...p, description: parsedData.description }));
      if (parsedData.skills) setSkills((p) => Array.from(new Set([...p, ...parsedData.skills])));
      if (parsedData.experience) setExperience(parsedData.experience);
      if (parsedData.education) setEducation(parsedData.education);
      if (parsedData.projects) setProjects(parsedData.projects);
      if (parsedData.certifications) setCertifications(parsedData.certifications);

      showNotification("Resume parsed successfully! Review auto-filled details below.", "success");
    } catch (error) {
      console.error("Upload/Parsing failed:", error);
      showNotification("AI parsing was unable to read this file. Please fill fields manually.", "error");
    } finally {
      setIsParsing(false);
      e.target.value = null;
    }
  };

  // S3 Profile Picture Upload
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showNotification("Please select a valid image file (JPG, PNG, WebP).", "error");
      return;
    }

    setUploadingImage(true);
    try {
      const storedString = localStorage.getItem("userInfo");
      if (!storedString) throw new Error("Not logged in");
      const { token, id, userId } = JSON.parse(storedString);
      const uid = id || userId;

      const { data } = await axios.post(
        `${API_BASE_URL}/user/${uid}/profile-picture/upload-url`,
        { fileType: file.type },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (window.__TAURI__) {
        const arrayBuffer = await file.arrayBuffer();
        await tauriFetch(data.uploadUrl, {
          method: "PUT",
          body: new Uint8Array(arrayBuffer),
          headers: { "Content-Type": file.type },
        });
      } else {
        await axios.put(data.uploadUrl, file, {
          headers: { "Content-Type": file.type },
        });
      }

      setProfile((prev) => ({ ...prev, profilePicture: data.publicUrl }));
      showNotification("Profile avatar updated!", "success");
    } catch (error) {
      console.error("Image upload failed:", error);
      showNotification("Failed to upload image. Please try again.", "error");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    if (name === "pincode") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 6);
      setProfile((prev) => ({ ...prev, pincode: digitsOnly }));
      if (digitsOnly && !/^\d{5,6}$/.test(digitsOnly)) {
        setPincodeError("PIN Code must be 5 to 6 numeric digits.");
      } else {
        setPincodeError("");
      }
      return;
    }
    setProfile((prev) => ({ ...prev, [name]: value }));
    if (name === "gender" && value.trim() !== "") {
      setGenderError(false);
    }
  };

  // Skill Handlers
  const handleAddSkill = (skillName) => {
    const cleaned = String(skillName || "").trim();
    if (!cleaned) return;
    const exists = skills.some((s) => s.toLowerCase() === cleaned.toLowerCase());
    if (!exists) {
      setSkills((prev) => [...prev, cleaned]);
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  // Section Add Handlers
  const handleAddExperience = () => {
    const resolvedRole =
      expForm.role === "Other" ? expForm.customRole.trim() : expForm.role.trim();

    if (!expForm.company.trim() || !resolvedRole) {
      showNotification("Company name and Job Role are required.", "error");
      return;
    }
    if (!expForm.startDate) {
      showNotification("Please select a Start Date.", "error");
      return;
    }
    if (!expForm.isCurrent && !expForm.endDate) {
      showNotification("Please select an End Date or mark 'Currently working here'.", "error");
      return;
    }
    if (!expForm.isCurrent && expForm.endDate && expForm.startDate) {
      if (new Date(expForm.endDate) < new Date(expForm.startDate)) {
        showNotification("End Date cannot be earlier than Start Date.", "error");
        return;
      }
    }

    const entry = {
      company: expForm.company.trim(),
      role: resolvedRole,
      startDate: expForm.startDate,
      endDate: expForm.isCurrent ? "" : expForm.endDate,
      isCurrent: Boolean(expForm.isCurrent),
      duration: formatExperienceDuration({
        startDate: expForm.startDate,
        endDate: expForm.isCurrent ? "" : expForm.endDate,
        isCurrent: expForm.isCurrent,
      }),
      description: expForm.description.trim(),
    };

    setExperience((prev) => [...prev, entry]);
    setExpForm({
      company: "",
      role: "Software Developer",
      customRole: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      description: "",
    });
  };

  const handleAddEducation = () => {
    const resolvedDegree =
      eduForm.degree === "Other" ? eduForm.customDegree.trim() : eduForm.degree.trim();
    const resolvedSpec =
      eduForm.specialization === "Other"
        ? eduForm.customSpecialization.trim()
        : eduForm.specialization.trim();
    const inst = eduForm.institution.trim() || eduForm.university.trim();
    const univ = eduForm.university.trim() || eduForm.institution.trim();

    if (!eduForm.educationLevel || !resolvedDegree || !inst) {
      showNotification("Education Level, Degree / Course, and Institution / College Name are required.", "error");
      return;
    }

    if (
      !eduForm.currentlyStudying &&
      eduForm.started &&
      eduForm.ended &&
      Number(eduForm.ended) < Number(eduForm.started)
    ) {
      showNotification("End Year cannot be earlier than Start Year.", "error");
      return;
    }

    const entry = {
      educationLevel: eduForm.educationLevel,
      degree: resolvedDegree,
      specialization: resolvedSpec,
      institution: inst,
      university: univ,
      started: eduForm.started,
      ended: eduForm.currentlyStudying ? "Present" : eduForm.ended,
      currentlyStudying: Boolean(eduForm.currentlyStudying),
      CGPA: eduForm.CGPA.trim(),
    };

    setEducation((prev) => [...prev, entry]);
    setEduForm({
      educationLevel: "Undergraduate",
      degree: "B.Tech",
      customDegree: "",
      specialization: "Computer Science & Engineering",
      customSpecialization: "",
      institution: "",
      university: "",
      started: "",
      ended: "",
      currentlyStudying: false,
      CGPA: "",
    });
  };

  const handleAddProject = () => {
    if (!projForm.title.trim()) {
      showNotification("Project title is required.", "error");
      return;
    }
    if (projForm.link && !isValidHttpUrl(projForm.link)) {
      showNotification("Please enter a valid Project URL.", "error");
      return;
    }
    setProjects((prev) => [
      ...prev,
      {
        ...projForm,
        title: projForm.title.trim(),
        link: normalizeUrlValue(projForm.link),
      },
    ]);
    setProjForm({ title: "", technologies: "", link: "", description: "" });
  };

  const handleAddCert = () => {
    if (!certForm.name.trim()) {
      showNotification("Certification Name is required.", "error");
      return;
    }
    if (!certForm.issueDate) {
      showNotification("Please select an Issue Date.", "error");
      return;
    }
    if (certForm.issueDate && certForm.expirationDate) {
      if (new Date(certForm.expirationDate) < new Date(certForm.issueDate)) {
        showNotification("Expiration Date cannot be earlier than Issue Date.", "error");
        return;
      }
    }
    if (certForm.credentialUrl && !isValidHttpUrl(certForm.credentialUrl)) {
      showNotification("Please enter a valid Credential URL.", "error");
      return;
    }

    const normalizedUrl = normalizeUrlValue(certForm.credentialUrl);
    const issueYear = certForm.issueDate ? String(new Date(certForm.issueDate).getFullYear()) : "";

    setCertifications((prev) => [
      ...prev,
      {
        name: certForm.name.trim(),
        issuer: certForm.issuer.trim(),
        issueDate: certForm.issueDate,
        expirationDate: certForm.expirationDate || "",
        credentialId: certForm.credentialId.trim(),
        credentialUrl: normalizedUrl,
        link: normalizedUrl,
        year: issueYear,
      },
    ]);
    setCertForm({
      name: "",
      issuer: "",
      issueDate: "",
      expirationDate: "",
      credentialId: "",
      credentialUrl: "",
    });
  };

  const handleAddLink = () => {
    if (!linkForm.platform || !linkForm.url.trim()) {
      showNotification("Platform and URL are required.", "error");
      return;
    }
    if (!isValidHttpUrl(linkForm.url)) {
      showNotification("Please enter a valid URL starting with https:// or http://.", "error");
      return;
    }
    setExtraLinks((prev) => [
      ...prev,
      { platform: linkForm.platform, url: normalizeUrlValue(linkForm.url) },
    ]);
    setLinkForm({ platform: "Behance", url: "" });
  };

  // Theme Switching Handler adhering to RULE[user_global]
  const handleThemeChange = (mode) => {
    setTheme(mode);
    showNotification(`Theme set to ${mode.charAt(0).toUpperCase() + mode.slice(1)}.`);
  };

  // Combined portfolioLinks builder for validation & saving
  const buildCombinedLinks = () => {
    const combined = [];
    DEFAULT_PORTFOLIO_PLATFORMS.forEach(({ key }) => {
      const val = defaultLinks[key]?.trim();
      if (val) {
        combined.push({ platform: key, url: normalizeUrlValue(val) });
      }
    });
    extraLinks.forEach((item) => {
      if (item?.url?.trim()) {
        combined.push({ platform: item.platform || "Other", url: normalizeUrlValue(item.url) });
      }
    });
    return combined;
  };

  // Main Save Submission
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!profile.gender || profile.gender.trim() === "") {
      setGenderError(true);
      setActiveTab("personal");
      showNotification("Please select your Gender before saving.", "error");
      return;
    }

    if (profile.pincode && !/^\d{5,6}$/.test(profile.pincode.trim())) {
      setPincodeError("PIN Code must be 5 to 6 numeric digits.");
      setActiveTab("personal");
      showNotification("Please enter a valid 5 or 6 digit PIN Code.", "error");
      return;
    }

    // Validate URLs in My Links
    for (const { key, label } of DEFAULT_PORTFOLIO_PLATFORMS) {
      const val = defaultLinks[key]?.trim();
      if (val && !isValidHttpUrl(val)) {
        setActiveTab("links");
        showNotification(`Please enter a valid URL for ${label}.`, "error");
        return;
      }
    }

    setSaving(true);
    try {
      const storedUser = JSON.parse(localStorage.getItem("userInfo"));
      const userId = storedUser.id || storedUser.userId;

      const combinedLinks = buildCombinedLinks();

      const payload = {
        ...profile,
        skills,
        experience,
        education,
        projects,
        certifications,
        portfolioLinks: combinedLinks,
      };

      const { data } = await axios.patch(
        `${API_BASE_URL}/user/${userId}`,
        payload,
        { headers: { Authorization: `Bearer ${storedUser.token}` } }
      );

      syncProfileCompletionToStorage(data);
      localStorage.setItem(
        "userInfo",
        JSON.stringify({
          ...storedUser,
          ...data,
          profileCompletion: data.profileCompletion,
          isVerifiedStatus: data.isVerifiedStatus,
          isProfileComplete: data.isProfileComplete,
        })
      );

      showNotification("Profile saved successfully!", "success");
      setTimeout(() => navigate("/profile"), 800);
    } catch (error) {
      console.error("Update failed:", error);
      showNotification(
        error.response?.data?.message || "Failed to save changes. Please try again.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: "personal", label: "Personal Info", icon: User },
    { id: "skills", label: "Skills", icon: Award },
    { id: "experience", label: "Work Experience", icon: Briefcase },
    { id: "education", label: "Education", icon: GraduationCap },
    { id: "projects", label: "Projects", icon: Code2 },
    { id: "certs", label: "Certifications", icon: FileText },
    { id: "links", label: "My Links", icon: Globe },
    { id: "privacy", label: "Settings", icon: Sliders },
  ];

  // Live profile completion calculation based on unsaved form edits
  const liveAudit = calculateProfileCompletion({
    ...profile,
    skills,
    experience,
    education,
    projects,
    certifications,
    portfolioLinks: buildCombinedLinks(),
  });

  // Reusable Form Input Classes
  const inputClass =
    "w-full rounded-xl bg-[var(--theme-surface-elevated)] border border-[var(--theme-border)] text-[var(--theme-text)] placeholder:[var(--theme-input-placeholder)] focus:outline-none focus:border-[var(--theme-border-silver)] focus:ring-1 focus:ring-[var(--theme-border-silver)] py-2.5 px-3.5 text-xs sm:text-sm transition-all";
  const labelClass = "block text-xs font-semibold text-[var(--theme-text)] mb-1.5";

  if (loading) {
    return (
      <CandidateLayout
        activeTab="settings"
        title="Profile & Account Settings"
        breadcrumbs={[{ label: "Profile", path: "/profile" }, { label: "Settings" }]}
      >
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[var(--theme-surface-elevated)] border border-[var(--theme-border)] flex items-center justify-center shadow-xs">
            <Loader2 className="animate-spin text-[var(--theme-accent-silver)]" size={28} />
          </div>
          <span className="text-xs text-[var(--theme-text-muted)] font-mono">Loading profile editor...</span>
        </div>
      </CandidateLayout>
    );
  }

  return (
    <CandidateLayout
      activeTab="settings"
      title="Profile & Account Settings"
      breadcrumbs={[{ label: "Profile", path: "/profile" }, { label: "Settings" }]}
    >
      <div className="pb-16 selection:bg-[var(--theme-text)] selection:text-[var(--theme-bg)] max-w-5xl mx-auto">
        {/* Status Notification Toast */}
        {statusMessage && (
          <div
            className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-2xl backdrop-blur-md text-xs sm:text-sm font-bold border transition-all animate-in fade-in slide-in-from-bottom-4 duration-200 ${
              statusMessage.type === "error"
                ? "bg-rose-950 text-rose-100 border-rose-800"
                : "bg-[var(--theme-text)] text-[var(--theme-bg)] border-[var(--theme-border)]"
            }`}
          >
            {statusMessage.type === "error" ? (
              <AlertTriangle size={18} className="text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            )}
            <span>{statusMessage.msg}</span>
          </div>
        )}

        {/* ─── AI RESUME AUTO-FILL BANNER ─────────────────────────────────── */}
        <div className="mb-6 p-5 sm:p-6 rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden shadow-xs">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-[var(--theme-surface-elevated)] border border-[var(--theme-border)] text-[var(--theme-accent-silver)] flex items-center justify-center shrink-0">
              <Sparkles size={22} className="animate-pulse" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[var(--theme-text)] flex items-center gap-2">
                <span>AI Resume Auto-Extract</span>
                <span className="px-2 py-0.5 rounded-md bg-[var(--theme-surface-elevated)] border border-[var(--theme-border)] text-[10px] font-mono text-[var(--theme-accent-silver)]">
                  Gemini Flash
                </span>
              </h2>
              <p className="text-xs text-[var(--theme-text-muted)] mt-0.5 max-w-xl">
                Upload your latest resume to fill in your work history, education, skills, and projects automatically.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 w-full md:w-auto">
            <label
              className={`flex-1 md:flex-initial px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                isParsing
                  ? "bg-[var(--theme-surface-elevated)] text-[var(--theme-text-muted)] border border-[var(--theme-border)] cursor-not-allowed"
                  : "bg-[var(--theme-primary-btn-bg)] text-[var(--theme-primary-btn-text)] hover:opacity-90 shadow-xs"
              }`}
            >
              {isParsing ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Parsing Document...</span>
                </>
              ) : (
                <>
                  <Upload size={15} />
                  <span>Upload & Auto-Fill</span>
                </>
              )}
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeUpload}
                disabled={isParsing}
                className="hidden"
              />
            </label>

            <Link
              to="/resume-builder"
              className="px-4 py-2.5 rounded-xl bg-[var(--theme-surface-elevated)] hover:bg-[var(--theme-surface-hover)] text-[var(--theme-text)] border border-[var(--theme-border)] text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <FileCode size={15} />
              <span className="hidden sm:inline">ATS Builder</span>
            </Link>
          </div>
        </div>

        {/* ─── TAB NAVIGATION BAR ────────────────────────────────────────── */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2.5 mb-6 scrollbar-none border-b border-[var(--theme-border)]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? "bg-[var(--theme-surface-elevated)] text-[var(--theme-text)] border border-[var(--theme-border-silver)] shadow-xs"
                    : "text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] hover:bg-[var(--theme-surface-hover)] border border-transparent"
                }`}
              >
                <Icon size={14} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ─── TAB CONTENT PANELS ───────────────────────────────────────── */}
        <div className="bg-[var(--theme-surface)] rounded-2xl border border-[var(--theme-border)] p-5 sm:p-7 space-y-6 shadow-xs">
          
          {/* Live Profile Completion Bar */}
          <div className="p-4 rounded-xl bg-[var(--theme-surface-elevated)]/50 border border-[var(--theme-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[var(--theme-text)]">
                  Profile Completion: {liveAudit.score}%
                </span>
                {liveAudit.isVerifiedStatus ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                    <CheckCircle2 size={11} /> Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 text-[10px] font-semibold">
                    Needs 70% to apply
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[var(--theme-text-muted)]">
                {liveAudit.canApply
                  ? "Your profile meets the minimum completion requirement to apply for jobs."
                  : PROFILE_COMPLETION_ERROR}
              </p>
            </div>
            <div className="w-full sm:w-44 h-2 rounded-full bg-[var(--theme-surface)] border border-[var(--theme-border)] overflow-hidden shrink-0">
              <div
                className={`h-full transition-all duration-300 ${
                  liveAudit.canApply ? "bg-emerald-500" : "bg-[var(--theme-gold)]"
                }`}
                style={{ width: `${liveAudit.score}%` }}
              />
            </div>
          </div>

          {/* TAB 1: PERSONAL INFO */}
          {activeTab === "personal" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-[var(--theme-text)]">Personal Information</h3>
                <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                  Update your basic details, city, and contact information for employers.
                </p>
              </div>

              {/* Avatar Upload */}
              <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl bg-[var(--theme-surface-elevated)]/40 border border-[var(--theme-border)]">
                <div className="relative group shrink-0">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-[var(--theme-surface)] border border-[var(--theme-border-silver)] flex items-center justify-center">
                    {profile.profilePicture ? (
                      <img
                        src={profile.profilePicture}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User size={30} className="text-[var(--theme-text-muted)]" />
                    )}
                  </div>
                  {uploadingImage && (
                    <div className="absolute inset-0 bg-black/60 rounded-xl flex items-center justify-center">
                      <Loader2 size={20} className="animate-spin text-white" />
                    </div>
                  )}
                  <label
                    htmlFor="avatar-upload"
                    className="absolute -bottom-1 -right-1 p-1.5 rounded-lg bg-[var(--theme-text)] text-[var(--theme-bg)] cursor-pointer shadow-md hover:opacity-90 transition-opacity"
                    title="Change profile avatar"
                  >
                    <Camera size={13} />
                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="min-w-0 flex-1 text-center sm:text-left">
                  <h4 className="text-sm font-bold text-[var(--theme-text)]">Profile Photo</h4>
                  <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                    Recommended: 400x400 JPG, PNG or WebP. Stored in high-resolution cloud storage.
                  </p>
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>
                    Full Name <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleProfileChange}
                    placeholder="Adarsh Sharma"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Email Address <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    placeholder="adarsh@jobone.com"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={profile.phone}
                    onChange={handleProfileChange}
                    placeholder="+91 9876543210"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Gender <span className="text-red-400">*</span>
                  </label>
                  <select
                    name="gender"
                    value={profile.gender}
                    onChange={handleProfileChange}
                    className={`${inputClass} ${genderError ? "border-red-500/80 focus:border-red-500" : ""}`}
                    required
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                  {genderError && (
                    <p className="text-[11px] text-red-400 mt-1 font-medium">
                      Please select your gender.
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>
                    Job Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={profile.title}
                    onChange={handleProfileChange}
                    placeholder="Full Stack Developer • React & Node.js"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Candidate City
                  </label>
                  <LocationDropdown
                    id="candidate-city-input"
                    ariaLabel="Candidate City"
                    value={profile.city}
                    onChange={(val) => setProfile((prev) => ({ ...prev, city: val }))}
                    options={POPULAR_CITIES}
                    placeholder="Select or type your current city (e.g. Pune)"
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    PIN Code
                  </label>
                  <input
                    type="text"
                    name="pincode"
                    inputMode="numeric"
                    maxLength={6}
                    value={profile.pincode}
                    onChange={handleProfileChange}
                    onKeyDown={(e) => {
                      if (e.ctrlKey || e.metaKey || e.altKey) return;
                      const ok = ["Backspace", "Delete", "Tab", "Escape", "Enter", "ArrowLeft", "ArrowRight", "Home", "End"];
                      if (!ok.includes(e.key) && !/^\d$/.test(e.key)) {
                        e.preventDefault();
                        setPincodeError("PIN Code must contain numbers only.");
                      }
                    }}
                    placeholder="e.g. 560001"
                    className={`${inputClass} ${pincodeError ? "border-red-500/80" : ""}`}
                  />
                  {pincodeError && (
                    <p className="text-[11px] text-red-400 mt-1 font-medium">{pincodeError}</p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>
                    Target Location
                  </label>
                  <LocationDropdown
                    id="target-location-input"
                    ariaLabel="Target Location"
                    value={profile.location}
                    onChange={(val) => setProfile((prev) => ({ ...prev, location: val }))}
                    options={TARGET_LOCATION_OPTIONS}
                    placeholder="Select preferred work city or Remote"
                  />
                </div>
              </div>

              {/* Bio / Summary */}
              <div>
                <label className={labelClass}>
                  Profile Summary
                </label>
                <textarea
                  name="description"
                  rows={4}
                  value={profile.description}
                  onChange={handleProfileChange}
                  placeholder="Write a short summary of your background, top skills, and the kind of role you are looking for..."
                  className={`${inputClass} resize-y min-h-[100px] leading-relaxed`}
                />
              </div>
            </div>
          )}

          {/* TAB 2: SKILLS */}
          {activeTab === "skills" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-[var(--theme-text)]">Skills</h3>
                <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                  Search and select your skills from categories below or add a custom skill.
                </p>
              </div>

              <SkillSelector
                selectedSkills={skills}
                onAddSkill={handleAddSkill}
                onRemoveSkill={handleRemoveSkill}
              />
            </div>
          )}

          {/* TAB 3: WORK EXPERIENCE */}
          {activeTab === "experience" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-[var(--theme-text)]">Work Experience</h3>
                <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                  Add your past jobs, internships, and work dates.
                </p>
              </div>

              {/* Add Experience Form */}
              <div className="p-5 rounded-xl bg-[var(--theme-surface-elevated)]/30 border border-[var(--theme-border)] space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--theme-accent-silver)]">
                  + Add Work Experience
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelClass}>Company Name *</label>
                    <input
                      type="text"
                      value={expForm.company}
                      onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
                      placeholder="e.g. Acme Tech, Infosys, Startup"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Job Role *</label>
                    <select
                      value={expForm.role}
                      onChange={(e) => setExpForm({ ...expForm, role: e.target.value })}
                      className={inputClass}
                    >
                      {JOB_ROLE_OPTIONS.map((roleOpt) => (
                        <option key={roleOpt} value={roleOpt}>
                          {roleOpt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {expForm.role === "Other" && (
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Enter Your Job Role *</label>
                      <input
                        type="text"
                        value={expForm.customRole}
                        onChange={(e) => setExpForm({ ...expForm, customRole: e.target.value })}
                        placeholder="e.g. Embedded Systems Engineer"
                        className={inputClass}
                      />
                    </div>
                  )}

                  <div>
                    <label className={labelClass}>Start Date *</label>
                    <div className="relative">
                      <input
                        type="date"
                        value={expForm.startDate}
                        max={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setExpForm({ ...expForm, startDate: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      End Date {!expForm.isCurrent && "*"}
                    </label>
                    {expForm.isCurrent ? (
                      <div className="px-3.5 py-2.5 rounded-xl bg-[var(--theme-surface)] border border-[var(--theme-border)] text-xs font-semibold text-emerald-400">
                        Present (Currently working here)
                      </div>
                    ) : (
                      <input
                        type="date"
                        value={expForm.endDate}
                        min={expForm.startDate || undefined}
                        max={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setExpForm({ ...expForm, endDate: e.target.value })}
                        className={inputClass}
                      />
                    )}
                  </div>

                  <div className="sm:col-span-2 flex items-center gap-2.5 pt-1">
                    <input
                      id="exp-currently-working"
                      type="checkbox"
                      checked={expForm.isCurrent}
                      onChange={(e) =>
                        setExpForm({
                          ...expForm,
                          isCurrent: e.target.checked,
                          endDate: e.target.checked ? "" : expForm.endDate,
                        })
                      }
                      className="w-4 h-4 rounded accent-[var(--theme-gold)] cursor-pointer"
                    />
                    <label
                      htmlFor="exp-currently-working"
                      className="text-xs font-semibold text-[var(--theme-text)] cursor-pointer"
                    >
                      Currently working here
                    </label>
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Key Responsibilities & Impact</label>
                    <textarea
                      rows={3}
                      value={expForm.description}
                      onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                      placeholder="Describe what you worked on and your main achievements..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddExperience}
                  className="px-4 py-2 rounded-xl bg-[var(--theme-primary-btn-bg)] text-[var(--theme-primary-btn-text)] font-semibold text-xs flex items-center gap-1.5 hover:opacity-90 shadow-xs transition-opacity cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Add Experience</span>
                </button>
              </div>

              {/* Existing List */}
              <div className="space-y-3">
                {experience.map((exp, idx) => {
                  const dateLabel = formatExperienceDuration(exp);
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[var(--theme-surface-elevated)]/50 border border-[var(--theme-border)] flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-bold text-[var(--theme-text)]">{exp.role}</h4>
                        <p className="text-xs text-[var(--theme-text-muted)] font-medium">
                          {exp.company} {dateLabel ? `• ${dateLabel}` : ""}
                        </p>
                        {exp.description && (
                          <p className="text-xs text-[var(--theme-text-muted)] mt-1.5 leading-relaxed whitespace-pre-line">
                            {exp.description}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setExperience(experience.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-lg text-[var(--theme-text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: EDUCATION */}
          {activeTab === "education" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-[var(--theme-text)]">Education</h3>
                <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                  Add your school, diploma, or university degrees.
                </p>
              </div>

              {/* Add Education Form */}
              <div className="p-5 rounded-xl bg-[var(--theme-surface-elevated)]/30 border border-[var(--theme-border)] space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--theme-accent-silver)]">
                  + Add Education
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelClass}>Education Level *</label>
                    <select
                      value={eduForm.educationLevel}
                      onChange={(e) => {
                        const nextLevel = e.target.value;
                        const nextDegrees = getDegreesForLevel(nextLevel);
                        const nextDegree = nextDegrees[0] || "Other";
                        const nextSpecs = getSpecializationsForDegree(nextDegree);
                        setEduForm({
                          ...eduForm,
                          educationLevel: nextLevel,
                          degree: nextDegree,
                          customDegree: "",
                          specialization: nextSpecs[0] || "Other",
                          customSpecialization: "",
                        });
                      }}
                      className={inputClass}
                    >
                      {EDUCATION_LEVELS.map((lvl) => (
                        <option key={lvl} value={lvl}>
                          {lvl}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Degree / Course *</label>
                    <select
                      value={eduForm.degree}
                      onChange={(e) => {
                        const nextDegree = e.target.value;
                        const nextSpecs = getSpecializationsForDegree(nextDegree);
                        setEduForm({
                          ...eduForm,
                          degree: nextDegree,
                          customDegree: "",
                          specialization: nextSpecs[0] || "Other",
                          customSpecialization: "",
                        });
                      }}
                      className={inputClass}
                    >
                      {getDegreesForLevel(eduForm.educationLevel).map((deg) => (
                        <option key={deg} value={deg}>
                          {deg}
                        </option>
                      ))}
                    </select>
                  </div>

                  {eduForm.degree === "Other" && (
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Enter Custom Degree / Course *</label>
                      <input
                        type="text"
                        value={eduForm.customDegree}
                        onChange={(e) => setEduForm({ ...eduForm, customDegree: e.target.value })}
                        placeholder="e.g. Bachelor of Architecture"
                        className={inputClass}
                      />
                    </div>
                  )}

                  <div>
                    <label className={labelClass}>Specialization</label>
                    <select
                      value={eduForm.specialization}
                      onChange={(e) =>
                        setEduForm({
                          ...eduForm,
                          specialization: e.target.value,
                          customSpecialization: "",
                        })
                      }
                      className={inputClass}
                    >
                      {getSpecializationsForDegree(eduForm.degree).map((spec) => (
                        <option key={spec} value={spec}>
                          {spec}
                        </option>
                      ))}
                    </select>
                  </div>

                  {eduForm.specialization === "Other" ? (
                    <div>
                      <label className={labelClass}>Enter Custom Specialization</label>
                      <input
                        type="text"
                        value={eduForm.customSpecialization}
                        onChange={(e) =>
                          setEduForm({ ...eduForm, customSpecialization: e.target.value })
                        }
                        placeholder="e.g. Robotics"
                        className={inputClass}
                      />
                    </div>
                  ) : (
                    <div>
                      <label className={labelClass}>CGPA / Percentage</label>
                      <input
                        type="text"
                        value={eduForm.CGPA}
                        onChange={(e) => setEduForm({ ...eduForm, CGPA: e.target.value })}
                        placeholder="e.g. 8.75 / 10.0 or 85%"
                        className={inputClass}
                      />
                    </div>
                  )}

                  <div>
                    <label className={labelClass}>Institution / College Name *</label>
                    <input
                      type="text"
                      value={eduForm.institution}
                      onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                      placeholder="e.g. Pune Institute of Technology"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>University / Board</label>
                    <input
                      type="text"
                      value={eduForm.university}
                      onChange={(e) => setEduForm({ ...eduForm, university: e.target.value })}
                      placeholder="e.g. Savitribai Phule Pune University / CBSE"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Start Year</label>
                    <select
                      value={eduForm.started}
                      onChange={(e) => setEduForm({ ...eduForm, started: e.target.value })}
                      className={inputClass}
                    >
                      <option value="">Select Start Year</option>
                      {YEAR_OPTIONS.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>End Year</label>
                    {eduForm.currentlyStudying ? (
                      <div className="px-3.5 py-2.5 rounded-xl bg-[var(--theme-surface)] border border-[var(--theme-border)] text-xs font-semibold text-emerald-400">
                        Present (Currently Studying)
                      </div>
                    ) : (
                      <select
                        value={eduForm.ended}
                        onChange={(e) => setEduForm({ ...eduForm, ended: e.target.value })}
                        className={inputClass}
                      >
                        <option value="">Select End Year</option>
                        {YEAR_OPTIONS.map((yr) => (
                          <option key={yr} value={yr}>
                            {yr}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="sm:col-span-2 flex items-center gap-2.5 pt-1">
                    <input
                      id="edu-currently-studying"
                      type="checkbox"
                      checked={eduForm.currentlyStudying}
                      onChange={(e) =>
                        setEduForm({
                          ...eduForm,
                          currentlyStudying: e.target.checked,
                          ended: e.target.checked ? "" : eduForm.ended,
                        })
                      }
                      className="w-4 h-4 rounded accent-[var(--theme-gold)] cursor-pointer"
                    />
                    <label
                      htmlFor="edu-currently-studying"
                      className="text-xs font-semibold text-[var(--theme-text)] cursor-pointer"
                    >
                      Currently Studying
                    </label>
                  </div>

                  {eduForm.specialization === "Other" && (
                    <div className="sm:col-span-2">
                      <label className={labelClass}>CGPA / Percentage</label>
                      <input
                        type="text"
                        value={eduForm.CGPA}
                        onChange={(e) => setEduForm({ ...eduForm, CGPA: e.target.value })}
                        placeholder="e.g. 8.75 / 10.0 or 85%"
                        className={inputClass}
                      />
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleAddEducation}
                  className="px-4 py-2 rounded-xl bg-[var(--theme-primary-btn-bg)] text-[var(--theme-primary-btn-text)] font-semibold text-xs flex items-center gap-1.5 hover:opacity-90 shadow-xs transition-opacity cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Add Education</span>
                </button>
              </div>

              {/* Existing List */}
              <div className="space-y-3">
                {education.map((edu, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[var(--theme-surface-elevated)]/50 border border-[var(--theme-border)] flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-bold text-[var(--theme-text)]">
                          {edu.degree}
                          {edu.specialization ? ` — ${edu.specialization}` : ""}
                        </h4>
                        {edu.educationLevel && (
                          <span className="px-2 py-0.5 rounded-md bg-[var(--theme-surface)] border border-[var(--theme-border)] text-[10px] font-medium text-[var(--theme-text-muted)]">
                            {edu.educationLevel}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--theme-text-muted)] font-medium mt-0.5">
                        {edu.institution || edu.university}
                        {edu.institution && edu.university && edu.institution !== edu.university
                          ? ` (${edu.university})`
                          : ""}
                        {edu.started || edu.ended || edu.currentlyStudying
                          ? ` • ${edu.started || ""} – ${
                              edu.currentlyStudying ? "Present" : edu.ended || ""
                            }`
                          : ""}
                      </p>
                      {edu.CGPA && (
                        <p className="text-xs font-mono text-[var(--theme-accent-silver)] mt-1">
                          Score: {edu.CGPA}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setEducation(education.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded-lg text-[var(--theme-text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: PROJECTS */}
          {activeTab === "projects" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-[var(--theme-text)]">Showcase Projects</h3>
                <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                  Highlight live products, open-source repos, or portfolio prototypes.
                </p>
              </div>

              {/* Add Project Form */}
              <div className="p-5 rounded-xl bg-[var(--theme-surface-elevated)]/30 border border-[var(--theme-border)] space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--theme-accent-silver)]">
                  + Add Project Showcase
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelClass}>Project Title *</label>
                    <input
                      type="text"
                      value={projForm.title}
                      onChange={(e) => setProjForm({ ...projForm, title: e.target.value })}
                      placeholder="e.g. AI-Powered ATS Pipeline"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Technologies Used</label>
                    <input
                      type="text"
                      value={projForm.technologies}
                      onChange={(e) => setProjForm({ ...projForm, technologies: e.target.value })}
                      placeholder="e.g. React, Node.js, AWS S3, Tailwind"
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Live URL or GitHub Link</label>
                    <input
                      type="url"
                      value={projForm.link}
                      onChange={(e) => setProjForm({ ...projForm, link: e.target.value })}
                      placeholder="https://github.com/..."
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Project Description</label>
                    <textarea
                      rows={3}
                      value={projForm.description}
                      onChange={(e) => setProjForm({ ...projForm, description: e.target.value })}
                      placeholder="Built real-time resume parsing engine with 99% accuracy..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddProject}
                  className="px-4 py-2 rounded-xl bg-[var(--theme-primary-btn-bg)] text-[var(--theme-primary-btn-text)] font-semibold text-xs flex items-center gap-1.5 hover:opacity-90 shadow-xs transition-opacity"
                >
                  <Plus size={14} />
                  <span>Add Project</span>
                </button>
              </div>

              {/* Existing List */}
              <div className="space-y-3">
                {projects.map((proj, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-[var(--theme-surface-elevated)]/50 border border-[var(--theme-border)] flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-[var(--theme-text)]">{proj.title}</h4>
                      {proj.technologies && (
                        <p className="text-xs font-mono text-[var(--theme-accent-silver)] mt-0.5">
                          {proj.technologies}
                        </p>
                      )}
                      {proj.description && (
                        <p className="text-xs text-[var(--theme-text-muted)] mt-1.5 leading-relaxed">
                          {proj.description}
                        </p>
                      )}
                      {proj.link && (
                        <a
                          href={proj.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] hover:underline mt-2 inline-block truncate max-w-sm"
                        >
                          {proj.link}
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setProjects(projects.filter((_, i) => i !== idx))}
                      className="p-1.5 rounded-lg text-[var(--theme-text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: CERTIFICATIONS */}
          {activeTab === "certs" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-[var(--theme-text)]">Certifications</h3>
                <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                  Add your certificates, licenses, and course completions.
                </p>
              </div>

              {/* Add Cert Form */}
              <div className="p-5 rounded-xl bg-[var(--theme-surface-elevated)]/30 border border-[var(--theme-border)] space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--theme-accent-silver)]">
                  + Add Certification
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelClass}>Certification Name *</label>
                    <input
                      type="text"
                      value={certForm.name}
                      onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
                      placeholder="e.g. AWS Solutions Architect"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Issuing Organization</label>
                    <input
                      type="text"
                      value={certForm.issuer}
                      onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                      placeholder="e.g. Amazon Web Services"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Issue Date *</label>
                    <input
                      type="date"
                      value={certForm.issueDate}
                      max={new Date().toISOString().split("T")[0]}
                      onChange={(e) => setCertForm({ ...certForm, issueDate: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Expiration Date (Optional)</label>
                    <input
                      type="date"
                      value={certForm.expirationDate}
                      min={certForm.issueDate || undefined}
                      onChange={(e) => setCertForm({ ...certForm, expirationDate: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Credential ID (Optional)</label>
                    <input
                      type="text"
                      value={certForm.credentialId}
                      onChange={(e) => setCertForm({ ...certForm, credentialId: e.target.value })}
                      placeholder="e.g. AWS-12345"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Credential URL (Optional)</label>
                    <input
                      type="url"
                      value={certForm.credentialUrl}
                      onChange={(e) => setCertForm({ ...certForm, credentialUrl: e.target.value })}
                      placeholder="https://..."
                      className={inputClass}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddCert}
                  className="px-4 py-2 rounded-xl bg-[var(--theme-primary-btn-bg)] text-[var(--theme-primary-btn-text)] font-semibold text-xs flex items-center gap-1.5 hover:opacity-90 shadow-xs transition-opacity cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Add Certification</span>
                </button>
              </div>

              {/* Existing List */}
              <div className="space-y-3">
                {certifications.map((cert, idx) => {
                  const issueDisplay = cert.issueDate ? formatMonthYear(cert.issueDate) : cert.year || "";
                  const expDisplay = cert.expirationDate ? formatMonthYear(cert.expirationDate) : "";
                  const certLink = cert.credentialUrl || cert.link;
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[var(--theme-surface-elevated)]/50 border border-[var(--theme-border)] flex items-start justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-bold text-[var(--theme-text)]">{cert.name}</h4>
                        <p className="text-xs text-[var(--theme-text-muted)] font-medium">
                          {cert.issuer}
                          {issueDisplay ? ` • Issued ${issueDisplay}` : ""}
                          {expDisplay ? ` • Expires ${expDisplay}` : ""}
                        </p>
                        {cert.credentialId && (
                          <p className="text-[11px] font-mono text-[var(--theme-text-muted)] mt-1">
                            ID: {cert.credentialId}
                          </p>
                        )}
                        {certLink && (
                          <a
                            href={certLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-[var(--theme-gold)] hover:underline mt-1"
                          >
                            View Certificate <ExternalLink size={11} />
                          </a>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setCertifications(certifications.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-lg text-[var(--theme-text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 7: MY LINKS */}
          {activeTab === "links" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-[var(--theme-text)]">My Links</h3>
                <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                  Add your LinkedIn, GitHub, portfolio website, and other profile links.
                </p>
              </div>

              {/* Required Default Platform Links */}
              <div className="p-5 rounded-xl bg-[var(--theme-surface-elevated)]/30 border border-[var(--theme-border)] space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--theme-accent-silver)]">
                  Main Profile Links
                </h4>

                <div className="space-y-3.5">
                  {DEFAULT_PORTFOLIO_PLATFORMS.map(({ key, label, placeholder }) => {
                    const PlatformIcon =
                      key === "LinkedIn" ? Linkedin : key === "GitHub" ? Github : Globe;
                    const value = defaultLinks[key] || "";
                    const hasUrlError = Boolean(value.trim()) && !isValidHttpUrl(value);
                    return (
                      <div key={key}>
                        <label className={labelClass}>
                          <span className="inline-flex items-center gap-1.5">
                            <PlatformIcon size={14} className="text-[var(--theme-gold)]" />
                            <span>{label}</span>
                          </span>
                        </label>
                        <input
                          type="url"
                          value={value}
                          onChange={(e) =>
                            setDefaultLinks((prev) => ({ ...prev, [key]: e.target.value }))
                          }
                          placeholder={placeholder}
                          className={`${inputClass} ${hasUrlError ? "border-red-500/80" : ""}`}
                        />
                        {hasUrlError && (
                          <p className="text-[11px] text-red-400 mt-1">
                            Please enter a valid web address (e.g., https://...).
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Add More Links */}
              <div className="p-5 rounded-xl bg-[var(--theme-surface-elevated)]/30 border border-[var(--theme-border)] space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--theme-accent-silver)]">
                  + Add More Links
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className={labelClass}>Platform *</label>
                    <select
                      value={linkForm.platform}
                      onChange={(e) => setLinkForm({ ...linkForm, platform: e.target.value })}
                      className={inputClass}
                    >
                      <option value="Behance">Behance</option>
                      <option value="Dribbble">Dribbble</option>
                      <option value="Stack Overflow">Stack Overflow</option>
                      <option value="Medium">Medium</option>
                      <option value="Twitter">Twitter / X</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Profile URL *</label>
                    <input
                      type="url"
                      value={linkForm.url}
                      onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })}
                      placeholder="https://..."
                      className={inputClass}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAddLink}
                  className="px-4 py-2 rounded-xl bg-[var(--theme-primary-btn-bg)] text-[var(--theme-primary-btn-text)] font-semibold text-xs flex items-center gap-1.5 hover:opacity-90 shadow-xs transition-opacity cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Add Link</span>
                </button>
              </div>

              {/* Additional Links List */}
              {extraLinks.length > 0 && (
                <div className="space-y-3">
                  {extraLinks.map((link, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[var(--theme-surface-elevated)]/50 border border-[var(--theme-border)] flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-bold text-[var(--theme-text)]">{link.platform}</h4>
                        <p className="text-xs text-[var(--theme-text-muted)] font-mono truncate">{link.url}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setExtraLinks(extraLinks.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-lg text-[var(--theme-text-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 8: SETTINGS */}
          {activeTab === "privacy" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-[var(--theme-text)]">Account & Theme Settings</h3>
                <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                  Choose your profile visibility and website display theme.
                </p>
              </div>

              {/* Theme Preference per RULE[user_global] */}
              <div className="p-5 rounded-xl bg-[var(--theme-surface-elevated)]/40 border border-[var(--theme-border)] space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--theme-text)]">
                  Appearance Theme
                </h4>
                <p className="text-xs text-[var(--theme-text-muted)]">
                  Choose between Dark, Light, or System Default mode.
                </p>
                <div className="grid grid-cols-3 gap-3 pt-2">
                  {[
                    { id: "dark", label: "Dark Theme", icon: Moon, desc: "Dark Background" },
                    { id: "light", label: "Light Theme", icon: Sun, desc: "Light Background" },
                    { id: "default", label: "System Default", icon: Laptop, desc: "Device Sync" },
                  ].map((t) => {
                    const Icon = t.icon;
                    const isSelected = theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleThemeChange(t.id)}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[var(--theme-surface)] border-[var(--theme-border-silver)] shadow-xs ring-1 ring-[var(--theme-border-silver)]"
                            : "bg-[var(--theme-surface)]/50 border-[var(--theme-border)] hover:border-[var(--theme-border-silver)]"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Icon size={16} className={isSelected ? "text-[var(--theme-text)]" : "text-[var(--theme-text-muted)]"} />
                          {isSelected && <Check size={14} className="text-emerald-400" />}
                        </div>
                        <p className="text-xs font-bold text-[var(--theme-text)]">{t.label}</p>
                        <p className="text-[10px] text-[var(--theme-text-muted)] mt-0.5">{t.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recruiter Visibility */}
              <div className="p-5 rounded-xl bg-[var(--theme-surface-elevated)]/40 border border-[var(--theme-border)] flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-[var(--theme-text)]">Recruiter Visibility</h4>
                  <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">
                    Allow employers and hiring managers to find your profile in candidate searches.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={profile.isPublic}
                    onChange={(e) => setProfile({ ...profile, isPublic: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-[var(--theme-surface-elevated)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--theme-text)] border border-[var(--theme-border)]"></div>
                </label>
              </div>
            </div>
          )}

        </div>

        {/* ─── STICKY BOTTOM SAVE BAR (Padded and strictly within workspace canvas) ──── */}
        <div className="sticky bottom-0 z-30 bg-[var(--theme-surface)]/95 backdrop-blur-md border border-[var(--theme-border)] rounded-2xl p-4 shadow-2xl mt-8">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="px-4 py-2 rounded-xl bg-[var(--theme-surface-elevated)] hover:bg-[var(--theme-surface-hover)] text-[var(--theme-text)] border border-[var(--theme-border)] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Cancel</span>
            </button>

            <div className="flex items-center gap-3">
              <span className="text-xs text-[var(--theme-text-muted)] hidden sm:inline">
                Changes will update your profile everywhere
              </span>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={saving}
                className="px-5 sm:px-6 py-2.5 rounded-xl bg-[var(--theme-primary-btn-bg)] text-[var(--theme-primary-btn-text)] text-xs sm:text-sm font-bold flex items-center gap-2 hover:opacity-90 shadow-md transition-all cursor-pointer disabled:opacity-60"
              >
                {saving ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Saving Changes...</span>
                  </>
                ) : (
                  <>
                    <Save size={15} />
                    <span>Save Profile</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </CandidateLayout>
  );
}
