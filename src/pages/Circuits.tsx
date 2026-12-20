import {useEffect,useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import {motion} from 'framer-motion';
import {Search,Check,ChevronRight,CloudSun,Clock3,Repeat,AlertTriangle} from 'lucide-react';
import {CIRCUITS} from '../data/circuits';
import {useStore} from '../store/useStore';
import CircuitSVG from '../components/racing/CircuitSVG';
import {SectionTitle,Chip} from '../components/common/ui';
import {trackEvent} from '../lib/clarity';
import type {RaceConfig} from '../types';
export default function Circuits(){
 const {circuit:selected,selectCircuit,raceConfig,setRaceConfig}=useStore();
 const [q,setQ]=useState(''); const [diff,setDiff]=useState<string>('All'); const [type,setType]=useState<string>('All'); const [focused,setFocused]=useState(selected.id); const [just,setJust]=useState(false);
 useEffect(()=>{setFocused(selected.id);},[selected.id]);
 const filtered=useMemo(()=>CIRCUITS.filter(c=>(diff==='All'||c.difficulty===diff)&&(type==='All'||c.type===type)&&`${c.name} ${c.country}`.toLowerCase().includes(q.trim().toLowerCase())),[q,diff,type]);
 const focus=CIRCUITS.find(c=>c.id===focused)||filtered[0]||CIRCUITS[0];
 const setRC=(p:Partial<RaceConfig>)=>setRaceConfig({...raceConfig,...p});
 const pick=(id:string)=>{selectCircuit(id); setJust(true); setTimeout(()=>setJust(false),2200);};
 return(<div className="max-w-7xl mx-auto px-4 py-10">
  <SectionTitle kicker="CIRCUIT EXPLORER" title="Pick your battlefield" sub="Schematic outlines only — statistics labelled demonstration are fictional for this study. Your circuit & race setup persist to Race Centre."/>
  <div className="bg-graphite border border-white/10 p-4 grid md:grid-cols-3 gap-4 items-end sticky top-[72px] z-20">
   <div><label htmlFor="csearch" className="text-xs font-orbit tracking-widest text-slate-400">SEARCH CIRCUIT / COUNTRY</label><div className="relative mt-1"><Search size={16} className="absolute left-3 top-3 text-slate-500"/><input id="csearch" value={q} onChange={e=>setQ(e.target.value)} placeholder="e.g. Monaco…" className="w-full bg-carbon border border-white/15 pl-9 pr-3 py-2.5"/></div></div>
   <div><p className="text-xs font-orbit tracking-widest text-slate-400 mb-2">DIFFICULTY</p><div className="flex flex-wrap gap-1.5">{['All','Moderate','Challenging','Expert'].map(d=>(<Chip key={d} active={diff===d} onClick={()=>{setDiff(d); trackEvent('driver_filter_used');}}>{d}</Chip>))}</div></div>
   <div><p className="text-xs font-orbit tracking-widest text-slate-400 mb-2">CIRCUIT TYPE</p><div className="flex flex-wrap gap-1.5">{(['All','Permanent','Street','Night'] as string[]).map(t=>(<Chip key={t} active={type===t} onClick={()=>{setType(t); trackEvent('driver_filter_used');}}>{t}</Chip>))}</div></div>
  </div>
  <p className="text-xs font-orbit text-slate-500 mt-3">{filtered.length} CIRCUIT{filtered.length!==1?'S':''} SHOWN • DEMONSTRATION STATISTICS</p>
  <div className="grid lg:grid-cols-3 gap-6 mt-4 items-start">
   <div className="lg:col-span-2">
    {filtered.length===0?(<div className="border border-dashed border-white/20 bg-graphite p-10 text-center"><AlertTriangle className="mx-auto text-slate-500" size={36}/><p className="font-cond text-3xl font-bold uppercase mt-3">No circuits match</p><p className="text-slate-400 text-sm">Adjust search or filters.</p><button onClick={()=>{setQ('');setDiff('All');setType('All');}} className="mt-4 bg-race px-5 py-2 font-orbit text-sm clip-btn">RESET FILTERS</button></div>)
    :(<div className="grid sm:grid-cols-2 gap-4">{filtered.map(c=>(<motion.article key={c.id} whileHover={{y:-4}} tabIndex={0} onKeyDown={e=>{if(e.key==='Enter')setFocused(c.id);}} onClick={()=>setFocused(c.id)} className={`bg-graphite border p-4 cursor-pointer ${focused===c.id?'border-cyan2':'border-white/10'} ${selected.id===c.id?'ring-2 ring-cyan2':''}`} aria-label={`${c.name} circuit`}>
     <div className="flex justify-between items-start"><div><h3 className="font-cond text-3xl font-bold uppercase leading-none">{c.name}</h3><p className="text-xs text-slate-400 font-orbit">{c.country.toUpperCase()} • {c.type.toUpperCase()}</p></div><span className={`text-[11px] font-orbit px-2 py-1 ${c.difficulty==='Expert'?'bg-race':c.difficulty==='Challenging'?'bg-amber-500 text-black':'bg-tele text-black'}`}>{c.difficulty.toUpperCase()}</span></div>
     <CircuitSVG seed={c.shapeSeed}/>
     <div className="grid grid-cols-4 gap-1 text-center text-xs">{[[c.lengthKm+' km','LENGTH'],[c.corners,'CORNERS'],[c.topSpeed+' km/h','TOP'],[c.recommendedTyre,'TYRE']].map(([v,l])=>(<div key={l} className="bg-carbon py-1.5"><p className="font-orbit">{v}</p><p className="text-[9px] text-slate-500 tracking-widest">{l}</p></div>))}</div>
     <p className="text-sm text-slate-400 mt-2">{c.characteristics}</p>
     <button onClick={e=>{e.stopPropagation();pick(c.id);}} className={`w-full mt-3 py-2 font-orbit text-sm clip-btn ${selected.id===c.id?'bg-cyan2 text-black':'bg-graphite2 border border-white/20 hover:border-cyan2'}`}>{selected.id===c.id?'✓ SELECTED CIRCUIT':'Select Circuit'}</button>
    </motion.article>))}</div>)}
   </div>
   <aside className="bg-graphite border border-white/10 sticky top-[220px]" aria-label="Circuit details">
    <div className="p-5"><p className="font-orbit text-cyan2 text-xs tracking-widest">CIRCUIT PREVIEW</p><h3 className="font-cond text-4xl font-bold uppercase">{focus.name}</h3><p className="text-sm text-slate-400">{focus.country} • {focus.lengthKm} km • {focus.corners} corners • {focus.difficulty} • {focus.type}</p>
    <CircuitSVG seed={focus.shapeSeed} color={selected.id===focus.id?'#00E676':'#00E5FF'}/>
    <p className="text-sm text-slate-300">{focus.desc}</p><p className="text-xs text-slate-500 mt-2">Characteristics: {focus.characteristics}. Recommended tyre: <b className="text-white">{focus.recommendedTyre}</b>. <span className="text-amber-400">Demonstration statistics.</span></p>
    {just&&selected.id===focus.id&&<p className="mt-3 bg-tele/15 border border-tele/50 text-tele px-3 py-2 text-sm flex gap-2 items-center"><Check size={15}/> {focus.name} confirmed. Race setup saved below.</p>}
    <div className="border-t border-white/10 mt-5 pt-4 space-y-4">
     <div><p className="font-orbit text-xs tracking-widest text-slate-400 flex items-center gap-2 mb-2"><CloudSun size={14}/> WEATHER SIMULATION</p><div className="flex gap-1.5 flex-wrap">{(['Dry','Wet','Mixed'] as const).map(w=>(<Chip key={w} active={raceConfig.weather===w} onClick={()=>setRC({weather:w})}>{w}</Chip>))}</div></div>
     <div><p className="font-orbit text-xs tracking-widest text-slate-400 flex items-center gap-2 mb-2"><Clock3 size={14}/> TIME OF DAY</p><div className="flex gap-1.5 flex-wrap">{(['Day','Night','Sunset'] as const).map(t=>(<Chip key={t} active={raceConfig.time===t} onClick={()=>setRC({time:t})}>{t}</Chip>))}</div></div>
     <div><p className="font-orbit text-xs tracking-widest text-slate-400 flex items-center gap-2 mb-2"><Repeat size={14}/> NUMBER OF LAPS</p><div className="flex gap-1.5 flex-wrap">{[1,2,3,5].map(n=>(<Chip key={n} active={raceConfig.laps===n} onClick={()=>setRC({laps:n})}>{n} lap{n>1?'s':''}</Chip>))}</div><p className="text-[11px] text-slate-500 mt-2">Wet weather lowers grip & top speed, Night/Sunset darken the track. These feed the simulation.</p></div>
    </div>
    <button onClick={()=>pick(focus.id)} className={`w-full mt-5 py-3 font-orbit clip-btn font-bold ${selected.id===focus.id?'bg-tele text-black':'bg-race'}`}>{selected.id===focus.id?'✓ CIRCUIT SELECTED':'SELECT THIS CIRCUIT'}</button>
    <Link to="/race" className="mt-3 flex items-center justify-center gap-2 border border-cyan2/50 text-cyan2 py-2.5 font-orbit text-sm hover:bg-cyan2/10">CONTINUE TO RACE <ChevronRight size={15}/></Link>
    </div>
   </aside>
  </div>
 </div>);
}
