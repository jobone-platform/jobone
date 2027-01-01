export const PHONE_DIGITS_ONLY_ERROR =
  "Please enter a valid phone number using digits only.";

/**
 * Maximum allowed digit length for the selected country code.
 */
export const getPhoneMaxLength = (countryCode = "+91") =>
  countryCode === "+91" ? 10 : 15;

/**
 * Filters a raw input string to numeric digits only and clamps to max length.
 * Reports whether any invalid (non-digit) characters were present.
 */
export const sanitizePhoneDigits = (rawValue, countryCode = "+91") => {
  const str = String(rawValue ?? "");
  const hasInvalidChars = /\D/.test(str);
  const digits = str.replace(/\D/g, "").slice(0, getPhoneMaxLength(countryCode));
  return { digits, hasInvalidChars };
};

/**
 * Prevents alphabetic and special characters during keyboard input
 * while preserving navigation, deletion, and clipboard shortcuts.
 */
export const handlePhoneKeyDown = (e, setPhoneError) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  const allowedKeys = [
    "Backspace",
    "Delete",
    "Tab",
    "Escape",
    "Enter",
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "Home",
    "End",
  ];
  if (allowedKeys.includes(e.key)) return;

  if (!/^\d$/.test(e.key)) {
    e.preventDefault();
    if (setPhoneError) {
      setPhoneError(PHONE_DIGITS_ONLY_ERROR);
    }
  }
};

/**
 * Handles clipboard paste into phone fields:
 * Rejects pastes containing alphabetic or special characters and informs the user,
 * while clamping valid numeric-only pastes to the maximum allowed digit length.
 */
export const handlePhonePaste = (
  e,
  { currentValue = "", countryCode = "+91", onValidDigits, setPhoneError }
) => {
  const pastedText = e.clipboardData?.getData("text") ?? "";
  if (!pastedText) return;

  if (/\D/.test(pastedText)) {
    e.preventDefault();
    if (setPhoneError) {
      setPhoneError(PHONE_DIGITS_ONLY_ERROR);
    }
    return;
  }

  e.preventDefault();
  const input = e.target;
  const start = input.selectionStart ?? currentValue.length;
  const end = input.selectionEnd ?? currentValue.length;
  const combined =
    currentValue.slice(0, start) + pastedText + currentValue.slice(end);
  const maxLen = getPhoneMaxLength(countryCode);
  const nextDigits = combined.replace(/\D/g, "").slice(0, maxLen);

  if (onValidDigits) onValidDigits(nextDigits);
  if (setPhoneError) setPhoneError("");
};

/**
 * Validates the phone number value prior to form submission.
 * Returns null if valid, or a user-friendly error message if invalid.
 */
export const validateClientPhone = (phone, countryCode = "+91") => {
  const value = String(phone ?? "").trim();
  if (!value) {
    return "Mobile phone number is required.";
  }

  if (!/^\d+$/.test(value)) {
    return PHONE_DIGITS_ONLY_ERROR;
  }

  if (countryCode === "+91") {
    if (value.length !== 10) {
      return `Indian mobile number must be exactly 10 digits. Entered: ${value.length} digit(s).`;
    }
    if (!/^[6-9]\d{9}$/.test(value)) {
      return "Invalid Indian mobile number. Mobile numbers must start with 6, 7, 8, or 9.";
    }
  } else if (value.length < 7 || value.length > 15) {
    return `Mobile number must be between 7 and 15 digits. Entered: ${value.length} digit(s).`;
  }

  return null;
};
