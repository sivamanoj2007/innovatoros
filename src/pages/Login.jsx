import { useState } from "react";
import { Link } from "react-router-dom";

export default function Login() {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="page page-auth page-login">
      <section className="auth-shell">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Welcome Back</h1>
            <p>Sign in to manage your AI workforce.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <div className="input-group">
                <span className="material-symbols-outlined">mail</span>
                <input type="email" placeholder="name@innovatoros.ai" required />
              </div>
            </div>

            <div className="form-group">
              <div className="form-group-header">
                <label>Password</label>
                <Link to="/" className="form-link">
                  Forgot Password?
                </Link>
              </div>
              <div className="input-group">
                <span className="material-symbols-outlined">lock</span>
                <input
                  type={passwordVisible ? "text" : "password"}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => setPasswordVisible((value) => !value)}
                >
                  <span className="material-symbols-outlined">
                    {passwordVisible ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <div className="form-row">
              <label className="checkbox-label">
                <input type="checkbox" /> Keep me logged in
              </label>
            </div>

            <button type="submit" className="button button-primary button-full">
              {submitted ? "Logging in…" : "Login"}
            </button>

            <div className="divider">
              <span>Or continue with</span>
            </div>

            <button type="button" className="button button-outline button-full">
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBkreN2xN9cu2PCYjFPIPRh_6_fiX8uIn5o7w6Li9F5_GpIpw3yKRFZtosK6Xj9K0JEVb58qtkOSaLyIDomvFXrSa9wMG6xrIPlfv6V-T5w8NGpMrNDCoFBRtJ4-30FUsNN6vZF2jJue0vdzLaPzRocqQAOxKxJAEL2ShOP0mA7e-M_5xRp-P59yjXrQVH4Ev3zS6La15oB92G6FjtWHD4kBfBCDyEN8cDnbfQOfDsvdtVRKC-HL-grlrRTWZ3j4s0rEk7GSPD1bv6c"
                alt="Google"
              />
              Continue with Google
            </button>

            <p className="auth-footer">
              Don't have an account? <Link to="/signup">Create Account</Link>
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
