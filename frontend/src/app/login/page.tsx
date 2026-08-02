import { AuthForm } from "@/components/auth-form";
import { loginAction } from "@/actions/auth";

export default function LoginPage() {
  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <p className="brand">Notes</p>
        <h1>Welcome back</h1>
        <p className="lede">Log in to keep writing where you left off.</p>
        <AuthForm mode="login" action={loginAction} />
      </section>
    </main>
  );
}
