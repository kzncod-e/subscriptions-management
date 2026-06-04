import {
  finalizeClerkAuth,
  getClerkErrorMessage,
  getClerkFieldErrors,
} from "../clerk";

// ---------------------------------------------------------------------------
// getClerkErrorMessage
// ---------------------------------------------------------------------------

describe("getClerkErrorMessage", () => {
  const DEFAULT_FALLBACK = "Something went wrong. Please try again.";

  describe("falsy inputs", () => {
    it("returns fallback for null", () => {
      expect(getClerkErrorMessage(null)).toBe(DEFAULT_FALLBACK);
    });

    it("returns fallback for undefined", () => {
      expect(getClerkErrorMessage(undefined)).toBe(DEFAULT_FALLBACK);
    });

    it("returns fallback for 0", () => {
      expect(getClerkErrorMessage(0)).toBe(DEFAULT_FALLBACK);
    });

    it("returns fallback for empty string", () => {
      // empty string is falsy → fallback
      expect(getClerkErrorMessage("")).toBe(DEFAULT_FALLBACK);
    });
  });

  describe("string input", () => {
    it("returns the string directly", () => {
      expect(getClerkErrorMessage("Custom error message")).toBe(
        "Custom error message",
      );
    });
  });

  describe("Error instance", () => {
    it("returns error.message for a standard Error", () => {
      expect(getClerkErrorMessage(new Error("Something broke"))).toBe(
        "Something broke",
      );
    });

    it("returns empty string for an Error with empty message (passes through via object branch)", () => {
      // new Error("") has message = "". The Error check is guarded by `&& error.message` (falsy),
      // so it falls through to the object branch where `clerkError.message` is "" —
      // which is not nullish so ?? fallback does not activate.
      const err = new Error("");
      expect(getClerkErrorMessage(err)).toBe("");
    });
  });

  describe("Clerk-shaped error objects", () => {
    it("returns longMessage from first error item", () => {
      const error = {
        errors: [{ message: "Short msg", longMessage: "Long message here" }],
      };
      expect(getClerkErrorMessage(error)).toBe("Long message here");
    });

    it("falls back to message when longMessage is absent", () => {
      const error = { errors: [{ message: "Short msg" }] };
      expect(getClerkErrorMessage(error)).toBe("Short msg");
    });

    it("falls back to top-level message when errors array is empty", () => {
      const error = { errors: [], message: "Top-level message" };
      expect(getClerkErrorMessage(error)).toBe("Top-level message");
    });

    it("falls back to default when no messages found", () => {
      const error = { errors: [] };
      expect(getClerkErrorMessage(error)).toBe(DEFAULT_FALLBACK);
    });
  });

  describe("custom fallback", () => {
    it("uses the provided fallback instead of the default", () => {
      expect(getClerkErrorMessage(null, "Custom fallback")).toBe(
        "Custom fallback",
      );
    });

    it("uses custom fallback when error object has no messages", () => {
      expect(getClerkErrorMessage({ errors: [] }, "My fallback")).toBe(
        "My fallback",
      );
    });
  });

  describe("non-Error object without clerk shape", () => {
    it("returns fallback for a plain object without errors or message", () => {
      expect(getClerkErrorMessage({ foo: "bar" })).toBe(DEFAULT_FALLBACK);
    });
  });
});

// ---------------------------------------------------------------------------
// getClerkFieldErrors
// ---------------------------------------------------------------------------

describe("getClerkFieldErrors", () => {
  describe("non-object / falsy input", () => {
    it("wraps string errors as global", () => {
      const result = getClerkFieldErrors("Something went wrong");
      expect(result.global).toBe("Something went wrong");
    });

    it("wraps null as global fallback", () => {
      const result = getClerkFieldErrors(null);
      expect(result.global).toBe("Something went wrong. Please try again.");
    });

    it("wraps undefined as global fallback", () => {
      const result = getClerkFieldErrors(undefined);
      expect(result.global).toBe("Something went wrong. Please try again.");
    });
  });

  describe("field mapping", () => {
    it("maps email_address paramName to email field", () => {
      const error = {
        errors: [
          {
            message: "Email error",
            longMessage: "Email long error",
            meta: { paramName: "email_address" },
          },
        ],
      };
      const result = getClerkFieldErrors(error);
      expect(result.email).toBe("Email long error");
      expect(result.global).toBeUndefined();
    });

    it("maps emailAddress paramName to email field", () => {
      const error = {
        errors: [
          {
            message: "Email error",
            meta: { paramName: "emailAddress" },
          },
        ],
      };
      const result = getClerkFieldErrors(error);
      expect(result.email).toBe("Email error");
    });

    it("maps identifier paramName to email field", () => {
      const error = {
        errors: [
          {
            message: "Identifier error",
            meta: { paramName: "identifier" },
          },
        ],
      };
      const result = getClerkFieldErrors(error);
      expect(result.email).toBe("Identifier error");
    });

    it("maps password paramName to password field", () => {
      const error = {
        errors: [
          {
            longMessage: "Password is too weak",
            meta: { paramName: "password" },
          },
        ],
      };
      const result = getClerkFieldErrors(error);
      expect(result.password).toBe("Password is too weak");
      expect(result.global).toBeUndefined();
    });

    it("maps code paramName to code field", () => {
      const error = {
        errors: [
          {
            message: "Invalid code",
            meta: { paramName: "code" },
          },
        ],
      };
      const result = getClerkFieldErrors(error);
      expect(result.code).toBe("Invalid code");
      expect(result.global).toBeUndefined();
    });

    it("maps unknown paramName to global field", () => {
      const error = {
        errors: [
          {
            message: "Something unusual",
            meta: { paramName: "unknown_field" },
          },
        ],
      };
      const result = getClerkFieldErrors(error);
      expect(result.global).toBe("Something unusual");
    });

    it("maps error without paramName to global field", () => {
      const error = {
        errors: [{ message: "Generic error" }],
      };
      const result = getClerkFieldErrors(error);
      expect(result.global).toBe("Generic error");
    });
  });

  describe("longMessage preference", () => {
    it("prefers longMessage over message", () => {
      const error = {
        errors: [
          {
            message: "short",
            longMessage: "This is the long version",
            meta: { paramName: "password" },
          },
        ],
      };
      const result = getClerkFieldErrors(error);
      expect(result.password).toBe("This is the long version");
    });
  });

  describe("multiple errors", () => {
    it("maps email and password errors from multiple items", () => {
      const error = {
        errors: [
          {
            message: "Email taken",
            meta: { paramName: "email_address" },
          },
          {
            message: "Password too short",
            meta: { paramName: "password" },
          },
        ],
      };
      const result = getClerkFieldErrors(error);
      expect(result.email).toBe("Email taken");
      expect(result.password).toBe("Password too short");
      expect(result.global).toBeUndefined();
    });

    it("does not overwrite the first email error with a second one", () => {
      const error = {
        errors: [
          {
            message: "First email error",
            meta: { paramName: "email_address" },
          },
          {
            message: "Second email error",
            meta: { paramName: "email_address" },
          },
        ],
      };
      const result = getClerkFieldErrors(error);
      expect(result.email).toBe("First email error");
    });

    it("sends second error for same field to global if global not yet set", () => {
      const error = {
        errors: [
          {
            message: "First email error",
            meta: { paramName: "email_address" },
          },
          {
            message: "Second email error",
            meta: { paramName: "email_address" },
          },
        ],
      };
      const result = getClerkFieldErrors(error);
      expect(result.global).toBe("Second email error");
    });
  });

  describe("items without messages", () => {
    it("skips error items that have no message", () => {
      const error = {
        errors: [{ meta: { paramName: "email_address" } }],
      };
      const result = getClerkFieldErrors(error);
      // No message was set for email; fallback global should be applied
      expect(result.global).toBeDefined();
    });
  });

  describe("empty errors array", () => {
    it("falls back to getClerkErrorMessage for empty errors array", () => {
      const error = { errors: [], message: "Top-level msg" };
      const result = getClerkFieldErrors(error);
      expect(result.global).toBe("Top-level msg");
    });
  });
});

// ---------------------------------------------------------------------------
// finalizeClerkAuth
// ---------------------------------------------------------------------------

describe("finalizeClerkAuth", () => {
  const makeRouter = () => ({
    replace: jest.fn(),
    push: jest.fn(),
    back: jest.fn(),
  });

  describe("successful navigation", () => {
    it("calls router.replace with the default href '/' when no error", async () => {
      const router = makeRouter();
      const resource = {
        finalize: jest.fn(async ({ navigate }) => {
          navigate({ decorateUrl: (url: string) => url });
        }),
      };

      await finalizeClerkAuth(resource, router as any);

      expect(router.replace).toHaveBeenCalledWith("/");
    });

    it("calls router.replace with custom href string", async () => {
      const router = makeRouter();
      const resource = {
        finalize: jest.fn(async ({ navigate }) => {
          navigate({ decorateUrl: (url: string) => url });
        }),
      };

      await finalizeClerkAuth(resource, router as any, "/(tabs)");

      expect(router.replace).toHaveBeenCalledWith("/(tabs)");
    });

    it("uses href.pathname when href is an object", async () => {
      const router = makeRouter();
      const resource = {
        finalize: jest.fn(async ({ navigate }) => {
          navigate({ decorateUrl: (url: string) => url });
        }),
      };

      const href = { pathname: "/dashboard" };
      await finalizeClerkAuth(resource, router as any, href as any);

      // decorateUrl receives the pathname, returns it unmodified, router.replace called with original href
      expect(router.replace).toHaveBeenCalledWith(href);
    });
  });

  describe("session with currentTask", () => {
    it("does NOT call router.replace when session has currentTask", async () => {
      const router = makeRouter();
      const consoleSpy = jest
        .spyOn(console, "log")
        .mockImplementation(() => {});
      const resource = {
        finalize: jest.fn(async ({ navigate }) => {
          navigate({
            session: { currentTask: "some-task" },
            decorateUrl: (url: string) => url,
          });
        }),
      };

      await finalizeClerkAuth(resource, router as any);

      expect(router.replace).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe("http URL redirect", () => {
    it("assigns window.location.href for http URLs and does not call router.replace", async () => {
      const router = makeRouter();
      // Mock window
      const originalWindow = global.window;
      const mockWindow = { location: { href: "" } };
      (global as any).window = mockWindow;

      const resource = {
        finalize: jest.fn(async ({ navigate }) => {
          navigate({
            decorateUrl: (url: string) => "https://example.com/callback",
          });
        }),
      };

      await finalizeClerkAuth(resource, router as any);

      expect(mockWindow.location.href).toBe("https://example.com/callback");
      expect(router.replace).not.toHaveBeenCalled();

      (global as any).window = originalWindow;
    });

    it("calls router.replace for http URL when window is undefined", async () => {
      const router = makeRouter();
      const originalWindow = global.window;
      (global as any).window = undefined;

      const resource = {
        finalize: jest.fn(async ({ navigate }) => {
          navigate({
            decorateUrl: (url: string) => "https://example.com/callback",
          });
        }),
      };

      await finalizeClerkAuth(resource, router as any);

      // Since window is undefined, should fall through to router.replace
      expect(router.replace).toHaveBeenCalled();

      (global as any).window = originalWindow;
    });
  });

  describe("error propagation", () => {
    it("throws when finalize resolves with a non-null error", async () => {
      const router = makeRouter();
      const expectedError = new Error("Clerk auth error");
      const resource = {
        finalize: jest.fn(async ({ navigate }) => {
          return { error: expectedError };
        }),
      };

      await expect(
        finalizeClerkAuth(resource, router as any),
      ).rejects.toThrow("Clerk auth error");
    });

    it("does not throw when finalize resolves with error: null", async () => {
      const router = makeRouter();
      const resource = {
        finalize: jest.fn(async ({ navigate }) => {
          navigate({ decorateUrl: (url: string) => url });
          return { error: null };
        }),
      };

      await expect(
        finalizeClerkAuth(resource, router as any),
      ).resolves.toBeUndefined();
    });

    it("does not throw when finalize resolves with void/undefined", async () => {
      const router = makeRouter();
      const resource = {
        finalize: jest.fn(async ({ navigate }) => {
          navigate({ decorateUrl: (url: string) => url });
        }),
      };

      await expect(
        finalizeClerkAuth(resource, router as any),
      ).resolves.toBeUndefined();
    });
  });
});