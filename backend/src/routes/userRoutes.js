import express from "express";
import { 
  createUser, loginUser, updateUser, userDetails, verifyUserOTP, resendUserOTP, cancelUserRegistration, googleLogin,
  getResumeUploadUrl, saveResumeKey, getViewableResumeUrl, getDownloadableResumeUrl, getProfilePicUploadUrl,
  forgotPasswordUser, resetPasswordUser,
  getJobseekerDocumentUploadUrl, saveJobseekerDocumentKey, getViewableJobseekerDocumentUrl, getDownloadableJobseekerDocumentUrl, deleteJobseekerDocument,
  toggleSaveJob, getSavedJobs
} from "../controllers/userControllers.js";
import { protectAny, protect } from "../middleware/authorization.js";

import { body } from "express-validator";
import { validatePhone } from "../utils/validators.js";

const router = express.Router();

const registerRules = [
  body("name", "Name is required and must be between 2 and 80 characters")
    .notEmpty()
    .trim()
    .isLength({ min: 2, max: 80 }),
  body("email", "A valid email address is required")
    .isEmail()
    .normalizeEmail(),
  body("password", "Password must be at least 6 characters long")
    .isLength({ min: 6 }),
  body("phone", "Phone number is required")
    .notEmpty()
    .trim()
    .custom((value, { req }) => {
      const check = validatePhone(value, req.body?.countryCode);
      if (!check.isValid) {
        throw new Error(check.message);
      }
      return true;
    }),
];

import { authLimiter, otpVerifyLimiter, otpResendLimiter } from "../middleware/rateLimiter.js";

// Auth & Profile
router.post("/register", authLimiter, registerRules, createUser);
router.post("/login", authLimiter, loginUser);
router.post("/verifyotp", otpVerifyLimiter, verifyUserOTP);
router.post("/resend-otp", otpResendLimiter, resendUserOTP);
router.post("/cancel-registration", cancelUserRegistration);
router.post("/google-login", authLimiter, googleLogin);
router.post("/save-job", protect, toggleSaveJob);
router.get("/saved-jobs", protect, getSavedJobs);
router.patch("/:id", protect, updateUser);
router.get("/:id", userDetails);
router.post("/forgot-password", otpResendLimiter, forgotPasswordUser);
router.post("/reset-password", otpVerifyLimiter, resetPasswordUser);

// FACT: New S3 Resume Endpoints
router.post("/:id/resume/upload-url", protect, getResumeUploadUrl);
router.post("/:id/profile-picture/upload-url", protect, getProfilePicUploadUrl);
router.post("/:id/resume/save-key", protect, saveResumeKey);
router.get("/:id/resume/view", protectAny, getViewableResumeUrl);
router.get("/:id/resume/download", protectAny, getDownloadableResumeUrl);

// FACT: Jobseeker Verification Documents Endpoints
router.post("/:id/document/upload-url", protect, getJobseekerDocumentUploadUrl);
router.post("/:id/document/save-key", protect, saveJobseekerDocumentKey);
router.get("/:id/document/view", protectAny, getViewableJobseekerDocumentUrl);
router.get("/:id/document/download", protectAny, getDownloadableJobseekerDocumentUrl);
router.delete("/:id/document", protect, deleteJobseekerDocument);

export default router;