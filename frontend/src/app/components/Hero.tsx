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
    <div className="xr-lab relative min-h-screen flex items-center justify-center overflow-hidden pt-4">
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-neon-pink/20 rounded-full blur-3xl animate-pulse delay-500" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="inline-block">
              <span className="px-4 py-2 rounded-full bg-gradient-to-r from-primary/20 to-secondary/20 border border-primary/30 text-sm">
                NEURAL NETWORK LAB
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight">
              From a diagram to a{" "}
              <span className="bg-gradient-to-r from-primary via-secondary to-neon-pink bg-clip-text text-transparent neon-glow">
                working graph
              </span>{" "}
              .
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl">
              Change the hidden layer, rotate the network or select a node to trace its connections. Upload your own diagram to explore its structure.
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
function PipelinePreview() {
  const [width,resize]=useState(5);
  const layers = [
  { name:"Input", color:"#54e6ff", count:3, text:"Three input nodes pass features to every hidden node." },
  { name:"Hidden", color:"#b499ff", count:width, text:width+" hidden nodes combine the inputs and pass their activations forward." },
  { name:"Output", color:"#ff90cd", count:2, text:"Two output nodes receive the hidden activations and produce scores." },
];
const points = layers.flatMap((layer,group) =>
  Array.from({length:layer.count},(_,i)=>({
    group, x:(group-1)*124, y:(i-(layer.count-1)/2)*(group===1?Math.min(51,202/(width-1)):51), z:(i%2 ? 1 : -1)*40
  }))
);
const edges = points.flatMap((a,i)=>points.flatMap((b,j)=>b.group===a.group+1?[[i,j]]:[]));

  const [angle,setAngle] = useState(-24);
  const [selected,select] = useState(1);
  const [focus,setFocus] = useState<number|null>(null);
  const [flow,setFlow] = useState(true);
  function inspect(id:number|null) {
    setFocus(id);
    if(id!==null) select(points[id].group);
  }
  function nodeName(id:number) {
    const layer=points[id].group;
    return layers[layer].name+" "+(id-points.findIndex(p=>p.group===layer)+1);
  }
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
          <h2 className="mt-1 text-lg font-semibold">{points.length} nodes · {edges.length} connections</h2>
        </div>
        <button type="button" className="rounded-lg border border-primary/40 p-3 text-primary"
          aria-label="Reset graph view" onClick={()=>{setAngle(-24);select(1);inspect(null);setFlow(true);resize(5)}}><RotateCcw size={18}/></button>
      </div>
      <svg viewBox="0 0 440 316" role="group" aria-label="Neural network. Select a node or drag to rotate."
        style={{display:"block",width:"100%",touchAction:"pan-y pinch-zoom",cursor:"grab",background:"radial-gradient(ellipse,#37338255,transparent 70%)"}}
        onPointerDown={e=>{
          if(!e.isPrimary || e.button!==0)return;
          if((e.target as Element).closest('[data-point]')) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          origin.current={x:e.clientX,angle};
        }}
        onPointerMove={e=>{
          if(!origin.current||!e.isPrimary)return;
          setAngle(Math.max(-180,Math.min(180,Math.round(origin.current.angle+(e.clientX-origin.current.x)*.8))));
        }}
        onLostPointerCapture={()=>{origin.current=null}}>
        <style>{`
          .xr-point {cursor:pointer;outline:none}
          .xr-point:focus-visible .target,.xr-point:hover .target {stroke:white;stroke-width:2px}
          .xr-signal {stroke-dasharray:4 17;stroke-linecap:round}
          @media(prefers-reduced-motion:no-preference){
            .xr-signal {animation:signal-travel 1s linear infinite}
            @keyframes signal-travel {to{stroke-dashoffset:-42}}
          }
        `}</style>
        <defs>
          {layers.map((layer,i)=><radialGradient key={i} id={"sphere"+i} cx="32%" cy="25%" r="78%">
            <stop stopColor="white"/><stop offset=".35" stopColor={layer.color}/><stop offset="1" stopColor="#252052"/>
          </radialGradient>)}
          <pattern id="netGrid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#98b8ef" opacity=".22"/></pattern>
        </defs>
        <rect width="440" height="316" fill="url(#netGrid)"/>
        {edges.map(([i,j])=>{
          const a=projected[i],b=projected[j];
          const active=focus===null ? a.group===selected||b.group===selected : i===focus||j===focus;
          const ends={x1:a.x,y1:a.y,x2:b.x,y2:b.y};
          return <g key={i+"-"+j} pointerEvents="none">
            <line {...ends} stroke={layers[a.group].color} strokeWidth={active?2:1} opacity={active ? .75 : .1}/>
            {active&&flow&&<line {...ends} stroke="white" strokeWidth="2" className="xr-signal"/>}
          </g>;
        })}
        {projected.slice().sort((a,b)=>a.depth-b.depth).map(n=>
          <g key={n.id} data-point={n.id} className="xr-point" role="button" tabIndex={0}
            aria-label={nodeName(n.id)} aria-pressed={focus===n.id}
            onClick={()=>inspect(focus===n.id?null:n.id)}
            onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();inspect(focus===n.id?null:n.id)}}}
            transform={"translate("+n.x+" "+n.y+")"}>
            <circle className="target" r={n.r+9} fill="transparent"/>
            {(focus===null?n.group===selected:n.id===focus)&&<circle r={n.r+6} stroke={layers[n.group].color} fill="none" opacity=".5"/>}
            <circle r={n.r} fill={"url(#sphere"+n.group+")"} stroke={layers[n.group].color}/>
          </g>)}
      </svg>
      <label className="flex items-center gap-3 text-sm">Hidden nodes<input type="range" className="flex-1 min-w-0" min="2" max="9" value={width} onChange={e=>{inspect(null);select(1);resize(+e.target.value)}}/><b>{width}</b></label><label className="flex items-center gap-3 text-sm">Rotate
        <input className="min-w-0 flex-1" style={{accentColor:"#54e6ff"}} type="range" min="-180" max="180"
          value={angle} onChange={e=>setAngle(Number(e.target.value))}/>
        <span className="w-12 text-right">{angle}°</span>
      </label>
      <div className="mt-5 flex gap-2">
        {layers.map((layer,i)=><button key={layer.name} type="button" aria-pressed={selected===i}
          onClick={()=>{inspect(null);select(i)}} className="flex-1 rounded-lg border py-3 text-sm"
          style={{color:selected===i?"#101326":layer.color,borderColor:layer.color,background:selected===i?layer.color:"transparent"}}>
          {layer.name}
        </button>)}
      </div>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        <button type="button" aria-pressed={flow} onClick={()=>setFlow(!flow)}
          className="rounded-lg border border-primary/40 px-3 py-2 text-primary">
          {flow?"Hide signal paths":"Trace signals"}
        </button>
        <button type="button" onClick={()=>inspect(focus===null?points.findIndex(p=>p.group===selected):(focus+1)%points.length)}
          className="rounded-lg border border-primary/40 px-3 py-2 text-white">
          {focus===null?"Inspect a node":"Next node →"}
        </button>
      </div>
      <p aria-live="polite" className="mt-4 text-sm text-slate-300" style={{minHeight:"4.5em"}}>{focus===null?layers[selected].text+" Select a node to isolate its connections.":nodeName(focus)+" · "+edges.filter(([,j])=>j===focus).length+" incoming · "+edges.filter(([i])=>i===focus).length+" outgoing. Select a layer to see all its connections."}</p>
    </section>
  );
}
