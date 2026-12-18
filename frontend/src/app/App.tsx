import {useState,useEffect,useRef} from "react";
import { useLocation, Link, BrowserRouter, Routes, Route } from "react-router";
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

function Navigator(){
 const [term,setTerm]=useState("");
 const dialog=useRef<HTMLDialogElement>(null);
 const current=useLocation();
 const paths=[["/","Home"],["/demo","Explore a diagram"],["/upload","Upload paper"],["/processing","Processing"],["/results","Results"],["/graph-viewer","Graph viewer"],["/features","Features"],["/how-it-works","How it works"],["/research","Research"],["/settings","Settings"],["/contact","Contact"],["/login","Log in"],["/signup","Sign up"]];
 const matches=paths.filter(([,title])=>title.toLowerCase().includes(term.toLowerCase().trim()));
 useEffect(()=>{
  function key(e:KeyboardEvent){if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();dialog.current?.showModal()}}
  window.addEventListener("keydown",key);return ()=>window.removeEventListener("keydown",key);
 },[]);
 useEffect(()=>{dialog.current?.close();setTerm("");if(!current.hash)window.scrollTo(0,0)},[current.pathname,current.hash]);
 return <>
 <button className="xr-launch" type="button" aria-label="Find a page" onClick={()=>dialog.current?.showModal()}>⌕ <span>Find a page</span></button>
 <dialog className="xr-jump" ref={dialog} aria-label="Find a page">
 <div><input autoFocus value={term} type="search" aria-label="Search pages" placeholder="Where do you want to go?" onChange={e=>setTerm(e.target.value)}/><button onClick={()=>dialog.current?.close()}>Close</button></div>
 {matches.length===0&&<p>No matching pages.</p>}
 {matches.map(([path,title])=><Link key={path} to={path} aria-current={current.pathname===path?"page":undefined} onClick={()=>dialog.current?.close()}>{title}<span>↗</span></Link>)}
 </dialog></>
}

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
          Ask about a diagram or report an issue. Review the draft in your email app before sending.
        </p>
        <form className="space-y-4" onSubmit={e=>{
 e.preventDefault();
 const data=new FormData(e.currentTarget);
 const message=String(data.get("message"))+"\n\n"+String(data.get("name"))+"\n"+String(data.get("email"));
 location.href="mailto:ruthvikreddyv@gmail.com?subject=ArchViz-XR&body="+encodeURIComponent(message);
 }}>
          <div>
            <label className="block text-sm mb-2">Name</label>
            <input
              name="name" aria-label="Name" required type="text"
              className="w-full px-4 py-3 rounded-lg bg-input-background border border-primary/20 focus:border-primary/60 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">Email</label>
            <input
              name="email" aria-label="Email" required type="email"
              className="w-full px-4 py-3 rounded-lg bg-input-background border border-primary/20 focus:border-primary/60 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm mb-2">Message</label>
            <textarea
              name="message" aria-label="Message" required maxLength={1200} rows={6}
              className="w-full px-4 py-3 rounded-lg bg-input-background border border-primary/20 focus:border-primary/60 outline-none transition-all resize-none"
            ></textarea>
          </div>
          <button className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-primary to-secondary text-space-dark font-medium hover:shadow-lg hover:shadow-primary/50 transition-all">
            Open email draft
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
        <Navbar /><Navigator /><style>{`.xr-launch{position:fixed;bottom:22px;left:18px;z-index:39;font-size:15px;background:#0e1636ed;color:#b7f8ff;box-shadow:0 10px 35px #080c244d;border:1px solid #58dbeb66;border-radius:32px;padding:10px 18px;cursor:pointer}
.xr-jump{margin:auto;padding:18px;border-radius:22px;border:1px solid #7bdfff69;background:linear-gradient(145deg,#122644,#160f2c);color:#fff;width:min(91vw,490px);max-height:75dvh;overflow:auto}
.xr-jump::backdrop{background:#040c1cb8;backdrop-filter:blur(6px)}
.xr-jump div,.xr-jump a{display:flex;align-items:center;gap:12px;justify-content:space-between;padding:12px;border-radius:14px}
.xr-jump a:hover,.xr-jump a[aria-current]{background:#75e3f621;color:#84efff}
.xr-jump input{border:1px solid #7bdfff69;border-radius:13px;padding:12px;flex:1;min-width:0}
.xr-jump button{cursor:pointer}.xr-jump span{color:#78ede9}
@media(max-width:680px){.xr-launch span{display:none}.xr-launch{padding:4px;width:44px;height:44px;font-size:26px}}
@media(prefers-reduced-motion:no-preference){.xr-jump[open],.glass-panel:not(nav){animation:xrEnter .4s ease-out}@keyframes xrEnter{from{opacity:.5;translate:0 7px}}}
a.rr-orbit {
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
