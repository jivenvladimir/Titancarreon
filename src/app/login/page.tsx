import { LoginForm } from "@/features/auth/components/login-form";
import { getDevelopmentCredentials } from "@/features/auth/server/development-credentials";
import { BrandLogo } from "@/features/marketing/components/brand-logo";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = "/portal" } = await searchParams;
  const isAdmin = next.startsWith("/admin");
  const developmentCredentials = getDevelopmentCredentials(next);

  return (
    <main className="auth-shell">
      <a className="auth-brand" href="/" aria-label="Titan Carreon Photography home"><BrandLogo /></a>
      <section>
        <span className="portal-eyebrow">{isAdmin ? "Studio administration" : "Private client access"}</span>
        <h1>{isAdmin ? "Studio sign in." : "Welcome back."}</h1>
        <p>{isAdmin ? "Manage inquiries, bookings, projects, clients, and delivery from the studio workspace." : "Sign in to review your booking, project progress, payments, and private films."}</p>
        <LoginForm nextPath={next} developmentCredentials={developmentCredentials} />
        <a className="auth-back" href="/">← Return to website</a>
      </section>
    </main>
  );
}
