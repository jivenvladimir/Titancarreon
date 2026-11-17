import { BrandLogo } from "@/features/marketing/components/brand-logo";

export default function UnauthorizedPage() {
  return <main className="auth-shell"><a className="auth-brand" href="/" aria-label="Titan Carreon Photography home"><BrandLogo /></a><section><span className="portal-eyebrow">Private access</span><h1>This account does not have access.</h1><p>Please use the invitation sent by Titan Carreon Productions, or contact the studio if you believe this is an error.</p><a className="auth-primary-link" href="mailto:hello@titancarreonfilms.com">Contact the studio</a><a className="auth-back" href="/">← Return to website</a></section></main>;
}
