import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import InnovatorOS from "./pages/InnovatorOS";
import ProblemIntelligenceAgent from "./pages/ProblemIntelligenceAgent";
import ValidationAgent from "./pages/ValidationAgent";
import SolutionLandscapeAgent from "./pages/SolutionLandscapeAgent";
import InnovationAgent from "./pages/InnovationAgent";
import NotFound from "./pages/NotFound";

const navItems = [
  { label: "Home", path: "/" },
  { label: "InnovatorOS", path: "/innovatoros" },
  { label: "Dashboard", path: "/dashboard" },
  { label: "Login", path: "/login" },
  { label: "Signup", path: "/signup" },
];

function RouterContent() {
  return (
    <div className="app-shell min-h-screen bg-bg text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3 text-white">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-2xl text-accent shadow-glow">
              I
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-accent">InnovatorOS</p>
              <p className="text-sm text-muted">AI workflow platform</p>
            </div>
          </div>
          <nav className="hidden items-center gap-3 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  `no-underline rounded-full px-4 py-2 text-sm font-medium transition duration-200 ${
                    isActive
                      ? "text-accent bg-white/10 ring-1 ring-accent/20 shadow-[0_0_0_8px_rgba(163,255,111,0.08)]"
                      : "text-white/70 hover:text-white hover:bg-white/10"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a href="/signup" className="button button-primary">
              Launch
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto flex min-h-[calc(100vh-80px)] max-w-[1400px] px-6 py-8">
        <div className="w-full">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/innovatoros/*" element={<InnovatorOS />} />
            <Route path="/problem-intelligence-agent" element={<ProblemIntelligenceAgent />} />
            <Route path="/validation-agent" element={<ValidationAgent />} />
            <Route path="/solution-landscape-agent" element={<SolutionLandscapeAgent />} />
            <Route path="/innovation-agent" element={<InnovationAgent />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <RouterContent />
    </BrowserRouter>
  );
}

export default App;
