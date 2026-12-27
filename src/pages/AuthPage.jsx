import { useState } from "react";
import { ArrowRight, CircleAlert } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api.js";

export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isSignup) {
        await signup({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      } else {
        await login({ email: form.email.trim(), password: form.password });
      }
      navigate("/", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Authentication failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-aside">
        <Link className="brand" to="/"><span className="brand-mark">K</span><span className="brand-name">krik<span>buzz</span></span></Link>
        <div className="auth-aside-copy"><p className="hero-kicker">YOUR MATCHDAY, UPGRADED</p><h1>Cricket is better<br />when you're <span>in.</span></h1><p>Sign in to your Krikbuzz account and stay close to every moment.</p></div>
        <span className="auth-aside-foot">Real-time cricket. Real fan energy.</span>
      </section>
      <section className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit}>
          <p className="eyebrow">{isSignup ? "JOIN THE COMMUNITY" : "WELCOME BACK"}</p>
          <h2>{isSignup ? "Create your account" : "Sign in"}</h2>
          <p className="auth-intro">{isSignup ? "A front-row seat to the game starts here." : "Pick up right where the match left off."}</p>
          {error && <div className="form-error"><CircleAlert size={17} />{error}</div>}
          {isSignup && <label>Your name<input name="name" value={form.name} onChange={update} autoComplete="name" required maxLength={100} placeholder="e.g. Alex Morgan" /></label>}
          <label>Email address<input name="email" type="email" value={form.email} onChange={update} autoComplete="email" required placeholder="you@example.com" /></label>
          <label>Password<input name="password" type="password" value={form.password} onChange={update} autoComplete={isSignup ? "new-password" : "current-password"} required placeholder={isSignup ? "Choose a password" : "Enter your password"} /></label>
          <button type="submit" className="button button-green auth-submit" disabled={submitting}>
            {submitting ? "Please wait…" : isSignup ? "Create account" : "Sign in"} <ArrowRight size={17} />
          </button>
          <p className="auth-switch">
            {isSignup ? "Already have an account?" : "New to Krikbuzz?"}{" "}
            <Link to={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
