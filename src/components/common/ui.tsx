import React from 'react';
export const StatBar=({label,value,color='#FF1801'}:{label:string;value:number;color?:string})=>(
 <div><div className="flex justify-between text-[11px] tracking-widest text-slate-300 mb-1"><span className="font-orbit">{label}</span><span className="font-orbit text-white">{Math.round(value)}</span></div>
 <div className="h-2 bg-white/10 skew-x-[-18deg] overflow-hidden"><div className="h-full speedbar" style={{width:`${Math.min(100,Math.max(0,value))}%`,background:color}}/></div></div>);
export const SectionTitle=({kicker,title,sub}:{kicker:string;title:string;sub?:string})=>(<div className="mb-8"><p className="font-orbit text-race text-xs tracking-[.35em]">{kicker}</p><h2 className="font-cond text-5xl md:text-6xl font-800 uppercase leading-none mt-2 font-bold">{title}</h2>{sub&&<p className="text-slate-400 mt-3 max-w-2xl">{sub}</p>}<div className="h-1 w-24 bg-race mt-4 skew-x-[-20deg]"/></div>);
export const Chip=({children,active,onClick}:{children:React.ReactNode;active?:boolean;onClick?:()=>void})=>(<button onClick={onClick} className={`px-3 py-1.5 text-xs font-orbit tracking-wider clip-tag border ${active?'bg-race text-white border-race':'bg-graphite text-slate-300 border-white/10 hover:border-cyan2/60'}`}>{children}</button>);
export const fmtTime=(s:number|null|undefined)=>{if(s==null||!isFinite(s))return '—';const m=Math.floor(s/60),sec=s-m*60;return `${m}:${sec.toFixed(3).padStart(6,'0')}`;};
export const fmtDur=(ms:number)=>{const s=Math.round(ms/1000);return `${Math.floor(s/60)}m ${String(s%60).padStart(2,'0')}s`;};
