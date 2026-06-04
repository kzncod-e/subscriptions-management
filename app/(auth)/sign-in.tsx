import AuthField from "@/app/components/auth/AuthField";
import AuthShell from "@/app/components/auth/AuthShell";
import { colors } from "@/constants/theme";
import {
  type AuthFormErrors,
  hasErrors,
  normalizeEmail,
  validateSignInForm,
  validateVerificationCode,
} from "@/lib/auth";
import {
  finalizeClerkAuth,
  getClerkErrorMessage,
  getClerkFieldErrors,
} from "@/lib/clerk";
import { useAuth, useSignIn } from "@clerk/expo";
import { clsx } from "clsx";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

export default function SignIn() {
  const { isLoaded } = useAuth();
  const { signIn } = useSignIn();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<AuthFormErrors>({});

  const clearErrors = (...keys: (keyof AuthFormErrors)[]) => {
    setErrors((current) => {
      const next = { ...current, global: undefined };
      for (const key of keys) {
        next[key] = undefined;
      }
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!isLoaded || isSubmitting) {
      return;
    }

    const normalizedEmail = normalizeEmail(emailAddress);
    const localErrors = validateSignInForm({
      email: normalizedEmail,
      password,
    });

    if (hasErrors(localErrors)) {
      setErrors(localErrors);
      return;
    }

    setEmailAddress(normalizedEmail);
    setErrors({});
    setIsSubmitting(true);

    try {
      const { error } = await signIn.password({
        emailAddress: normalizedEmail,
        password,
      });

      if (error) {
        setErrors(getClerkFieldErrors(error));
        return;
      }

      if (signIn.status === "complete") {
        await finalizeClerkAuth(signIn, router);
        return;
      }

      if (signIn.status === "needs_client_trust") {
        await signIn.mfa.sendEmailCode();
        return;
      }

      if (signIn.status === "needs_second_factor") {
        setErrors({
          global: "A second verification step is required to complete sign in.",
        });
        return;
      }

      setErrors({
        global: "We could not complete sign in. Please try again.",
      });
    } catch (error) {
      setErrors({ global: getClerkErrorMessage(error) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerify = async () => {
    if (!isLoaded || isSubmitting) {
      return;
    }

    const localErrors = validateVerificationCode(code);
    if (hasErrors(localErrors)) {
      setErrors(localErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      await signIn.mfa.verifyEmailCode({ code: code.trim() });

      if (signIn.status === "complete") {
        await finalizeClerkAuth(signIn, router);
        return;
      }

      setErrors({
        global: "Verification is not complete yet. Please try again.",
      });
    } catch (error) {
      setErrors(getClerkFieldErrors(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const isVerificationStep = isLoaded && signIn.status === "needs_client_trust";
  const isSubmitDisabled =
    !isLoaded || isSubmitting || !emailAddress.trim() || !password;
  const isVerifyDisabled = !isLoaded || isSubmitting || !code.trim();

  if (!isLoaded) {
    return (
      <AuthShell
        title="Welcome back"
        subtitle="Sign in to continue managing your subscriptions."
      >
        <View className="items-center py-12">
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={isVerificationStep ? "Check your email" : "Welcome back"}
      subtitle={
        isVerificationStep
          ? `Enter the verification code sent to ${emailAddress}.`
          : "Sign in to continue managing your subscriptions with confidence."
      }
    >
      {isVerificationStep ? (
        <View className="auth-form">
          <AuthField
            label="Verification code"
            value={code}
            onChangeText={(value) => {
              setCode(value.replace(/[^\d]/g, ""));
              clearErrors("code");
            }}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={8}
            placeholder="Enter your code"
            error={errors.code}
            helperText="For your security, the code expires shortly after delivery."
            returnKeyType="done"
            onSubmitEditing={handleVerify}
            autoFocus
          />

          {errors.global ? (
            <Text className="auth-error text-center">{errors.global}</Text>
          ) : null}

          <Pressable
            onPress={handleVerify}
            disabled={isVerifyDisabled}
            className={clsx(
              "auth-button",
              isVerifyDisabled && "auth-button-disabled",
            )}
          >
            <Text className="auth-button-text">
              {isSubmitting ? "Verifying..." : "Verify email"}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => signIn.mfa.sendEmailCode()}
            className="auth-secondary-button"
          >
            <Text className="auth-secondary-button-text">Send a new code</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              signIn.reset();
              setCode("");
              clearErrors("code", "global");
            }}
            className="items-center py-1"
          >
            <Text className="auth-link">Use another email</Text>
          </Pressable>
        </View>
      ) : (
        <View className="auth-form">
          <AuthField
            label="Email"
            value={emailAddress}
            onChangeText={(value) => {
              setEmailAddress(value);
              clearErrors("email");
            }}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
            placeholder="Enter your email"
            error={errors.email}
            returnKeyType="next"
            autoFocus
          />

          <AuthField
            label="Password"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              clearErrors("password");
            }}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            placeholder="Enter your password"
            error={errors.password}
            actionLabel={showPassword ? "Hide" : "Show"}
            onPressAction={() => setShowPassword((current) => !current)}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />

          {errors.global ? (
            <Text className="auth-error text-center">{errors.global}</Text>
          ) : null}

          <Pressable
            onPress={handleSubmit}
            disabled={isSubmitDisabled}
            className={clsx(
              "auth-button",
              isSubmitDisabled && "auth-button-disabled",
            )}
          >
            <Text className="auth-button-text">
              {isSubmitting ? "Signing in..." : "Sign in"}
            </Text>
          </Pressable>

          <Text className="auth-helper text-center">
            Secure session storage keeps your billing data protected on this
            device.
          </Text>

          <View className="auth-link-row">
            <Text className="auth-link-copy">New to Recurly?</Text>
            <Link href="/sign-up" asChild>
              <Pressable>
                <Text className="auth-link">Create an account</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      )}
    </AuthShell>
  );
}
