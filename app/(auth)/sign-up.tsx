import AuthField from "@/app/components/auth/AuthField";
import AuthShell from "@/app/components/auth/AuthShell";
import { colors } from "@/constants/theme";
import {
  type AuthFormErrors,
  hasErrors,
  normalizeEmail,
  validateSignUpForm,
  validateVerificationCode,
} from "@/lib/auth";
import {
  finalizeClerkAuth,
  getClerkErrorMessage,
  getClerkFieldErrors,
} from "@/lib/clerk";
import { clsx } from "clsx";
import { useAuth, useSignUp } from "@clerk/expo";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

export default function SignUp() {
  const { isSignedIn, isLoaded } = useAuth();
  const { signUp } = useSignUp();
  const router = useRouter();

  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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
    const localErrors = validateSignUpForm({
      email: normalizedEmail,
      password,
      confirmPassword,
    });

    if (hasErrors(localErrors)) {
      setErrors(localErrors);
      return;
    }

    setEmailAddress(normalizedEmail);
    setErrors({});
    setIsSubmitting(true);

    try {
      const { error } = await signUp.password({
        emailAddress: normalizedEmail,
        password,
      });

      if (error) {
        setErrors(getClerkFieldErrors(error));
        return;
      }

      await signUp.verifications.sendEmailCode();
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
      await signUp.verifications.verifyEmailCode({ code: code.trim() });

      if (signUp.status === "complete") {
        await finalizeClerkAuth(signUp, router);
        return;
      }

      setErrors({
        global: "We could not verify your email yet. Please try again.",
      });
    } catch (error) {
      setErrors(getClerkFieldErrors(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSignedIn || (isLoaded && signUp.status === "complete")) {
    return null;
  }

  const isVerificationStep =
    isLoaded &&
    signUp.status === "missing_requirements" &&
    signUp.unverifiedFields.includes("email_address") &&
    signUp.missingFields.length === 0;

  const isSubmitDisabled =
    !isLoaded ||
    isSubmitting ||
    !emailAddress.trim() ||
    !password ||
    !confirmPassword;
  const isVerifyDisabled = !isLoaded || isSubmitting || !code.trim();

  if (!isLoaded) {
    return (
      <AuthShell
        title="Create your account"
        subtitle="Start tracking renewals and subscription spend in one place."
      >
        <View className="items-center py-12">
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={isVerificationStep ? "Verify your email" : "Create your account"}
      subtitle={
        isVerificationStep
          ? `Enter the verification code sent to ${emailAddress}.`
          : "Build a clearer view of your recurring spend in just a few steps."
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
            helperText="We emailed a secure code to confirm this address belongs to you."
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
              {isSubmitting ? "Verifying..." : "Continue"}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => signUp.verifications.sendEmailCode()}
            className="auth-secondary-button"
          >
            <Text className="auth-secondary-button-text">Send a new code</Text>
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
              clearErrors("password", "confirmPassword");
            }}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            placeholder="Create a password"
            error={errors.password}
            helperText="Use a strong password you do not use anywhere else."
            actionLabel={showPassword ? "Hide" : "Show"}
            onPressAction={() => setShowPassword((current) => !current)}
            returnKeyType="next"
          />

          <AuthField
            label="Confirm password"
            value={confirmPassword}
            onChangeText={(value) => {
              setConfirmPassword(value);
              clearErrors("confirmPassword");
            }}
            secureTextEntry={!showConfirmPassword}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            placeholder="Re-enter your password"
            error={errors.confirmPassword}
            actionLabel={showConfirmPassword ? "Hide" : "Show"}
            onPressAction={() => setShowConfirmPassword((current) => !current)}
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
              {isSubmitting ? "Creating your account..." : "Create account"}
            </Text>
          </Pressable>

          <Text className="auth-helper text-center">
            By continuing, you agree to secure sign-in and device-based session
            storage.
          </Text>

          <View className="auth-link-row">
            <Text className="auth-link-copy">Already have an account?</Text>
            <Link href="/sign-in" asChild>
              <Pressable>
                <Text className="auth-link">Sign in</Text>
              </Pressable>
            </Link>
          </View>

          <View nativeID="clerk-captcha" />
        </View>
      )}
    </AuthShell>
  );
}
