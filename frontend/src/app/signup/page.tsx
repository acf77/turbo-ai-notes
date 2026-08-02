import { AuthForm } from "@/components/auth-form";
import { registerAction } from "@/actions/auth";

export default function SignupPage() {
  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <p className="brand">Notes</p>
        <h1>Create your account</h1>
        <p className="lede">Organize thoughts by category from the first note.</p>
        <AuthForm mode="signup" action={registerAction} />
      </section>
    </main>
  );
}
