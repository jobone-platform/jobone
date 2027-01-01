import mongoose from "mongoose";
import {
  isValidStoredPhone,
  PHONE_DIGITS_ONLY_ERROR,
} from "../utils/validators.js";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: { type: String, required: true },
  phone: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    validate: {
      validator: (v) =>
        v === undefined ||
        v === null ||
        v === "" ||
        isValidStoredPhone(v, { allowPlaceholderPrefix: "G-" }),
      message: PHONE_DIGITS_ONLY_ERROR,
    },
  },
  isVerified: { type: Boolean, default: false },
  gender: {
    type: String,
    enum: ["Male", "Female", "Other", "Prefer not to say"],
  },
  skills: [String],

  // FACT: Added new portfolio Links array
  portfolioLinks: [
    {
      platform: { type: String }, // e.g., LinkedIn, GitHub, Personal Website, Behance
      url: { type: String },
    },
  ],

  experience: [
    {
      jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
      company: { type: String },
      role: { type: String },
      startDate: { type: String },
      endDate: { type: String },
      isCurrent: { type: Boolean, default: false },
      duration: { type: String },
      description: { type: String },
    },
  ],

  // FACT: Added new Projects array
  projects: [
    {
      title: { type: String },
      technologies: { type: String },
      link: { type: String },
      description: { type: String },
    },
  ],

  // FACT: Added new Certifications array
  certifications: [
    {
      name: { type: String },
      issuer: { type: String },
      issueDate: { type: String },
      expirationDate: { type: String },
      credentialId: { type: String },
      credentialUrl: { type: String },
      link: { type: String },
      date: { type: String },
      year: { type: String },
    },
  ],

  // FACT: Added Volunteering array
  volunteering: [
    {
      organization: { type: String },
      role: { type: String },
      duration: { type: String },
      description: { type: String },
    },
  ],

  isFrozen: { type: Boolean, default: false }, // The "freeze" toggle
  createdJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }],
  appliedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }],
  savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  isProfileComplete: { type: Boolean, default: false },
  profileCompletion: { type: Number, default: 0, min: 0, max: 100 },
  title: { type: String, trim: true, default: "" },
  location: { type: String, trim: true, default: "" }, // Target Location
  city: { type: String, trim: true, default: "" }, // Candidate City
  pincode: {
    type: String,
    trim: true,
    default: "",
    validate: {
      validator: (v) => v === undefined || v === null || v === "" || /^\d{5,6}$/.test(String(v).trim()),
      message: "PIN code must be 5 to 6 numeric digits.",
    },
  },
  isPublic: { type: Boolean, default: true },

  // FACT: resumeData now correctly holds the AI parsed fields INSIDE it
  resumeData: {
    name: String,
    phone: String,
    description: String,
    skills: [String],
    experience: [
      {
        role: String,
        company: String,
        duration: String,
        description: String,
      },
    ],
    education: [
      {
        degree: String,
        university: String,
        ended: String,
        CGPA: String,
      },
    ],
    projects: [
      {
        title: String,
        technologies: String,
        link: String,
        description: String,
      },
    ],
    certifications: [
      {
        name: String,
        issuer: String,
        date: String,
      },
    ],
    volunteering: [
      {
        organization: String,
        role: String,
        duration: String,
        description: String,
      },
    ],
  },

  // FACT: This will now store the AWS S3 Key (e.g. "resumes/123-abc.pdf")
  resumeFileKey: { type: String },
  resume: { type: String }, // Leaving this as-is for backward compatibility (external links)

  // FACT: Optional verification and credentials documents for Jobseekers
  documents: {
    tenthMarksheet: {
      key: { type: String, default: "" },
      name: { type: String, default: "" },
    },
    twelfthMarksheet: {
      key: { type: String, default: "" },
      name: { type: String, default: "" },
    },
    ugMarksheet: {
      key: { type: String, default: "" },
      name: { type: String, default: "" },
    },
    pgMarksheet: {
      key: { type: String, default: "" },
      name: { type: String, default: "" },
    },
    aadharCard: {
      key: { type: String, default: "" },
      name: { type: String, default: "" },
    },
    panCard: {
      key: { type: String, default: "" },
      name: { type: String, default: "" },
    },
    otherDocuments: {
      key: { type: String, default: "" },
      name: { type: String, default: "" },
    },
    medicalCertificate: {
      key: { type: String, default: "" },
      name: { type: String, default: "" },
    },
    salarySlips: {
      key: { type: String, default: "" },
      name: { type: String, default: "" },
    },
  },

  education: [
    {
      educationLevel: { type: String },
      degree: { type: String },
      specialization: { type: String },
      institution: { type: String },
      university: { type: String },
      started: { type: String },
      ended: { type: String },
      currentlyStudying: { type: Boolean, default: false },
      CGPA: { type: String },
    },
  ],
  description: { type: String },
  profilePicture: { type: String },
  employeeratings: [
    {
      jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
      rating: { type: Number, min: 1, max: 5 },
      review: { type: String },
    },
  ],
  employerrating: [
    {
      jobId: { type: mongoose.Schema.Types.ObjectId, ref: "Job" },
      rating: { type: Number, min: 1, max: 5 },
      review: { type: String },
    },
  ],
});

userSchema.index({ skills: 1 });
userSchema.index({ createdAt: -1 });

const User = mongoose.model("User", userSchema);

export default User;
