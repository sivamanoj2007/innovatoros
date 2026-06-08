import { useState } from "react";
import { Link } from "react-router-dom";

export default function Signup() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="page page-auth page-signup">
      <section className="auth-shell auth-shell-signup">
        <div className="signup-preview">
          <div className="status-pill">
            <span /> SYSTEM READY FOR NEW NODE
          </div>
          <h1>Initialize your AI-First Career.</h1>
          <p>
            Join the elite network of innovators. Harmonize your academic journey with advanced AI agents
            and project management tools built for the next generation.
          </p>
          <div className="stat-grid">
            <div className="stat-card">
              <span className="material-symbols-outlined">bolt</span>
              <div>
                <div>99.9%</div>
                <div>Uptime SLA</div>
              </div>
            </div>
            <div className="stat-card">
              <span className="material-symbols-outlined">psychology</span>
              <div>
                <div>24/7</div>
                <div>Agent Support</div>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-card auth-card-signup">
          <div className="auth-header">
            <h1>Create Account</h1>
            <p>Sign up to begin your technical evolution.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-group">
                <span className="material-symbols-outlined">person</span>
                <input type="text" placeholder="John Doe" required />
              </div>
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <div className="input-group">
                <span className="material-symbols-outlined">alternate_email</span>
                <input type="email" placeholder="john@university.edu" required />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>College</label>
                <input type="text" placeholder="Institution" required />
              </div>
              <div className="form-group">
                <label>Branch</label>
                <input type="text" placeholder="e.g. CS" required />
              </div>
            </div>

            <div className="form-group">
              <label>Year of Study</label>
              <select required>
                <option value="">Select Year</option>
                <option>1st Year</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year</option>
                <option>Graduate</option>
              </select>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Password</label>
                <input type="password" placeholder="••••••••" required />
              </div>
              <div className="form-group">
                <label>Confirm</label>
                <input type="password" placeholder="••••••••" required />
              </div>
            </div>

            <button type="submit" className="button button-primary button-full">
              {submitted ? "Creating account…" : "Create Account"}
            </button>

            <div className="divider">
              <span>OR</span>
            </div>

            <button type="button" className="button button-outline button-full">
              <svg className="google-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Continue with Google
            </button>

            <p className="auth-footer">
              Already have an account? <Link to="/login">Log In</Link>
            </p>
          </form>
        </div>
      </section>
    </div>
  );
}
