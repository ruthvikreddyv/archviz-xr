import { Link } from "react-router";
import {
  ArrowRight,
  Upload,
  Play,
  RotateCcw,
} from "lucide-react";
import { useState, useRef } from "react";
import { motion } from "motion/react";

export function Hero() {
  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-neon-pink/20 rounded-full blur-3xl animate-pulse delay-500" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="inline-block">
              <span className="px-4 py-2 rounded-full bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/30 text-sm">
                AI-Powered Research Comprehension
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight">
              Explore research{" "}
              <span className="bg-gradient-to-r from-primary via-secondary to-neon-pink bg-clip-text text-transparent neon-glow">
                diagrams
              </span>{" "}
              in depth
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl">
              Upload a diagram to explore its labels and connections as a knowledge graph. Try rotating the example to see how the layers connect.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/demo"
                className="group px-8 py-4 rounded-lg bg-gradient-to-r from-primary to-secondary text-space-dark font-medium hover:shadow-xl hover:shadow-primary/50 transition-all flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5" />
                Try Demo
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/upload"
                className="px-8 py-4 rounded-lg border border-primary/30 hover:border-primary/60 hover:bg-primary/10 transition-all flex items-center justify-center gap-2"
              >
                <Upload className="w-5 h-5" />
                Upload Diagram
              </Link>
            </div>

          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative min-w-0"
          >
            <div className="glass-panel rounded-2xl p-3 sm:p-6 neon-border">
              <PipelinePreview />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}


// A small fully connected network. Rotate world coordinates before perspective projection.
const layers = [
  { name:"Input", color:"#54e6ff", count:3, text:"Three input nodes pass features to every hidden node." },
  { name:"Hidden", color:"#b499ff", count:5, text:"Five hidden nodes combine the inputs and pass their activations forward." },
  { name:"Output", color:"#ff90cd", count:2, text:"Two output nodes receive the hidden activations and produce scores." },
];
const points = layers.flatMap((layer,group) =>
  Array.from({length:layer.count},(_,i)=>({
    group, x:(group-1)*124, y:(i-(layer.count-1)/2)*51, z:(i%2 ? 1 : -1)*40
  }))
);
const edges = points.flatMap((a,i)=>points.flatMap((b,j)=>b.group===a.group+1?[[i,j]]:[]));

function PipelinePreview() {
  const [angle,setAngle] = useState(-24);
  const [selected,select] = useState(1);
  const origin = useRef<{x:number;angle:number}|null>(null);
  const theta = angle * Math.PI / 180;
  const projected = points.map(({x,y,z,group},id)=>{
    const depth = x*Math.sin(theta)+z*Math.cos(theta);
    const scale = 520/(520-depth);
    return {id,group,depth,x:220+scale*(x*Math.cos(theta)-z*Math.sin(theta)),
      y:158+scale*(y*.95-depth*.19),r:scale*(group===selected?13:9)};
  });
  return (
    <section aria-label="Interactive neural network example" className="rounded-xl bg-space-darker/80 p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs uppercase tracking-widest text-primary">Example network</p>
          <h2 className="mt-1 text-lg font-semibold">10 nodes · 25 connections</h2>
        </div>
        <button type="button" className="rounded-lg border border-primary/40 p-3 text-primary"
          aria-label="Reset graph view" onClick={()=>{setAngle(-24);select(1)}}><RotateCcw size={18}/></button>
      </div>
      <svg viewBox="0 0 440 316" role="img" aria-label="Three inputs connected to five hidden nodes and two outputs"
        style={{display:"block",width:"100%",touchAction:"pan-y pinch-zoom",cursor:"grab",background:"radial-gradient(ellipse,#37338255,transparent 70%)"}}
        onPointerDown={e=>{
          if(!e.isPrimary || e.button!==0)return;
          e.currentTarget.setPointerCapture(e.pointerId);
          origin.current={x:e.clientX,angle};
        }}
        onPointerMove={e=>{
          if(!origin.current||!e.isPrimary)return;
          setAngle(Math.max(-180,Math.min(180,Math.round(origin.current.angle+(e.clientX-origin.current.x)*.8))));
        }}
        onLostPointerCapture={()=>{origin.current=null}}>
        <defs>
          {layers.map((layer,i)=><radialGradient key={i} id={"sphere"+i} cx="32%" cy="25%" r="78%">
            <stop stopColor="white"/><stop offset=".35" stopColor={layer.color}/><stop offset="1" stopColor="#252052"/>
          </radialGradient>)}
          <pattern id="netGrid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#98b8ef" opacity=".22"/></pattern>
        </defs>
        <rect width="440" height="316" fill="url(#netGrid)"/>
        {edges.map(([i,j])=>{
          const a=projected[i],b=projected[j];
          const active=a.group===selected||b.group===selected;
          return <line key={i+"-"+j} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
            stroke={layers[a.group].color} strokeWidth={active?1.5:1} opacity={active ? .62 : .13}/>;
        })}
        {projected.slice().sort((a,b)=>a.depth-b.depth).map(n=>
          <g key={n.id} transform={"translate("+n.x+" "+n.y+")"}>
            {n.group===selected&&<circle r={n.r+6} stroke={layers[n.group].color} fill="none" opacity=".5"/>}
            <circle r={n.r} fill={"url(#sphere"+n.group+")"} stroke={layers[n.group].color}/>
          </g>)}
      </svg>
      <label className="flex items-center gap-3 text-sm">Rotate
        <input className="min-w-0 flex-1" style={{accentColor:"#54e6ff"}} type="range" min="-180" max="180"
          value={angle} onChange={e=>setAngle(Number(e.target.value))}/>
        <span className="w-12 text-right">{angle}°</span>
      </label>
      <div className="mt-5 flex gap-2">
        {layers.map((layer,i)=><button key={layer.name} type="button" aria-pressed={selected===i}
          onClick={()=>select(i)} className="flex-1 rounded-lg border py-3 text-sm"
          style={{color:selected===i?"#101326":layer.color,borderColor:layer.color,background:selected===i?layer.color:"transparent"}}>
          {layer.name}
        </button>)}
      </div>
      <p aria-live="polite" className="mt-4 text-sm text-slate-300" style={{minHeight:"4.5em"}}>{layers[selected].text}</p>
    </section>
  );
}
