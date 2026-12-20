import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {motion,AnimatePresence} from 'framer-motion';
import {RotateCcw,Save,Check,ChevronRight,Gauge} from 'lucide-react';
import {CARS,computeStats,LIVERY_COLORS} from '../data/cars';
import {useStore} from '../store/useStore';
import CarSVG from '../components/racing/CarSVG';
import {StatBar,SectionTitle,Chip} from '../components/common/ui';
import {trackEvent} from '../lib/clarity';
import type {Tyre,Aero} from '../types';
const LIVERIES=['Stealth Carbon','Classic Stripes','Neon Pulse','Heritage'];
export default function Garage(){
 const {car,config,setConfig,selectCar,resetConfig,driver,completeTask}=useStore();
 const stats=computeStats(car,config); const [saved,setSaved]=useState(false); const [compareId,setCompareId]=useState('c05');
 const timer=useRef<any>(null);
 useEffect(()=>{trackEvent('garage_opened');},[]);
 const update=(patch:Partial<typeof config>)=>{setConfig({...config,...patch}); completeTask('T03'); if(timer.current)clearTimeout(timer.current); timer.current=setTimeout(()=>trackEvent('car_customized'),600);};
 const save=()=>{trackEvent('configuration_saved'); setSaved(true); completeTask('T03'); setTimeout(()=>setSaved(false),2600);};
 const compCar=CARS.find(c=>c.id===compareId)||CARS[0]; const compStats=computeStats(compCar,{...config,color:compCar.baseColor});
 const rows:[string,number,number,string][]=[['Top speed',stats.topSpeed,compStats.topSpeed,'km/h'],['Acceleration',stats.acceleration,compStats.acceleration,''],['Handling',stats.handling,compStats.handling,''],['Braking',stats.braking,compStats.braking,''],['Aero efficiency',stats.aeroEff,compStats.aeroEff,''],['Tyre durability',stats.tyreDurability,compStats.tyreDurability,'']];
 return(<div className="max-w-7xl mx-auto px-4 py-10">
  <SectionTitle kicker="INTERACTIVE GARAGE" title="Build your machine" sub={`Driver: ${driver.name} #${driver.number}. Every control updates the stats below using transparent rules — softs are grippier but wear fast, low-drag wings add top speed at the cost of cornering.`}/>
  <div className="grid lg:grid-cols-5 gap-6 items-start">
   <div className="lg:col-span-3 space-y-5">
    <div className="bg-graphite border border-white/10 carbon p-4"><CarSVG color={config.color} livery={config.livery}/>
     <div className="flex flex-wrap justify-between gap-2 text-xs font-orbit text-slate-400"><span>{car.name} • {car.engine}</span><span className="text-tele">{config.tyre.toUpperCase()} TYRE • {config.aero.toUpperCase()}</span></div></div>
    <div className="bg-graphite border border-white/10 p-5">
     <p className="font-orbit text-xs tracking-widest text-slate-400 mb-3">1 · SELECT VEHICLE (6 FICTIONAL CARS)</p>
     <div className="grid sm:grid-cols-2 gap-3">{CARS.map(c=>(<button key={c.id} onClick={()=>selectCar(c.id)} aria-pressed={car.id===c.id} className={`text-left p-3 border ${car.id===c.id?'border-race bg-race/10':'border-white/10 bg-carbon hover:border-white/40'}`}><span className="w-6 h-6 inline-block align-middle mr-2" style={{background:c.baseColor}}/><span className="font-cond font-bold text-xl uppercase">{c.name}</span><span className="block text-xs text-slate-400 mt-1">{c.team} • Top {c.base.topSpeed} km/h • {c.desc}</span></button>))}</div>
    </div>
    <div className="bg-graphite border border-white/10 p-5 space-y-6">
     <div><p className="font-orbit text-xs tracking-widest text-slate-400 mb-2">2 · BODY COLOUR & LIVERY</p>
      <div className="flex flex-wrap gap-2">{LIVERY_COLORS.map(c=>(<button key={c} aria-label={`Colour ${c}`} aria-pressed={config.color===c} onClick={()=>update({color:c})} className={`w-10 h-10 border-2 ${config.color===c?'border-white scale-110':'border-white/20'}`} style={{background:c}}/>))}</div>
      <div className="flex flex-wrap gap-2 mt-3">{LIVERIES.map(l=>(<Chip key={l} active={config.livery===l} onClick={()=>update({livery:l})}>{l}</Chip>))}</div>
      <label className="block text-sm mt-4 font-semibold" htmlFor="customc">Custom colour <input id="customc" type="color" value={config.color} onChange={e=>update({color:e.target.value})} className="ml-3 align-middle w-12 h-8 bg-carbon border border-white/20"/></label></div>
     <div><p className="font-orbit text-xs tracking-widest text-slate-400 mb-2">3 · TYRE COMPOUND</p><div className="flex flex-wrap gap-2">{(['Soft','Medium','Hard'] as Tyre[]).map(t=>(<Chip key={t} active={config.tyre===t} onClick={()=>update({tyre:t})}>{t}{t==='Soft'?' · fast / wears':t==='Hard'?' · durable':' · balanced'}</Chip>))}</div></div>
     <div><p className="font-orbit text-xs tracking-widest text-slate-400 mb-2">4 · AERODYNAMICS</p><div className="flex flex-wrap gap-2">{(['High Downforce','Balanced','Low Drag'] as Aero[]).map(a=>(<Chip key={a} active={config.aero===a} onClick={()=>update({aero:a})}>{a}</Chip>))}</div></div>
     <div><label htmlFor="brake" className="font-orbit text-xs tracking-widest text-slate-400">5 · BRAKE BALANCE — FRONT BIAS: <span className="text-cyan2">{config.brakeBalance}%</span> <span className="normal-case tracking-normal text-slate-500">(sweet spot ≈52%)</span></label>
      <input id="brake" type="range" min={40} max={65} value={config.brakeBalance} onChange={e=>update({brakeBalance:Number(e.target.value)})} className="w-full mt-2"/><div className="flex justify-between text-[11px] text-slate-500"><span>40% rear-biased</span><span>65% front-biased</span></div></div>
     <div><p className="font-orbit text-xs tracking-widest text-slate-400 mb-2">6 · TRANSMISSION</p><div className="flex gap-2">{(['Automatic','Manual'] as const).map(t=>(<Chip key={t} active={config.transmission===t} onClick={()=>update({transmission:t})}>{t}</Chip>))}</div><p className="text-xs text-slate-500 mt-2">Manual adds a small acceleration feel bonus in Race Centre steering responsiveness (demonstration rule).</p></div>
    </div>
   </div>
   <aside className="lg:col-span-2 space-y-5 lg:sticky lg:top-24">
    <div className="bg-graphite border border-white/10 p-5">
     <p className="font-orbit text-xs tracking-widest flex items-center gap-2"><Gauge size={15} className="text-race"/> LIVE VEHICLE STATISTICS</p>
     <div className="space-y-3 mt-4"><StatBar label="TOP SPEED (km/h)" value={stats.topSpeed/3.6} color="#FF1801"/><StatBar label="ACCELERATION" value={stats.acceleration}/><StatBar label="HANDLING" value={stats.handling} color="#00E5FF"/><StatBar label="BRAKING" value={stats.braking} color="#00E676"/><StatBar label="AERO EFFICIENCY" value={stats.aeroEff} color="#FFB800"/><StatBar label="TYRE DURABILITY" value={stats.tyreDurability} color="#7C4DFF"/></div>
     <p className="font-orbit text-2xl mt-4">{stats.topSpeed} <span className="text-sm text-slate-400">km/h top speed</span></p>
     <AnimatePresence>{saved&&(<motion.p initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="mt-3 bg-tele/15 border border-tele/50 text-tele px-3 py-2 text-sm flex gap-2 items-center"><Check size={16}/> Configuration saved locally &amp; synced to Race Centre.</motion.p>)}</AnimatePresence>
     <div className="flex gap-2 mt-4"><button onClick={save} className="flex-1 bg-race py-3 font-orbit clip-btn inline-flex justify-center gap-2 items-center"><Save size={16}/> Save Configuration</button><button onClick={()=>{resetConfig(); trackEvent('car_customized');}} className="px-4 border border-white/20 font-orbit inline-flex items-center gap-2 hover:border-cyan2"><RotateCcw size={15}/> Reset</button></div>
    </div>
    <div className="bg-graphite border border-white/10 p-5">
     <label htmlFor="cmp" className="font-orbit text-xs tracking-widest text-slate-400">COMPARE AGAINST</label>
     <select id="cmp" value={compareId} onChange={e=>setCompareId(e.target.value)} className="w-full mt-1 bg-carbon border border-white/15 px-3 py-2.5">{CARS.filter(c=>c.id!==car.id).map(c=>(<option key={c.id} value={c.id}>{c.name}</option>))}</select>
     <table className="w-full text-sm mt-4"><thead><tr className="text-left text-slate-400 text-xs font-orbit"><th className="py-1">STAT</th><th>{car.name}</th><th>{compCar.name}</th></tr></thead><tbody>{rows.map(([l,a,b,u])=>(<tr key={l} className="border-t border-white/5"><td className="py-1.5 text-slate-300">{l}</td><td className={a>=b?'text-tele font-orbit':'text-white font-orbit'}>{a}{u}</td><td className={b>a?'text-cyan2 font-orbit':'text-slate-300 font-orbit'}>{b}{u}</td></tr>))}</tbody></table>
     <p className="text-[11px] text-slate-500 mt-2">Comparison reuses your current tyre/aero/brake settings on the rival car.</p>
    </div>
    <Link to="/circuits" className="flex items-center justify-between bg-cyan2/10 border border-cyan2/50 px-5 py-4 font-orbit hover:bg-cyan2/20">CONTINUE TO CIRCUITS <ChevronRight/></Link>
   </aside>
  </div>
 </div>);
}
