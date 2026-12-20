import {useEffect,useMemo,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {motion,AnimatePresence} from 'framer-motion';
import {Search,Check,ChevronRight,ArrowUpDown,UserX,Scale} from 'lucide-react';
import {DRIVERS,TEAMS} from '../data/drivers';
import {useStore} from '../store/useStore';
import {StatBar,SectionTitle} from '../components/common/ui';
import {trackEvent} from '../lib/clarity';
type SortKey='overall'|'speed'|'cornering'|'experience'|'aggression';
const SORTS:[SortKey,string][]=[['overall','Overall'],['speed','Speed'],['cornering','Cornering'],['experience','Experience'],['aggression','Aggression']];
const initials=(n:string)=>n.split(' ').map(w=>w[0]).join('');
export default function Drivers(){
 const {driver:selected,selectDriver}=useStore();
 const [q,setQ]=useState(''); const [team,setTeam]=useState('All'); const [min,setMin]=useState(80);
 const [sort,setSort]=useState<SortKey>('overall'); const [focused,setFocused]=useState(DRIVERS[0].id);
 const [compare,setCompare]=useState<string[]>([]); const [just,setJust]=useState(false); const searchTimer=useRef<any>(null);
 const filtered=useMemo(()=>DRIVERS.filter(d=>(team==='All'||d.team===team)&&d.overall>=min&&d.name.toLowerCase().includes(q.trim().toLowerCase())).sort((a,b)=>b[sort]-a[sort]),[q,team,min,sort]);
 const focusDriver=DRIVERS.find(d=>d.id===focused)||filtered[0]||DRIVERS[0];
 useEffect(()=>{if(filtered.length===0)trackEvent('task_error');},[filtered.length]);
 const onSearch=(v:string)=>{setQ(v); if(searchTimer.current)clearTimeout(searchTimer.current); searchTimer.current=setTimeout(()=>{if(v.trim()){trackEvent('driver_search_used');}},450);};
 const applyFilter=(fn:()=>void)=>{fn(); trackEvent('driver_filter_used');};
 const toggleCompare=(id:string)=>setCompare(c=>c.includes(id)?c.filter(x=>x!==id):c.length>=2?[c[1],id]:[...c,id]);
 const pick=(id:string)=>{selectDriver(id); setJust(true); setTimeout(()=>setJust(false),2200);};
 return(<div className="max-w-7xl mx-auto px-4 py-10">
  <SectionTitle kicker="DRIVER SELECTION" title="Choose your ace" sub={`12 fictional drivers. Current pick: ${selected.name} #${selected.number}. Selection persists across the whole app.`}/>
  <div className="bg-graphite border border-white/10 p-4 grid md:grid-cols-4 gap-4 items-end sticky top-[72px] z-20">
   <div><label htmlFor="dsearch" className="text-xs font-orbit tracking-widest text-slate-400">SEARCH BY NAME</label><div className="relative mt-1"><Search size={16} className="absolute left-3 top-3 text-slate-500"/><input id="dsearch" value={q} onChange={e=>onSearch(e.target.value)} placeholder="e.g. Sato…" className="w-full bg-carbon border border-white/15 pl-9 pr-3 py-2.5"/></div></div>
   <div><label htmlFor="dteam" className="text-xs font-orbit tracking-widest text-slate-400">TEAM</label><select id="dteam" value={team} onChange={e=>applyFilter(()=>setTeam(e.target.value))} className="w-full mt-1 bg-carbon border border-white/15 px-3 py-2.5"><option>All</option>{TEAMS.map(t=>(<option key={t}>{t}</option>))}</select></div>
   <div><label htmlFor="dmin" className="text-xs font-orbit tracking-widest text-slate-400">MIN OVERALL: <span className="text-cyan2">{min}</span></label><input id="dmin" type="range" min={80} max={90} value={min} onChange={e=>applyFilter(()=>setMin(Number(e.target.value)))} className="w-full mt-3"/></div>
   <div><label htmlFor="dsort" className="text-xs font-orbit tracking-widest text-slate-400 flex items-center gap-1"><ArrowUpDown size={12}/> SORT BY</label><select id="dsort" value={sort} onChange={e=>applyFilter(()=>setSort(e.target.value as SortKey))} className="w-full mt-1 bg-carbon border border-white/15 px-3 py-2.5">{SORTS.map(([k,l])=>(<option key={k} value={k}>{l}</option>))}</select></div>
  </div>
  <p className="text-xs text-slate-500 mt-3 font-orbit">{filtered.length} DRIVER{filtered.length!==1?'S':''} SHOWN {compare.length?`• ${compare.length} selected to compare`:''}</p>
  <div className="grid lg:grid-cols-3 gap-6 mt-4 items-start">
   <div className="lg:col-span-2">
    {filtered.length===0? (<div className="border border-dashed border-white/20 bg-graphite p-10 text-center"><UserX className="mx-auto text-slate-500" size={40}/><p className="font-cond text-3xl font-bold uppercase mt-3">No drivers found</p><p className="text-slate-400 text-sm">Try a different name, team or lower the minimum rating.</p><button onClick={()=>{setQ('');setTeam('All');setMin(80);}} className="mt-4 bg-race px-5 py-2 font-orbit text-sm clip-btn">RESET FILTERS</button></div>)
    :(<div className="grid sm:grid-cols-2 gap-4">{filtered.map(d=>(<motion.article key={d.id} whileHover={{y:-4}} className={`bg-graphite border p-4 cursor-pointer ${focused===d.id?'border-cyan2':'border-white/10'} ${selected.id===d.id?'ring-2 ring-race':''}`} onClick={()=>setFocused(d.id)} tabIndex={0} onKeyDown={e=>{if(e.key==='Enter')setFocused(d.id);}} aria-label={`${d.name} details`}>
      <div className="flex gap-3 items-center"><div className="w-14 h-14 rounded-full grid place-items-center font-orbit font-bold text-lg shrink-0" style={{background:d.color,color:'#0B0D10'}}>{initials(d.name)}</div>
      <div className="min-w-0"><p className="font-orbit text-[11px] text-slate-400">#{d.number} • {d.nationality.toUpperCase()}</p><h3 className="font-cond text-2xl font-bold uppercase leading-none truncate">{d.name}</h3><p className="text-xs" style={{color:d.color}}>{d.team}</p></div>
      <span className="ml-auto font-orbit text-xl" style={{color:d.color}}>{d.overall}<span className="text-[10px] block text-slate-500 tracking-widest">OVR</span></span></div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4"><StatBar label="SPEED" value={d.speed} color={d.color}/><StatBar label="CORNERING" value={d.cornering} color="#00E5FF"/><StatBar label="EXPERIENCE" value={d.experience} color="#00E676"/><StatBar label="AGGRESSION" value={d.aggression} color="#FFB800"/></div>
      <div className="flex gap-2 mt-4"><button onClick={e=>{e.stopPropagation();pick(d.id);}} className={`flex-1 py-2 font-orbit text-sm clip-btn ${selected.id===d.id?'bg-tele text-black':'bg-race'}`}>{selected.id===d.id?'✓ SELECTED':'Select Driver'}</button><button aria-label={`Compare ${d.name}`} onClick={e=>{e.stopPropagation();toggleCompare(d.id);}} className={`px-3 py-2 border font-orbit text-sm ${compare.includes(d.id)?'bg-cyan2 text-black border-cyan2':'border-white/20'}`}><Scale size={15}/></button></div>
     </motion.article>))}</div>)}
    {compare.length===2&&(<div className="mt-6 bg-graphite border border-cyan2/40 p-5"><p className="font-orbit text-cyan2 text-xs tracking-widest flex items-center gap-2"><Scale size={14}/> HEAD-TO-HEAD</p>
     {(()=>{const [a,b]=compare.map(id=>DRIVERS.find(d=>d.id===id)!); return(<div className="grid grid-cols-3 gap-3 mt-3 items-center text-center"><div><p className="font-cond text-2xl font-bold uppercase" style={{color:a.color}}>{a.name}</p><p className="font-orbit text-3xl">{a.overall}</p></div><div className="space-y-2 text-xs">{SORTS.map(([k,l])=>(<p key={k}><span className="text-slate-400">{l}</span><br/><span className={a[k]===Math.max(a[k],b[k])?'text-tele font-orbit':'text-slate-300'}>{a[k]}</span> vs <span className={b[k]===Math.max(a[k],b[k])?'text-tele font-orbit':'text-slate-300'}>{b[k]}</span></p>))}</div><div><p className="font-cond text-2xl font-bold uppercase" style={{color:b.color}}>{b.name}</p><p className="font-orbit text-3xl">{b.overall}</p></div></div>);})()}</div>)}
   </div>
   <aside className="bg-graphite border border-white/10 sticky top-[210px]" aria-label="Selected driver details">
    <div className="h-2" style={{background:focusDriver.color}}/>
    <div className="p-5"><p className="font-orbit text-xs tracking-widest text-slate-400">DRIVER PROFILE</p>
     <div className="flex items-center gap-3 mt-2"><div className="w-16 h-16 rounded-full grid place-items-center font-orbit font-black text-xl" style={{background:focusDriver.color,color:'#0B0D10'}}>{initials(focusDriver.name)}</div><div><h3 className="font-cond text-3xl font-bold uppercase leading-none">{focusDriver.name}</h3><p className="text-sm text-slate-400">#{focusDriver.number} • {focusDriver.nationality} • {focusDriver.team}</p><p className="text-xs font-orbit" style={{color:focusDriver.color}}>{focusDriver.style.toUpperCase()}</p></div></div>
     <p className="text-sm text-slate-300 mt-4">{focusDriver.bio}</p>
     <div className="space-y-3 mt-4"><StatBar label="SPEED" value={focusDriver.speed} color={focusDriver.color}/><StatBar label="CORNERING" value={focusDriver.cornering} color="#00E5FF"/><StatBar label="EXPERIENCE" value={focusDriver.experience} color="#00E676"/><StatBar label="AGGRESSION" value={focusDriver.aggression} color="#FFB800"/><StatBar label="OVERALL" value={focusDriver.overall} color="#F5F7FA"/></div>
     <AnimatePresence>{just&&selected.id===focusDriver.id&&(<motion.p initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={{opacity:0}} className="mt-4 bg-tele/15 border border-tele/50 text-tele px-3 py-2 text-sm flex items-center gap-2"><Check size={16}/> {focusDriver.name} confirmed as your driver.</motion.p>)}</AnimatePresence>
     <button onClick={()=>pick(focusDriver.id)} className={`w-full mt-4 py-3 font-orbit clipped clip-btn font-bold ${selected.id===focusDriver.id?'bg-tele text-black':'bg-race'}`}>{selected.id===focusDriver.id?'✓ YOUR DRIVER':'SELECT THIS DRIVER'}</button>
     <Link to="/garage" className="mt-3 flex items-center justify-center gap-2 border border-white/15 py-2.5 font-orbit text-sm hover:border-cyan2">CONFIGURE CAR <ChevronRight size={15}/></Link>
    </div>
   </aside>
  </div>
 </div>);
}
