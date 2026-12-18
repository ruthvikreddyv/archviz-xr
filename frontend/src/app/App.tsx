import { Link, BrowserRouter, Routes, Route } from "react-router";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Features } from "./components/Features";
import { HowItWorks } from "./components/HowItWorks";
import { Research } from "./components/Research";
import { LoginSignup } from "./components/LoginSignup";
import { UploadDashboard } from "./components/UploadDashboard";
import { ProcessingPipeline } from "./components/ProcessingPipeline";
import { ResultsScreen } from "./components/ResultsScreen";
import { GraphViewer } from "./components/GraphViewer";
import { Settings } from "./components/Settings";
import { Footer } from "./components/Footer";

function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <Research />
    </>
  );
}

function ContactPage() {
  return (
    <div className="min-h-screen px-4 sm:px-6 lg:px-8 py-24">
      <div className="max-w-2xl mx-auto glass-panel rounded-xl p-8">
        <h1 className="text-4xl font-bold mb-4">
          Contact{" "}
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Us
          </span>
        </h1>
        <p className="text-muted-foreground mb-8">
          Have questions? We'd love to hear from you.
        </p>
        <form className="space-y-4">
          <div>
            <label className="block text-sm mb-2">Name</label>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-lg bg-input-background border border-primary/20 focus:border-primary/60 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">Email</label>
            <input
              type="email"
              className="w-full px-4 py-3 rounded-lg bg-input-background border border-primary/20 focus:border-primary/60 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">Message</label>
            <textarea
              rows={6}
              className="w-full px-4 py-3 rounded-lg bg-input-background border border-primary/20 focus:border-primary/60 outline-none transition-all resize-none"
            ></textarea>
          </div>
          <button className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-primary to-secondary text-space-dark font-medium hover:shadow-lg hover:shadow-primary/50 transition-all">
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen">
        <Navbar /><style>{`a.rr-orbit {
  position:fixed; right:max(16px,env(safe-area-inset-right)); bottom:calc(20px + env(safe-area-inset-bottom)); z-index:99;
  display:grid; place-items:center; width:46px; height:46px; box-sizing:border-box; padding:0; margin:0;
  background:linear-gradient(145deg,#27334a,#09101c); color:white; border:1px solid #ffffffb0; border-radius:50%;
  box-shadow:0 4px 16px #07132638,inset 0 1px 1px #ffffff30; text-decoration:none;
  font:800 16px/1 system-ui,sans-serif; letter-spacing:-1px; pointer-events:auto;
}
a.rr-orbit::before { content:"Portfolio"; position:absolute; right:calc(100% + 9px); top:50%; transform:translate(5px,-50%); opacity:0; pointer-events:none; background:#101929; color:#fff; padding:9px 13px; border-radius:10px; font:600 13px/1.2 system-ui,sans-serif; letter-spacing:normal; box-shadow:0 4px 16px #07132624 }
a.rr-orbit:is(:hover,:focus-visible) { color:white; text-decoration:none; outline:2px solid #63dccc; outline-offset:2px }
a.rr-orbit:is(:hover,:focus-visible)::before { opacity:1; transform:translate(0,-50%) }
@media(prefers-reduced-motion:no-preference){a.rr-orbit::before{transition:opacity .18s,transform .18s}}
`}</style>
<a className="rr-orbit" aria-label="RR — Portfolio" href="https://ruthvik-portfolio-gules.vercel.app/#projects" target="_blank" rel="noopener noreferrer">RR</a>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/features" element={<Features />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/research" element={<Research />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginSignup mode="login" />} />
          <Route path="/signup" element={<LoginSignup mode="signup" />} />
          <Route path="/demo" element={<UploadDashboard />} />
          <Route path="/upload" element={<UploadDashboard />} />
          <Route path="/processing" element={<ProcessingPipeline />} />
          <Route path="/results" element={<ResultsScreen />} />
          <Route path="/graph-viewer" element={<GraphViewer />} />
          <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<main className="px-8 py-32 text-center"><h1>Page unavailable</h1><Link to="/">Return to ArchViz-XR →</Link></main>} /></Routes>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
