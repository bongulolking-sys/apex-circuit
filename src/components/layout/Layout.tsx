import {Link,NavLink,Outlet,useLocation} from 'react-router-dom';
import {useEffect,useState} from 'react';
import {Flag,Gauge,Menu,X,ShieldCheck,FlaskConical} from 'lucide-react';
import {useStore} from '../../store/useStore';
import {grantConsent,withdrawConsent,trackEvent,isClarityConfigured} from '../../lib/clarity';
import ResearchModal from '../research/ResearchModal';
import {motion} from 'framer-motion';
const NAV=[['Home','/'],['Drivers','/drivers'],['Garage','/garage'],['Circuits','/circuits'],['Race Centre','/race'],['My Statistics','/statistics']] as const;
export default function Layout(){
 const loc=useLocation(); const {driver,car,experience,consent,setConsent}=useStore();
 const [open,setOpen]=useState(false); const [researchOpen,setResearchOpen]=useState(false);
 useEffect(()=>{ if(consent==='accepted'){grantConsent();} },[consent]);
 useEffect(()=>{setOpen(false); window.scrollTo({top:0}); if(loc.pathname==='/') trackEvent('home_viewed');},[loc.pathname]);
 const accept=()=>{setConsent('accepted'); grantConsent();};
 const decline=()=>{setConsent('declined'); withdrawConsent();};
 return(<div className="min-h-screen flex flex-col bg-carbon">
  <header className="sticky top-0 z-40 bg-carbon/92 backdrop-blur border-b border-white/10">
   <div className="h-1 checker opacity-80"/>
   <div className="max-w-7xl mx-auto px-4 flex items-center gap-4 h-16">
    <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="APEX CIRCUIT home"><span className="w-9 h-9 bg-race clip-btn grid place-items-center"><Flag size={20}/></span><span className="font-orbit font-black tracking-wider text-lg">APEX<span className="text-race"> CIRCUIT</span></span></Link>
    <nav aria-label="Primary" className="hidden lg:flex gap-1 mx-auto">{NAV.map(([l,p])=>(<NavLink key={p} to={p} onClick={()=>{if(p==='/')trackEvent('navigation_return_home');}} className={({isActive})=>`px-3 py-2 font-cond font-bold tracking-widest text-[15px] uppercase ${isActive?'text-white bg-race clip-tag':'text-slate-300 hover:text-cyan2'}`}>{l}</NavLink>))}</nav>
    <div className="hidden md:flex items-center gap-3 ml-auto lg:ml-0">
      <div className="text-right"><p className="text-[11px] text-slate-400 font-orbit tracking-widest">{experience.toUpperCase()}</p><p className="text-sm font-semibold leading-none">{driver.name} <span className="text-cyan2 font-orbit">#{driver.number}</span></p></div>
      <div className="w-10 h-10 rounded-full grid place-items-center font-orbit font-bold border-2" style={{borderColor:driver.color,background:'#171A21'}}>{driver.name.split(' ').map(w=>w[0]).join('')}</div>
      <div className="hidden xl:block text-xs text-slate-400"><div className="flex items-center gap-1"><Gauge size={13} className="text-tele"/> {car.name}</div><div style={{color:car.baseColor}} className="font-orbit">{experience}</div></div>
    </div>
    <button className="lg:hidden ml-auto p-2" aria-label="Toggle menu" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
   </div>
   {open&&<nav aria-label="Mobile" className="lg:hidden border-t border-white/10 px-4 py-3 grid grid-cols-2 gap-2 bg-graphite">{NAV.map(([l,p])=>(<NavLink key={p} to={p} className="px-3 py-3 bg-carbon font-cond font-bold tracking-widest uppercase text-center border border-white/10">{l}</NavLink>))}<div className="col-span-2 text-sm text-slate-300 px-1 py-2">{driver.name} #{driver.number} • {car.name} • {experience}</div></nav>}
   <motion.div key={loc.pathname} initial={{scaleX:0}} animate={{scaleX:1}} transition={{duration:.5}} className="h-0.5 bg-gradient-to-r from-race to-cyan2 origin-left"/>
  </header>
  <main className="flex-1"><Outlet/></main>
  <footer className="border-t border-white/10 bg-graphite mt-16">
   <div className="h-2 checker opacity-70"/>
   <div className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-4 gap-8">
    <div><p className="font-orbit font-black text-xl">APEX<span className="text-race"> CIRCUIT</span></p><p className="text-slate-400 text-sm mt-2">Beyond the Limit. A university UI/UX research prototype with a playable top-down simulation. All stats labelled demonstration are fictional.</p></div>
    <div><p className="font-cond font-bold tracking-widest text-lg mb-3">RACE WEEKEND</p><ul className="space-y-2 text-sm text-slate-300">{NAV.slice(1).map(([l,p])=>(<li key={p}><Link className="hover:text-cyan2" to={p}>{l}</Link></li>))}</ul></div>
    <div><p className="font-cond font-bold tracking-widest text-lg mb-3">PRIVACY & ANALYTICS</p><p className="text-sm text-slate-400">Microsoft Clarity behavioural analytics {isClarityConfigured()?'is configured':'is not configured (no Project ID)'} and runs only after your consent. Core features work without it.</p>
    <div className="flex gap-2 mt-3 flex-wrap"><button onClick={accept} className="text-xs bg-tele/20 border border-tele/50 px-3 py-1.5 clip-tag font-orbit">ACCEPT ANALYTICS</button><button onClick={decline} className="text-xs bg-white/5 border border-white/20 px-3 py-1.5 clip-tag font-orbit">DECLINE / WITHDRAW</button></div></div>
    <div><p className="font-cond font-bold tracking-widest text-lg mb-3">RESEARCH</p><button onClick={()=>setResearchOpen(true)} className="inline-flex items-center gap-2 bg-cyan2/15 border border-cyan2/60 text-cyan2 px-4 py-2 clip-btn font-orbit text-sm"><FlaskConical size={16}/> UX Research Study</button><p className="text-xs text-slate-500 mt-3">Optional academic usability tasks. Participant code & feedback are masked from recordings (data-clarity-mask).</p>
    <p className="text-xs text-slate-500 mt-4 flex items-center gap-1"><ShieldCheck size={13} className="text-tele"/> No names, emails or passwords are collected.</p></div>
   </div>
   <div className="border-t border-white/5 py-3 text-center text-xs text-slate-500">APEX CIRCUIT © 2026 • Demonstration content. Not affiliated with Formula 1.</div>
  </footer>
  {consent===null&&(<div role="dialog" aria-label="Analytics consent" className="fixed bottom-4 left-4 right-4 md:right-auto md:max-w-md z-50 bg-graphite border border-cyan2/40 shadow-2xl p-5 clip-tag">
   <p className="font-cond font-bold text-2xl tracking-wide">PRIVACY & ANALYTICS</p><p className="text-sm text-slate-300 mt-2">We use Microsoft Clarity (only if a Project ID is configured) to record heatmaps, scroll depth and session replays for this university UI/UX study. Declining never blocks racing. <span className="text-slate-500">Canvas gameplay itself needs custom events — Clarity sees the buttons around it, not individual pixels.</span></p>
   <div className="flex gap-3 mt-4"><button onClick={accept} className="bg-race px-5 py-2 font-orbit text-sm clip-btn">ACCEPT</button><button onClick={decline} className="bg-white/10 px-5 py-2 font-orbit text-sm clip-btn">DECLINE</button></div></div>)}
  <ResearchModal open={researchOpen} onClose={()=>setResearchOpen(false)}/>
 </div>);
}
