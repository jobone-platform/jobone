import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { Loader2 } from "lucide-react";
import { API_BASE_URL } from "../config/api";
import { useAuth, useTheme } from "../routes/Context";
import { handlePostAuthRedirection } from "../utils/pendingActionHandler";

/**
 * Official Google Multi-colour "G" Vector Icon
 */
export function GoogleIcon({ className = "w-4 h-4 shrink-0" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}

/**
 * Reusable Divider for Authentication Forms
 */
export function AuthDivider({ text = "or continue with", className = "my-6" }) {
  return (
    <div className={`relative ${className} text-center select-none`}>
      <div className="absolute inset-0 flex items-center" aria-hidden="true">
        <div className="w-full border-t border-[var(--theme-border)]" />
      </div>
      <span className="relative px-3.5 bg-[var(--theme-bg)] text-[11px] font-semibold uppercase tracking-wider text-[var(--theme-text-subtle)]">
        {text}
      </span>
    </div>
  );
}

/**
 * Premium Google Authentication Component for JobOne
 *
 * Implements the official Google Identity Services credential flow.
 * - Extracts valid Google ID Token (JWT) directly via GoogleLogin credential response.
 * - Enforces zero CSS breakage / zero white box artifacts by respecting Google's internal layout.
 * - Seamlessly adapts to Dark, Light, and Default themes with gold hover accents.
 * - Fully responsive across mobile (320px+), tablet, and desktop viewports.
 *
 * @param {"candidate"|"employer"|"user"} role - Target identity portal
 * @param {"login"|"register"} mode - "login" -> "Sign in with Google", "register" -> "Sign up with Google"
 * @param {Function} [onSuccess] - Optional callback with payload data after successful login
 * @param {Function} [onError] - Optional callback with error string
 * @param {boolean} [disabled] - External disabled state
 * @param {string} [className] - Additional Tailwind classes
 */
export default function GoogleAuthButton({
  role = "candidate",
  mode = "login",
  onSuccess,
  onError,
  disabled = false,
  className = "",
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginUser, loginEmployer } = useAuth();
  const { resolvedTheme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [buttonWidth, setButtonWidth] = useState("340");

  const isEmployer = role === "employer";

  // Dynamic responsive width calculation fitting Google GSI boundaries (200px - 400px)
  useEffect(() => {
    const computeWidth = () => {
      const screenWidth = typeof window !== "undefined" ? window.innerWidth : 380;
      if (screenWidth < 360) {
        setButtonWidth("280");
      } else if (screenWidth < 420) {
        setButtonWidth("320");
      } else {
        setButtonWidth("350");
      }
    };

    computeWidth();
    window.addEventListener("resize", computeWidth);
    return () => window.removeEventListener("resize", computeWidth);
  }, []);

  // Handle successful Google Identity Services credential response
  const handleCredentialResponse = async (credentialResponse) => {
    if (isLoading || disabled) return;

    const idToken = credentialResponse?.credential;
    if (!idToken || typeof idToken !== "string" || idToken.trim().split(".").length !== 3) {
      if (onError) {
        onError("Google authentication did not provide a valid ID token credential. Please try again.");
      }
      return;
    }

    setIsLoading(true);
    if (onError) onError("");

    try {
      const endpoint = isEmployer
        ? `${API_BASE_URL}/employer/google-login`
        : `${API_BASE_URL}/user/google-login`;

      const { data } = await axios.post(endpoint, {
        idToken: idToken.trim(),
        token: idToken.trim(),
        credential: idToken.trim(),
      });

      if (isEmployer) {
        loginEmployer(data.token, data);
      } else {
        loginUser(data.token, data);
      }

      if (onSuccess) {
        onSuccess(data);
      } else {
        await handlePostAuthRedirection({
          role: isEmployer ? "employer" : "jobseeker",
          token: data.token,
          navigate,
          fallbackPath: isEmployer ? "/employerdashboard" : "/userdashboard",
          stateFromLocation: location.state,
        });
      }
    } catch (err) {
      console.error("Google Auth Backend Error:", err);
      const errorMsg =
        err.response?.data?.message ||
        "Google authentication failed. Please check your account and try again.";
      if (onError) {
        onError(errorMsg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Google popup errors or user cancellation
  const handleGoogleError = () => {
    setIsLoading(false);
    console.warn("Google Sign-In popup closed or failed.");
    if (onError) {
      onError("Google Sign-In was cancelled or failed to open. Please check popup permissions and try again.");
    }
  };

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (!googleClientId) {
    return (
      <div
        className={`w-full py-3 px-4 rounded-xl border border-dashed border-[var(--theme-border)] text-center text-xs text-[var(--theme-text-muted)] bg-[var(--theme-surface-elevated)] ${className}`}
      >
        Google authentication is currently unavailable (Client ID not configured).
      </div>
    );
  }

  return (
    <div className={`relative w-full flex flex-col items-center justify-center ${className}`}>
      {/* Outer Card: Gold-themed, perfectly centered, rounded corners */}
      <div
        className={`w-full max-w-[380px] p-1.5 sm:p-2 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-center bg-[var(--theme-surface-elevated)] border-[var(--theme-border)] hover:border-[var(--theme-gold)] shadow-xs hover:shadow-[0_0_20px_rgba(212,175,55,0.12)] ${
          disabled || isLoading ? "pointer-events-none opacity-60" : ""
        }`}
      >
        {isLoading ? (
          <div className="w-full py-2.5 px-4 rounded-xl flex items-center justify-center gap-2.5 text-xs font-semibold text-[var(--theme-text-muted)] animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin text-[var(--theme-gold)] shrink-0" />
            <span>Connecting to Google Workspace...</span>
          </div>
        ) : (
          <div className="w-full flex justify-center items-center overflow-hidden rounded-xl">
            <GoogleLogin
              onSuccess={handleCredentialResponse}
              onError={handleGoogleError}
              theme={resolvedTheme === "light" ? "outline" : "filled_black"}
              size="large"
              shape="rectangular"
              text={mode === "register" ? "signup_with" : "signin_with"}
              width={buttonWidth}
              logo_alignment="left"
              useOneTap={false}
            />
          </div>
        )}
      </div>
    </div>
  );
}
