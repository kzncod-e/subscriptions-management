import {
  getDisplayNameFromEmail,
  hasErrors,
  normalizeEmail,
  validateSignInForm,
  validateSignUpForm,
  validateVerificationCode,
} from "../auth";

describe("normalizeEmail", () => {
  it("trims leading and trailing whitespace", () => {
    expect(normalizeEmail("  user@example.com  ")).toBe("user@example.com");
  });

  it("lowercases the email", () => {
    expect(normalizeEmail("User@Example.COM")).toBe("user@example.com");
  });

  it("trims and lowercases together", () => {
    expect(normalizeEmail("  HELLO@WORLD.ORG  ")).toBe("hello@world.org");
  });

  it("returns unchanged already-normalized email", () => {
    expect(normalizeEmail("user@example.com")).toBe("user@example.com");
  });

  it("handles empty string", () => {
    expect(normalizeEmail("")).toBe("");
  });
});

describe("validateSignInForm", () => {
  describe("valid input", () => {
    it("returns no errors for valid email and password", () => {
      const errors = validateSignInForm({
        email: "user@example.com",
        password: "password123",
      });
      expect(errors).toEqual({});
    });

    it("accepts email with subdomains", () => {
      const errors = validateSignInForm({
        email: "user@mail.example.co.uk",
        password: "secret",
      });
      expect(errors.email).toBeUndefined();
    });
  });

  describe("email validation", () => {
    it("requires email to not be empty", () => {
      const errors = validateSignInForm({ email: "", password: "secret" });
      expect(errors.email).toBe("Enter your email address.");
    });

    it("requires email to not be only whitespace", () => {
      const errors = validateSignInForm({ email: "   ", password: "secret" });
      expect(errors.email).toBe("Enter your email address.");
    });

    it("rejects email without @", () => {
      const errors = validateSignInForm({
        email: "notanemail",
        password: "secret",
      });
      expect(errors.email).toBe("Enter a valid email address.");
    });

    it("rejects email without domain", () => {
      const errors = validateSignInForm({
        email: "user@",
        password: "secret",
      });
      expect(errors.email).toBe("Enter a valid email address.");
    });

    it("rejects email without local part", () => {
      const errors = validateSignInForm({
        email: "@example.com",
        password: "secret",
      });
      expect(errors.email).toBe("Enter a valid email address.");
    });

    it("rejects email with spaces", () => {
      const errors = validateSignInForm({
        email: "user @example.com",
        password: "secret",
      });
      expect(errors.email).toBe("Enter a valid email address.");
    });

    it("normalizes email before validating (uppercased is still valid)", () => {
      const errors = validateSignInForm({
        email: "USER@EXAMPLE.COM",
        password: "secret",
      });
      expect(errors.email).toBeUndefined();
    });
  });

  describe("password validation", () => {
    it("requires password to not be empty", () => {
      const errors = validateSignInForm({
        email: "user@example.com",
        password: "",
      });
      expect(errors.password).toBe("Enter your password.");
    });

    it("accepts any non-empty password", () => {
      const errors = validateSignInForm({
        email: "user@example.com",
        password: "a",
      });
      expect(errors.password).toBeUndefined();
    });
  });

  describe("multiple errors", () => {
    it("returns both email and password errors simultaneously", () => {
      const errors = validateSignInForm({ email: "", password: "" });
      expect(errors.email).toBe("Enter your email address.");
      expect(errors.password).toBe("Enter your password.");
    });
  });
});

describe("validateSignUpForm", () => {
  describe("valid input", () => {
    it("returns no errors for matching passwords and valid email", () => {
      const errors = validateSignUpForm({
        email: "user@example.com",
        password: "password123",
        confirmPassword: "password123",
      });
      expect(errors).toEqual({});
    });
  });

  describe("confirmPassword validation", () => {
    it("requires confirmPassword to not be empty", () => {
      const errors = validateSignUpForm({
        email: "user@example.com",
        password: "password123",
        confirmPassword: "",
      });
      expect(errors.confirmPassword).toBe("Confirm your password.");
    });

    it("requires passwords to match", () => {
      const errors = validateSignUpForm({
        email: "user@example.com",
        password: "password123",
        confirmPassword: "different",
      });
      expect(errors.confirmPassword).toBe("Passwords do not match.");
    });

    it("is case-sensitive when comparing passwords", () => {
      const errors = validateSignUpForm({
        email: "user@example.com",
        password: "Password123",
        confirmPassword: "password123",
      });
      expect(errors.confirmPassword).toBe("Passwords do not match.");
    });
  });

  describe("inherits validateSignInForm errors", () => {
    it("validates email from sign-in form logic", () => {
      const errors = validateSignUpForm({
        email: "",
        password: "password123",
        confirmPassword: "password123",
      });
      expect(errors.email).toBe("Enter your email address.");
    });

    it("validates password from sign-in form logic", () => {
      const errors = validateSignUpForm({
        email: "user@example.com",
        password: "",
        confirmPassword: "",
      });
      expect(errors.password).toBe("Enter your password.");
    });

    it("returns all errors at once: email, password, confirmPassword", () => {
      const errors = validateSignUpForm({
        email: "",
        password: "",
        confirmPassword: "",
      });
      expect(errors.email).toBe("Enter your email address.");
      expect(errors.password).toBe("Enter your password.");
      expect(errors.confirmPassword).toBe("Confirm your password.");
    });
  });
});

describe("validateVerificationCode", () => {
  describe("valid codes", () => {
    it("accepts a 4-digit code", () => {
      const errors = validateVerificationCode("1234");
      expect(errors).toEqual({});
    });

    it("accepts a 6-digit code", () => {
      const errors = validateVerificationCode("123456");
      expect(errors).toEqual({});
    });

    it("accepts an 8-digit code", () => {
      const errors = validateVerificationCode("12345678");
      expect(errors).toEqual({});
    });
  });

  describe("invalid codes", () => {
    it("rejects empty code", () => {
      const errors = validateVerificationCode("");
      expect(errors.code).toBe("Enter the verification code.");
    });

    it("rejects whitespace-only code", () => {
      const errors = validateVerificationCode("   ");
      expect(errors.code).toBe("Enter the verification code.");
    });

    it("rejects a 3-digit code (too short)", () => {
      const errors = validateVerificationCode("123");
      expect(errors.code).toBe("Enter a valid verification code.");
    });

    it("rejects a 9-digit code (too long)", () => {
      const errors = validateVerificationCode("123456789");
      expect(errors.code).toBe("Enter a valid verification code.");
    });

    it("rejects code containing non-digits", () => {
      const errors = validateVerificationCode("12ab");
      expect(errors.code).toBe("Enter a valid verification code.");
    });

    it("rejects code with spaces", () => {
      const errors = validateVerificationCode("1234 5678");
      expect(errors.code).toBe("Enter a valid verification code.");
    });
  });

  describe("trimming", () => {
    it("trims whitespace before validating", () => {
      // Code with surrounding whitespace that is otherwise valid
      const errors = validateVerificationCode("  123456  ");
      expect(errors).toEqual({});
    });
  });
});

describe("hasErrors", () => {
  it("returns false for an empty error object", () => {
    expect(hasErrors({})).toBe(false);
  });

  it("returns false when all values are undefined", () => {
    expect(
      hasErrors({ email: undefined, password: undefined, global: undefined }),
    ).toBe(false);
  });

  it("returns true when any value is a non-empty string", () => {
    expect(hasErrors({ email: "Email is required." })).toBe(true);
  });

  it("returns true when only global error is set", () => {
    expect(hasErrors({ global: "Something went wrong." })).toBe(true);
  });

  it("returns true when multiple fields have errors", () => {
    expect(
      hasErrors({ email: "Bad email.", password: "Short password." }),
    ).toBe(true);
  });

  it("returns false for object with all undefined values", () => {
    const errors = validateSignInForm({
      email: "user@example.com",
      password: "secret",
    });
    expect(hasErrors(errors)).toBe(false);
  });
});

describe("getDisplayNameFromEmail", () => {
  describe("null / undefined / empty inputs", () => {
    it("returns null for null input", () => {
      expect(getDisplayNameFromEmail(null)).toBeNull();
    });

    it("returns null for undefined input", () => {
      expect(getDisplayNameFromEmail(undefined)).toBeNull();
    });

    it("returns null for empty string", () => {
      expect(getDisplayNameFromEmail("")).toBeNull();
    });
  });

  describe("simple email addresses", () => {
    it("capitalizes single-segment local part", () => {
      expect(getDisplayNameFromEmail("alice@example.com")).toBe("Alice");
    });

    it("capitalizes already-uppercase local part", () => {
      expect(getDisplayNameFromEmail("ALICE@example.com")).toBe("ALICE");
    });
  });

  describe("multi-segment local parts", () => {
    it("splits on dot and capitalizes each segment", () => {
      expect(getDisplayNameFromEmail("john.doe@example.com")).toBe("John Doe");
    });

    it("splits on underscore and capitalizes each segment", () => {
      expect(getDisplayNameFromEmail("john_doe@example.com")).toBe("John Doe");
    });

    it("splits on hyphen and capitalizes each segment", () => {
      expect(getDisplayNameFromEmail("john-doe@example.com")).toBe("John Doe");
    });

    it("handles multiple separators", () => {
      expect(getDisplayNameFromEmail("first.middle-last@example.com")).toBe(
        "First Middle Last",
      );
    });

    it("filters out empty segments from consecutive separators", () => {
      expect(getDisplayNameFromEmail("john..doe@example.com")).toBe("John Doe");
    });
  });

  describe("edge cases", () => {
    it("handles email with only @ (empty local part) - returns null", () => {
      // The split will produce ['', 'domain'], name is '' which is falsy
      expect(getDisplayNameFromEmail("@example.com")).toBeNull();
    });

    it("handles local part with numbers", () => {
      expect(getDisplayNameFromEmail("user123@example.com")).toBe("User123");
    });

    it("ignores domain portion", () => {
      const result = getDisplayNameFromEmail("jane@subdomain.example.com");
      expect(result).toBe("Jane");
    });
  });
});