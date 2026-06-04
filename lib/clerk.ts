import type { AuthFormErrors } from "@/lib/auth";
import type { Href, Router } from "expo-router";

type ClerkErrorItem = {
  message?: string;
  longMessage?: string;
  code?: string;
  meta?: {
    paramName?: string;
  };
};

type ClerkErrorLike = {
  message?: string;
  errors?: ClerkErrorItem[];
};

type FinalizableAuthResource = {
  finalize: (options: {
    navigate: (payload: {
      session?: { currentTask?: unknown };
      decorateUrl: (url: string) => string;
    }) => void;
  }) => Promise<{ error: unknown | null } | void>;
};

function normalizeFieldName(field?: string) {
  switch (field) {
    case "email_address":
    case "emailAddress":
    case "identifier":
      return "email";
    case "password":
      return "password";
    case "code":
      return "code";
    default:
      return null;
  }
}

export function getClerkErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
) {
  if (!error) return fallback;

  if (typeof error === "string") {
    return error;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === "object") {
    const clerkError = error as ClerkErrorLike;

    return (
      clerkError.errors?.[0]?.longMessage ??
      clerkError.errors?.[0]?.message ??
      clerkError.message ??
      fallback
    );
  }

  return fallback;
}

export function getClerkFieldErrors(error: unknown): AuthFormErrors {
  if (!error || typeof error !== "object") {
    return { global: getClerkErrorMessage(error) };
  }

  const clerkError = error as ClerkErrorLike;
  const errors: AuthFormErrors = {};

  for (const item of clerkError.errors ?? []) {
    const field = normalizeFieldName(item.meta?.paramName);
    const message = item.longMessage ?? item.message;

    if (!message) {
      continue;
    }

    if (field === "email" && !errors.email) {
      errors.email = message;
      continue;
    }

    if (field === "password" && !errors.password) {
      errors.password = message;
      continue;
    }

    if (field === "code" && !errors.code) {
      errors.code = message;
      continue;
    }

    if (!errors.global) {
      errors.global = message;
    }
  }

  if (!Object.values(errors).some(Boolean)) {
    errors.global = getClerkErrorMessage(error);
  }

  return errors;
}

export async function finalizeClerkAuth(
  resource: FinalizableAuthResource,
  router: Router,
  href: Href = "/",
) {
  const result = await resource.finalize({
    navigate: ({ session, decorateUrl }) => {
      if (session?.currentTask) {
        console.log(session.currentTask);
        return;
      }

      const url = decorateUrl(typeof href === "string" ? href : href.pathname);

      if (url.startsWith("http") && typeof window !== "undefined") {
        window.location.href = url;
        return;
      }

      router.replace(href);
    },
  });

  if (
    result &&
    typeof result === "object" &&
    "error" in result &&
    result.error
  ) {
    throw result.error;
  }
}
