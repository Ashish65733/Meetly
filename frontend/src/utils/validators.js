// Mirrors the backend rules in user.controller.js. The server stays the authority.
export const USERNAME_RE = /^[A-Za-z0-9_]{4,20}$/;
export const MIN_PASSWORD_LENGTH = 6;

export const validateName = (v) =>
  v.trim() ? "" : "Enter your full name";

export const validateUsername = (v) => {
  if (!v.trim()) return "Enter a username";
  if (!USERNAME_RE.test(v.trim()))
    return "4-20 characters: letters, numbers or underscore";
  return "";
};

export const validateLoginUsername = (v) =>
  v.trim() ? "" : "Enter your username";

export const validatePassword = (v) => {
  if (!v) return "Enter a password";
  if (v.length < MIN_PASSWORD_LENGTH)
    return `At least ${MIN_PASSWORD_LENGTH} characters`;
  return "";
};

export const validateLoginPassword = (v) => (v ? "" : "Enter your password");

// score 0-4 for the strength meter (purely advisory)
export function passwordStrength(pw) {
  if (!pw) return { score: 0, label: "" };
  let score = 0;
  if (pw.length >= MIN_PASSWORD_LENGTH) score++;
  if (pw.length >= 10) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ["Too short", "Weak", "Fair", "Good", "Strong"];
  if (pw.length < MIN_PASSWORD_LENGTH) return { score: 0, label: labels[0] };
  return { score: Math.max(score, 1), label: labels[Math.max(score, 1)] };
}

export function getErrorMessage(err) {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.request) return "Can't reach the server. Check your connection and try again.";
  return "Something went wrong. Please try again.";
}
