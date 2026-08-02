"use client";

import { useState, useTransition } from "react";
import Link from "next/link";

type AuthFormProps = {
  mode: "login" | "signup";
  action: (formData: FormData) => Promise<{ error?: string } | void>;
};

export function AuthForm({ mode, action }: AuthFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const isSignup = mode === "signup";

  return (
    <form
      className="auth-form"
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          const result = await action(formData);
          if (result?.error) setError(result.error);
        });
      }}
    >
      <label className="field">
        <span>Email</span>
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
        />
      </label>

      <label className="field">
        <span>Password</span>
        <div className="password-row">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
            minLength={8}
            placeholder="••••••••"
          />
          <button
            type="button"
            className="ghost-btn"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </label>

      {error ? <p className="form-error" role="alert">{error}</p> : null}

      <button type="submit" className="primary-btn" disabled={pending}>
        {pending ? "Please wait…" : isSignup ? "Sign up" : "Log in"}
      </button>

      <p className="auth-switch">
        {isSignup ? (
          <>
            Already have an account? <Link href="/login">Log in</Link>
          </>
        ) : (
          <>
            Don&apos;t have an account? <Link href="/signup">Sign up</Link>
          </>
        )}
      </p>
    </form>
  );
}
