import {Link} from 'react-router-dom';
import {useEffect,useMemo,useState} from 'react';
import {motion} from 'framer-motion';
import {Flag,Gauge,Timer,Wrench,Users,Map,ChevronRight,Newspaper,Trophy,Play,Zap} from 'lucide-react';
import {useStore} from '../store/useStore';
import {DRIVERS} from '../data/drivers'; import {CIRCUITS} from '../data/circuits';
import {computeStats} from '../data/cars';
import CarSVG from '../components/racing/CarSVG'; import CircuitSVG from '../components/racing/CircuitSVG';
import {SectionTitle,StatBar} from '../components/common/ui';
import {trackEvent} from '../lib/clarity';
function useCountdown(){const target=useMemo(()=>{const d=new Date(); d.setDate(d.getDate()+((6-d.getDay()+7)%7||7)); d.setHours(14,0,0,0); return d.getTime();},[]); const [now,setNow]=useState(Date.now()); useEffect(()=>{const id=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(id);},[]); const diff=Math.max(0,target-now); return {d:Math.floor(diff/864e5),h:Math.floor(diff/36e5)%24,m:Math.floor(diff/6e4)%60,s:Math.floor(diff/1e3)%60};}
const NEWS=[
 {tag:'DEMONSTRATION',title:'PulseWorks unveil wind-tunnel upgrades ahead of Monza',body:'Simulated press release for this research prototype. No real event is being reported.',time:'2h ago'},
 {tag:'DEMONSTRATION',title:'Tyre strategy deep-dive: softs vs hards on a worn surface',body:'Illustrative analysis content. Figures shown in this app are fictional demonstration data.',time:'Yesterday'},
 {tag:'DEMONSTRATION',title:'Inside the garage: brake-balance tuning explained',body:'Why a 2% shift can turn a lock-up into a lap record — in-game, not in reality.',time:'2 days ago'},
];
export default function Home(){
 const {driver,car,config,circuit,results,completeTask,experience}=useStore(); const cd=useCountdown(); const stats=computeStats(car,config);
 useEffect(()=>{trackEvent('home_viewed'); completeTask('T01');},[]);
 const featured=CIRCUITS[1];
 return(<div>
  {/* HERO */}
  <section className="relative overflow-hidden carbon">
   <div className="absolute inset-0 opacity-25" style={{background:'radial-gradient(60% 50% at 70% 20%, rgba(255,24,1,.35), transparent), radial-gradient(50% 40% at 15% 80%, rgba(0,229,255,.22), transparent)'}}/>
   <div className="absolute -right-10 top-0 bottom-0 w-40 bg-race/90 skew-x-[-14deg] hidden md:block" aria-hidden/><div className="absolute right-24 top-0 bottom-0 w-3 bg-cyan2 skew-x-[-14deg] hidden md:block" aria-hidden/>
   <div className="relative max-w-7xl mx-auto px-4 py-16 md:py-24 grid lg:grid-cols-2 gap-10 items-center">
    <div>
     <motion.p initial={{opacity:0,x:-20}} animate={{opacity:1,x:0}} className="font-orbit text-cyan2 tracking-[.4em] text-xs">UNIVERSITY UI/UX RESEARCH • LAB 09</motion.p>
     <motion.h1 initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.1}} className="font-orbit font-black text-6xl md:text-8xl leading-[.95] mt-3">APEX<br/><span className="text-race">CIRCUIT</span></motion.h1>
     <p className="font-cond text-3xl tracking-widest uppercase mt-2 text-slate-200">Beyond the Limit.</p>
     <p className="text-slate-300 mt-4 max-w-lg">Pick a driver. Build your car. Choose the circuit. Then hold the throttle in a playable top-down race — while behaviour researchers study how you navigate.</p>
     <div className="flex flex-wrap gap-3 mt-7">
      <Link to="/race" className="inline-flex items-center gap-2 bg-race px-7 py-3.5 font-orbit clip-btn font-bold hover:bg-red-500"><Play size={18}/> Start Your Race</Link>
      <Link to="/drivers" className="inline-flex items-center gap-2 bg-graphite border border-white/20 px-6 py-3.5 font-orbit clip-btn hover:border-cyan2">Select Driver <ChevronRight size={16}/></Link>
     </div>
     <ol className="flex flex-wrap gap-2 mt-6 text-xs font-orbit" aria-label="Race journey">{['1 · DRIVER','2 · GARAGE','3 · CIRCUIT','4 · RACE'].map(s=>(<li key={s} className="bg-white/5 border border-white/10 px-3 py-1.5 clip-tag">{s}</li>))}</ol>
    </div>
    <motion.div initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}} transition={{delay:.2}} className="relative">
     <div className="bg-graphite/90 border border-white/10 p-5 skew-y-[-1deg]"><CarSVG color={config.color} livery={config.livery}/></div>
     <div className="grid grid-cols-3 gap-2 mt-3 text-center">{[[stats.topSpeed+' km/h','TOP SPEED'],[stats.acceleration,'ACCEL'],[stats.handling,'HANDLING']].map(([v,l])=>(<div key={l} className="bg-graphite border border-white/10 py-3"><p className="font-orbit text-cyan2">{v}</p><p className="text-[10px] tracking-widest text-slate-400">{l}</p></div>))}</div>
     <p className="text-xs text-slate-500 mt-2 text-right">Currently: <span className="text-white">{car.name}</span> • {config.tyre} tyres • {config.aero}</p>
    </motion.div>
   </div>
  </section>

  {/* COUNTDOWN + FEATURED */}
  <section className="max-w-7xl mx-auto px-4 py-14">
   <div className="grid lg:grid-cols-5 gap-6">
    <div className="lg:col-span-3 bg-graphite border border-white/10 p-6 relative overflow-hidden">
     <p className="font-orbit text-race text-xs tracking-[.3em]">FEATURED CIRCUIT OF THE DAY — DEMONSTRATION</p>
     <h2 className="font-cond text-5xl font-bold uppercase mt-1">{featured.name} <span className="text-slate-500 text-3xl">{featured.country}</span></h2>
     <CircuitSVG seed={featured.shapeSeed}/>
     <div className="grid grid-cols-4 gap-2 text-center mt-2">{[[featured.lengthKm+' km','LENGTH'],[featured.corners,'CORNERS'],[featured.difficulty.toUpperCase(),'DIFFICULTY'],[featured.recommendedTyre.toUpperCase(),'TYRE']].map(([v,l])=>(<div key={l} className="bg-carbon py-2"><p className="font-orbit text-sm">{v}</p><p className="text-[10px] text-slate-500 tracking-widest">{l}</p></div>))}</div>
     <Link to="/circuits" className="inline-flex mt-4 items-center gap-2 text-cyan2 font-orbit text-sm">Explore circuits <ChevronRight size={15}/></Link>
    </div>
    <div className="lg:col-span-2 bg-race p-6 relative overflow-hidden">
     <Flag className="absolute -right-4 -bottom-4 opacity-20" size={140}/>
     <p className="font-orbit text-xs tracking-[.3em]">NEXT EVENT — FICTIONAL</p><h3 className="font-cond text-4xl font-bold uppercase mt-1">Grand Prix Weekend</h3>
     <p className="text-white/80 text-sm mt-1">Countdown to Saturday 14:00 (demonstration timer)</p>
     <div className="grid grid-cols-4 gap-2 mt-5 text-center">{[[cd.d,'DAYS'],[cd.h,'HRS'],[cd.m,'MIN'],[cd.s,'SEC']].map(([v,l])=>(<div key={l} className="bg-black/30 py-3 clip-tag"><p className="font-orbit text-2xl font-black">{String(v).padStart(2,'0')}</p><p className="text-[10px] tracking-widest">{l}</p></div>))}</div>
     <Link to="/race" className="inline-flex mt-6 bg-white text-black px-5 py-2.5 font-orbit text-sm clip-btn font-bold">GO TO RACE CENTRE</Link>
    </div>
   </div>
  </section>

  {/* RECENT SELECTION + QUICK ACCESS */}
  <section className="bg-graphite/60 border-y border-white/10"><div className="max-w-7xl mx-auto px-4 py-14">
   <SectionTitle kicker="YOUR RACE WEEKEND" title="Pick up where you left off"/>
   <div className="grid md:grid-cols-3 gap-5">
    <div className="bg-carbon border-l-4 p-5" style={{borderColor:driver.color}}><div className="flex items-center gap-3"><div className="w-12 h-12 rounded-full grid place-items-center font-orbit font-bold" style={{background:driver.color,color:'#0B0D10'}}>{driver.name.split(' ').map(w=>w[0]).join('')}</div><div><p className="font-orbit text-xs text-slate-400">SELECTED DRIVER #{driver.number}</p><p className="font-cond text-2xl font-bold uppercase">{driver.name}</p></div></div><div className="mt-4 space-y-3"><StatBar label="OVERALL" value={driver.overall} color={driver.color}/><StatBar label="SPEED" value={driver.speed} color="#00E5FF"/></div><Link to="/drivers" className="text-cyan2 font-orbit text-sm inline-flex mt-4 items-center gap-1">Change driver <ChevronRight size={14}/></Link></div>
    <div className="bg-carbon border-l-4 border-race p-5"><p className="font-orbit text-xs text-slate-400">YOUR CAR</p><p className="font-cond text-2xl font-bold uppercase mt-1">{car.name}</p><p className="text-sm text-slate-400">{config.livery} • {config.tyre} • {config.aero}<br/>Brake {config.brakeBalance}% • {config.transmission}</p><Link to="/garage" className="text-cyan2 font-orbit text-sm inline-flex mt-4 items-center gap-1">Open garage <Wrench size={14}/></Link></div>
    <div className="bg-carbon border-l-4 border-cyan2 p-5"><p className="font-orbit text-xs text-slate-400">SELECTED CIRCUIT</p><p className="font-cond text-2xl font-bold uppercase mt-1">{circuit.name}</p><p className="text-sm text-slate-400">{circuit.country} • {circuit.lengthKm} km • {circuit.corners} corners</p><Link to="/circuits" className="text-cyan2 font-orbit text-sm inline-flex mt-4 items-center gap-1">Change circuit <Map size={14}/></Link></div>
   </div>
   <div className="grid md:grid-cols-3 gap-4 mt-6">
    {[{to:'/garage',icon:Wrench,t:'Garage',d:'Tune tyres, aero and brakes. Stats update live.'},{to:'/drivers',icon:Users,t:'Drivers',d:'12 fictional drivers. Compare and select your ace.'},{to:'/circuits',icon:Map,t:'Circuits',d:'8 world circuits. Search, filter, preview layouts.'}].map(c=>(<Link key={c.to} to={c.to} className="group bg-graphite border border-white/10 p-5 hover:border-race transition"><c.icon className="text-race group-hover:scale-110 transition" size={26}/><p className="font-cond text-2xl font-bold uppercase mt-2">{c.t}</p><p className="text-sm text-slate-400">{c.d}</p></Link>))}
   </div>
  </div></section>

  {/* DRIVER SHOWCASE + STATS PREVIEW */}
  <section className="max-w-7xl mx-auto px-4 py-14"><SectionTitle kicker="ON THE GRID" title="Featured drivers" sub="Fictional roster created for this study. Open Drivers to search, filter, sort and compare all 12."/>
   <div className="grid md:grid-cols-3 gap-5">{DRIVERS.slice(0,3).map((d)=>(<motion.article key={d.id} whileHover={{y:-6}} className="bg-graphite border border-white/10 overflow-hidden"><div className="h-2" style={{background:d.color}}/><div className="p-5"><div className="flex justify-between"><span className="font-orbit text-4xl font-black" style={{color:d.color}}>#{d.number}</span><span className="font-orbit text-xs bg-white/5 px-2 py-1 h-fit">{d.overall} OVR</span></div><h3 className="font-cond text-3xl font-bold uppercase mt-1">{d.name}</h3><p className="text-xs text-slate-400 font-orbit">{d.nationality.toUpperCase()} • {d.team.toUpperCase()}</p><div className="space-y-2 mt-4"><StatBar label="SPEED" value={d.speed} color={d.color}/><StatBar label="CORNERING" value={d.cornering} color="#00E5FF"/><StatBar label="EXPERIENCE" value={d.experience} color="#00E676"/></div></div></motion.article>))}</div>
  </section>

  <section className="bg-graphite/60 border-y border-white/10"><div className="max-w-7xl mx-auto px-4 py-14 grid lg:grid-cols-2 gap-10">
   <div><SectionTitle kicker="TELEMETRY PREVIEW" title="Your racing footprint"/>
    {results.length? (<div><div className="grid grid-cols-3 gap-3 text-center">{[[results.length,'RACES'],[results[0].position==1?'P1':'P'+results[0].position,'LAST POS'],[Math.round(results.reduce((a,r)=>a+r.avgSpeedKmh,0)/results.length)+' km/h','AVG SPEED']].map(([v,l])=>(<div key={l} className="bg-carbon border border-white/10 py-4"><p className="font-orbit text-xl text-cyan2">{v}</p><p className="text-[10px] tracking-widest text-slate-500">{l}</p></div>))}</div><Link to="/statistics" className="text-cyan2 font-orbit text-sm inline-flex mt-4 items-center gap-1">View My Statistics <ChevronRight size={14}/></Link></div>)
    :(<div className="bg-carbon border border-dashed border-white/20 p-6 flex gap-4"><Trophy className="text-race shrink-0" size={32}/><div><p className="font-cond text-2xl font-bold uppercase">No race data yet</p><p className="text-sm text-slate-400">Complete your first race and your real local results will appear here — no fake achievements.</p><Link to="/race" className="inline-flex mt-3 items-center gap-2 bg-race px-4 py-2 font-orbit text-sm clip-btn"><Zap size={15}/> Race now</Link></div></div>)}
    <div className="mt-6 flex items-center gap-2 text-sm text-slate-400"><Gauge size={16} className="text-cyan2"/> Experience level: <span className="text-white font-orbit">{experience}</span> <span className="text-slate-600">(set it on the Statistics page)</span></div>
   </div>
   <div><SectionTitle kicker="PADOCK PRESS" title="Latest from the paddock"/>
    <div className="space-y-4">{NEWS.map(n=>(<article key={n.title} className="bg-carbon border border-white/10 p-4 flex gap-4"><Newspaper className="text-cyan2 shrink-0 mt-1" size={20}/><div><p className="text-[10px] font-orbit tracking-widest text-race">{n.tag} • {n.time}</p><h3 className="font-cond text-xl font-bold uppercase leading-tight">{n.title}</h3><p className="text-sm text-slate-400">{n.body}</p></div></article>))}</div>
   </div>
  </div></section>

  <section className="max-w-7xl mx-auto px-4 py-14"><div className="bg-gradient-to-r from-race to-red-700 p-8 md:p-10 clip-tag flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
   <div><p className="font-orbit text-xs tracking-[.3em] flex items-center gap-2"><Timer size={15}/> LIGHTS OUT IN…</p><h2 className="font-cond text-5xl font-bold uppercase">Ready when you are.</h2><p className="text-white/85 text-sm max-w-lg">Driver: {driver.name} • Car: {car.name} • Circuit: {circuit.name} ({useStore.getState().raceConfig.laps} laps, {useStore.getState().raceConfig.weather})</p></div>
   <Link to="/race" className="bg-white text-black px-7 py-3.5 font-orbit clip-btn font-black shrink-0">START YOUR RACE</Link></div>
   <p className="text-center text-xs text-slate-600 mt-10 font-orbit tracking-widest">APEX CIRCUIT — BEYOND THE LIMIT • SCROLL DEPTH & ENGAGEMENT ARE MEASURED (WITH CONSENT) FOR LAB 09</p>
  </section>
 </div>);
}
