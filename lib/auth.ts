export type AuthFormErrors = {
  email?: string;
  password?: string;
  confirmPassword?: string;
  code?: string;
  global?: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const verificationCodePattern = /^\d{4,8}$/;

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function validateSignInForm(input: {
  email: string;
  password: string;
}): AuthFormErrors {
  const errors: AuthFormErrors = {};

  if (!input.email.trim()) {
    errors.email = "Enter your email address.";
  } else if (!emailPattern.test(normalizeEmail(input.email))) {
    errors.email = "Enter a valid email address.";
  }

  if (!input.password) {
    errors.password = "Enter your password.";
  }

  return errors;
}

export function validateSignUpForm(input: {
  email: string;
  password: string;
  confirmPassword: string;
}): AuthFormErrors {
  const errors = validateSignInForm({
    email: input.email,
    password: input.password,
  });

  if (!input.confirmPassword) {
    errors.confirmPassword = "Confirm your password.";
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export function validateVerificationCode(code: string): AuthFormErrors {
  const errors: AuthFormErrors = {};

  if (!code.trim()) {
    errors.code = "Enter the verification code.";
  } else if (!verificationCodePattern.test(code.trim())) {
    errors.code = "Enter a valid verification code.";
  }

  return errors;
}

export function hasErrors(errors: AuthFormErrors) {
  return Object.values(errors).some(Boolean);
}

export function getDisplayNameFromEmail(email?: string | null) {
  if (!email) {
    return null;
  }

  const [name] = email.split("@");
  if (!name) {
    return null;
  }

  return name
    .split(/[._-]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}
