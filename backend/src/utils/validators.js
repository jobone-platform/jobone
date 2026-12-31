import crypto from 'crypto';

/**
 * Shared validation utilities for JobOne Backend
 */

export const sanitizeString = (str) => {
  if (typeof str !== 'string') return '';
  return str.trim();
};

export const normalizeEmail = (email) => {
  if (!email || typeof email !== 'string') return '';
  return email.trim().toLowerCase();
};

export const generateSecureOTP = (length = 6) => {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length);
  return crypto.randomInt(min, max).toString();
};

export const isValidEmail = (email) => {
  if (!email || typeof email !== 'string') return false;
  const trimmed = normalizeEmail(email);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(trimmed) && trimmed.length <= 100;
};

export const validatePasswordStrength = (password) => {
  if (!password || typeof password !== 'string') {
    return { isValid: false, message: 'Password is required' };
  }
  if (password.trim().length < 6) {
    return { isValid: false, message: 'Password must be at least 6 characters long' };
  }
  if (password.length > 128) {
    return { isValid: false, message: 'Password cannot exceed 128 characters' };
  }
  return { isValid: true };
};

export const PHONE_DIGITS_ONLY_ERROR =
  'Please enter a valid phone number using digits only.';

const COUNTRY_CODE_REGEX = /^\+\d{1,4}$/;

export const validatePhone = (rawPhone, countryCode) => {
  if (rawPhone === undefined || rawPhone === null) {
    return { isValid: false, message: 'Phone number is required' };
  }
  if (typeof rawPhone !== 'string' && typeof rawPhone !== 'number') {
    return { isValid: false, message: PHONE_DIGITS_ONLY_ERROR };
  }

  const trimmed = String(rawPhone).trim();
  if (!trimmed) {
    return { isValid: false, message: 'Phone number is required' };
  }

  const hasExplicitCountryCode =
    countryCode !== undefined && countryCode !== null && String(countryCode).trim() !== '';
  let cCode = hasExplicitCountryCode ? String(countryCode).trim() : '+91';

  if (!COUNTRY_CODE_REGEX.test(cCode)) {
    return {
      isValid: false,
      message: PHONE_DIGITS_ONLY_ERROR,
    };
  }

  // Extract digits when number starts with a '+' country code prefix
  let digitsOnly = trimmed;
  if (digitsOnly.startsWith('+')) {
    if (digitsOnly.startsWith(cCode)) {
      digitsOnly = digitsOnly.slice(cCode.length).trim();
    } else if (!hasExplicitCountryCode) {
      const match = digitsOnly.match(/^(\+\d{1,4})\s*(.+)$/);
      if (match) {
        cCode = match[1];
        digitsOnly = match[2].trim();
      } else {
        return { isValid: false, message: PHONE_DIGITS_ONLY_ERROR };
      }
    } else {
      return { isValid: false, message: PHONE_DIGITS_ONLY_ERROR };
    }
  }

  // Strictly reject any alphabetic characters, spaces, hyphens, or special symbols
  if (!/^\d+$/.test(digitsOnly)) {
    return {
      isValid: false,
      message: PHONE_DIGITS_ONLY_ERROR,
    };
  }

  // Indian numbers: exactly 10 digits starting with 6, 7, 8, or 9
  if (cCode === '+91') {
    if (digitsOnly.length !== 10) {
      return {
        isValid: false,
        message: `Indian mobile number must be exactly 10 digits. Entered: ${digitsOnly.length} digits.`,
      };
    }
    if (!/^[6-9]\d{9}$/.test(digitsOnly)) {
      return {
        isValid: false,
        message: 'Invalid Indian mobile number. It must start with 6, 7, 8, or 9.',
      };
    }
  } else {
    // International numbers: 7 to 15 digits
    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      return {
        isValid: false,
        message: `Mobile number must be between 7 and 15 digits. Entered: ${digitsOnly.length} digits.`,
      };
    }
  }

  return {
    isValid: true,
    digits: digitsOnly,
    countryCode: cCode,
    formatted: `${cCode}${digitsOnly}`,
    rawDigits: digitsOnly,
  };
};

/**
 * Schema-level phone validator reusable across Mongoose models.
 * Rejects alphabetic characters and invalid formats before database writes.
 */
export const isValidStoredPhone = (value, { allowPlaceholderPrefix = null } = {}) => {
  if (!value || typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (
    allowPlaceholderPrefix &&
    new RegExp(`^${escapeRegex(allowPlaceholderPrefix)}\\d+$`).test(trimmed)
  ) {
    return true;
  }
  if (/^\+91[6-9]\d{9}$/.test(trimmed)) return true;
  if (/^\+(?!91)\d{1,4}\d{7,15}$/.test(trimmed)) return true;
  if (/^[6-9]\d{9}$/.test(trimmed)) return true;
  return false;
};

export const validateName = (name, fieldName = 'Name') => {
  if (!name || typeof name !== 'string') {
    return { isValid: false, message: `${fieldName} is required` };
  }
  const trimmed = name.trim();
  if (trimmed.length < 2) {
    return { isValid: false, message: `${fieldName} must be at least 2 characters long` };
  }
  if (trimmed.length > 80) {
    return { isValid: false, message: `${fieldName} cannot exceed 80 characters` };
  }
  if (/^[\d\s!@#$%^&*()_+=[\]{};:"\\|,.<>/?]+$/.test(trimmed)) {
    return { isValid: false, message: `${fieldName} must contain valid alphabetic characters` };
  }
  return { isValid: true, value: trimmed };
};

/**
 * Escapes regex characters to prevent ReDoS and regex injection attacks
 */
export const escapeRegex = (string) => {
  if (typeof string !== 'string') return '';
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * Validates, trims, and bounds search query input
 */
export const sanitizeSearchString = (str, maxLength = 80) => {
  if (typeof str !== 'string') return '';
  const cleaned = str.trim().slice(0, maxLength);
  return escapeRegex(cleaned);
};

/**
 * Bounds pagination parameters to safe defaults
 */
export const clampPagination = (page, limit, defaultLimit = 10, maxLimit = 50) => {
  const parsedPage = Math.max(parseInt(page, 10) || 1, 1);
  const rawLimit = parseInt(limit, 10) || defaultLimit;
  const parsedLimit = Math.min(Math.max(rawLimit, 1), maxLimit);
  const skip = (parsedPage - 1) * parsedLimit;
  return { page: parsedPage, limit: parsedLimit, skip };
};

export const validatePinCode = (rawPin) => {
  if (rawPin === undefined || rawPin === null || String(rawPin).trim() === '') {
    return { isValid: true, value: '' };
  }
  const trimmed = String(rawPin).trim();
  if (!/^\d+$/.test(trimmed)) {
    return { isValid: false, message: 'Please enter a valid PIN code using digits only.' };
  }
  if (!/^\d{5,6}$/.test(trimmed)) {
    return { isValid: false, message: 'PIN code must be 5 to 6 numeric digits (6 digits for India).' };
  }
  return { isValid: true, value: trimmed };
};

export const validateUrlFormat = (rawUrl, label = 'URL') => {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { isValid: true, value: '' };
  }
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { isValid: false, message: `${label} must start with http:// or https://` };
    }
    return { isValid: true, value: trimmed };
  } catch {
    return { isValid: false, message: `Please enter a valid ${label} (e.g. https://example.com).` };
  }
};

export const validateExperienceEntries = (entries) => {
  if (!Array.isArray(entries)) {
    return { isValid: false, message: 'Work experience must be an array.' };
  }
  for (const exp of entries) {
    if (!exp || typeof exp !== 'object') continue;
    const isCurrent = Boolean(exp.isCurrent);
    if (exp.startDate && exp.endDate && !isCurrent) {
      const start = new Date(exp.startDate);
      const end = new Date(exp.endDate);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return { isValid: false, message: 'Please select valid Start Date and End Date values for work experience.' };
      }
      if (end < start) {
        return { isValid: false, message: 'Work experience End Date cannot be earlier than Start Date.' };
      }
    }
  }
  return { isValid: true };
};

export const validateEducationEntries = (entries) => {
  if (!Array.isArray(entries)) {
    return { isValid: false, message: 'Education must be an array.' };
  }
  for (const edu of entries) {
    if (!edu || typeof edu !== 'object') continue;
    if (!edu.currentlyStudying && edu.started && edu.ended) {
      const s = parseInt(edu.started, 10);
      const e = parseInt(edu.ended, 10);
      if (!Number.isNaN(s) && !Number.isNaN(e) && e < s) {
        return { isValid: false, message: 'Education End Year cannot be earlier than Start Year.' };
      }
    }
  }
  return { isValid: true };
};

export const validateCertificationEntries = (entries) => {
  if (!Array.isArray(entries)) {
    return { isValid: false, message: 'Certifications must be an array.' };
  }
  for (const cert of entries) {
    if (!cert || typeof cert !== 'object') continue;
    const issue = cert.issueDate || '';
    const exp = cert.expirationDate || '';
    if (issue && exp) {
      const dIssue = new Date(issue);
      const dExp = new Date(exp);
      if (Number.isNaN(dIssue.getTime()) || Number.isNaN(dExp.getTime())) {
        return { isValid: false, message: 'Please select valid Issue Date and Expiration Date values for certifications.' };
      }
      if (dExp < dIssue) {
        return { isValid: false, message: 'Certification Expiration Date cannot be earlier than Issue Date.' };
      }
    }
    const linkVal = cert.credentialUrl || cert.link;
    if (linkVal) {
      const urlCheck = validateUrlFormat(linkVal, 'Credential URL');
      if (!urlCheck.isValid) return urlCheck;
    }
  }
  return { isValid: true };
};

export const validatePortfolioLinks = (links) => {
  if (!Array.isArray(links)) {
    return { isValid: false, message: 'Profile links must be an array.' };
  }
  for (const item of links) {
    if (!item || typeof item !== 'object') continue;
    if (item.url && String(item.url).trim()) {
      const urlCheck = validateUrlFormat(item.url, `${item.platform || 'Profile'} URL`);
      if (!urlCheck.isValid) return urlCheck;
    }
  }
  return { isValid: true };
};

