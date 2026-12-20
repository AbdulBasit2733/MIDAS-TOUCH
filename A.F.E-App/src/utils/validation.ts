export const REGEX = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^\d{10}$/,
  aadhar: /^\d{12}$/,
  pan: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
  upper: /[A-Z]/,
  lower: /[a-z]/,
  digit: /[0-9]/,
  special: /[\W_]/,
} as const;

export function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (!REGEX.upper.test(password)) return "Include at least one uppercase letter";
  if (!REGEX.lower.test(password)) return "Include at least one lowercase letter";
  if (!REGEX.digit.test(password)) return "Include at least one number";
  if (!REGEX.special.test(password)) return "Include at least one special character";
  return null;
}

export function isAtLeastAge(dateStr: string, minAge = 13): boolean {
  const dob = new Date(dateStr);
  if (Number.isNaN(dob.getTime())) return false;
  const today = new Date();
  const cutoff = new Date(today.getFullYear() - minAge, today.getMonth(), today.getDate());
  return dob <= cutoff;
}

export function isValidHttpUrl(value?: string | null): boolean {
  if (!value) return false;
  return /^https?:\/\/.+/i.test(value.trim());
}
