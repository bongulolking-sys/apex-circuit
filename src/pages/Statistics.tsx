import {useEffect,useMemo,useState} from 'react';
import {Link} from 'react-router-dom';
import {ResponsiveContainer,LineChart,Line,XAxis,YAxis,CartesianGrid,Tooltip,BarChart,Bar} from 'recharts';
import {Trophy,Timer,Gauge,Clock3,Trash2,AlertTriangle,Flag,Play} from 'lucide-react';
import {useStore} from '../store/useStore';
import {DRIVERS} from '../data/drivers'; import {CARS} from '../data/cars'; import {CIRCUITS} from '../data/circuits';
import {SectionTitle,fmtTime,fmtDur} from '../components/common/ui';
import {trackEvent} from '../lib/clarity';
import type {ExperienceLevel} from '../types';
export default function Statistics(){
 const {results,driver,car,circuit,resetStats,experience,setExperience,completeTask}=useStore();
 const [confirm,setConfirm]=useState(false);
 useEffect(()=>{trackEvent('statistics_viewed'); completeTask('T06');},[]);
 const stats=useMemo(()=>{
  if(!results.length)return null;
  const bestLap=Math.min(...results.map(r=>r.bestLapSec??Infinity));
  const avg=results.reduce((a,r)=>a+r.avgSpeedKmh,0)/results.length;
  const total=results.reduce((a,r)=>a+r.totalTimeSec,0);
  const fav=(key:'circuitId'|'carId')=>{const m=new Map<string,number>(); results.forEach(r=>m.set(r[key],(m.get(r[key])||0)+1)); return [...m.entries()].sort((a,b)=>b[1]-a[1])[0]?.[0];};
  return {bestLap:isFinite(bestLap)?bestLap:null,avg:Math.round(avg),total,favCircuit:CIRCUITS.find(c=>c.id===fav('circuitId'))?.name||'—',favCar:CARS.find(c=>c.id===fav('carId'))?.name||'—',wins:results.filter(r=>r.position===1).length,podiums:results.filter(r=>r.position<=3).length};
 },[results]);
 const chartData=results.slice().reverse().map((r,i)=>({race:i+1,best:r.bestLapSec?Number(r.bestLapSec.toFixed(2)):null,avg:r.avgSpeedKmh,circuit:CIRCUITS.find(c=>c.id===r.circuitId)?.name||r.circuitId}));
 const byCircuit=useMemo(()=>{const m=new Map<string,number>(); results.forEach(r=>m.set(r.circuitId,(m.get(r.circuitId)||0)+1)); return [...m.entries()].map(([id,n])=>({name:CIRCUITS.find(c=>c.id===id)?.name||id,Races:n}));},[results]);
 if(!results.length)return(<div className="max-w-7xl mx-auto px-4 py-10">
  <SectionTitle kicker="MY STATISTICS" title="Your racing record" sub="Real locally-recorded results only — no invented achievements. This is racing data, separate from Microsoft Clarity UX analytics (heatmaps/recordings)."/>
  <div className="bg-graphite border border-dashed border-white/20 p-10 text-center max-w-2xl mx-auto"><Trophy size={44} className="mx-auto text-race"/><p className="font-cond text-4xl font-bold uppercase mt-3">No races completed yet</p><p className="text-slate-400 mt-2">Your first finish will start your record: best lap, average speed, favourite circuit and lap progression.</p><Link to="/race" className="inline-flex mt-5 items-center gap-2 bg-race px-6 py-3 font-orbit clip-btn"><Play size={16}/> Start Your First Race</Link></div>
  <div className="max-w-2xl mx-auto mt-6 bg-graphite border border-white/10 p-5"><p className="font-orbit text-xs tracking-widest text-slate-400">CURRENT PROFILE</p><p className="mt-2">{driver.name} #{driver.number} • {car.name} • {circuit.name}</p><ExperiencePicker experience={experience} setExperience={setExperience}/></div>
 </div>);
 return(<div className="max-w-7xl mx-auto px-4 py-10">
  <SectionTitle kicker="MY STATISTICS" title="Your racing record" sub="Computed from your actual race finishes on this device. Clarity UX analytics (below) is a separate system for the Lab 09 study."/>
  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
   {[{icon:Flag,l:'RACES COMPLETED',v:results.length},{icon:Timer,l:'BEST LAP',v:fmtTime(stats!.bestLap)},{icon:Gauge,l:'AVERAGE SPEED',v:stats!.avg+' km/h'},{icon:Clock3,l:'TOTAL RACING TIME',v:fmtDur(stats!.total*1000)}].map(x=>(<div key={x.l} className="bg-graphite border border-white/10 p-4 text-center"><x.icon className="mx-auto text-race" size={20}/><p className="font-orbit text-xl mt-1">{x.v}</p><p className="text-[10px] tracking-widest text-slate-500">{x.l}</p></div>))}
  </div>
  <div className="grid lg:grid-cols-3 gap-5 mt-5">
   <div className="lg:col-span-2 bg-graphite border border-white/10 p-5"><p className="font-orbit text-xs tracking-widest text-cyan2">LAP-TIME PROGRESSION (BEST LAP PER RACE, SECONDS)</p>
    <div className="h-64 mt-3"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData}><CartesianGrid stroke="#2a3040"/><XAxis dataKey="race" stroke="#9AA3B2" label={{value:'Race #',position:'insideBottom',fill:'#9AA3B2'}}/><YAxis stroke="#9AA3B2" domain={['dataMin - 2','dataMax + 2']}/><Tooltip contentStyle={{background:'#171A21',border:'1px solid #333'}} formatter={(v:any)=>[v+'s','Best lap']}/><Line type="monotone" dataKey="best" stroke="#00E5FF" strokeWidth={3} dot={{fill:'#FF1801'}} connectNulls/></LineChart></ResponsiveContainer></div>
    <p className="font-orbit text-xs tracking-widest text-slate-400 mt-5 mb-2">RACES BY CIRCUIT</p><div className="h-36"><ResponsiveContainer width="100%" height="100%"><BarChart data={byCircuit}><CartesianGrid stroke="#2a3040"/><XAxis dataKey="name" stroke="#9AA3B2" tick={{fontSize:11}}/><YAxis stroke="#9AA3B2" allowDecimals={false}/><Tooltip contentStyle={{background:'#171A21',border:'1px solid #333'}}/><Bar dataKey="Races" fill="#FF1801"/></BarChart></ResponsiveContainer></div>
   </div>
   <aside className="space-y-4">
    <div className="bg-graphite border border-white/10 p-5"><p className="font-orbit text-xs tracking-widest text-slate-400">PROFILE</p><p className="font-cond text-3xl font-bold uppercase mt-1">{driver.name} <span className="text-cyan2">#{driver.number}</span></p><p className="text-sm text-slate-400">{driver.nationality} • {driver.team} • Overall {driver.overall}</p><ExperiencePicker experience={experience} setExperience={setExperience}/></div>
    <div className="bg-graphite border border-white/10 p-5 space-y-2 text-sm"><p className="font-orbit text-xs tracking-widest text-slate-400">CAREER HIGHLIGHTS (REAL)</p>
     <p>Favourite circuit: <b className="text-white">{stats!.favCircuit}</b></p><p>Most selected vehicle: <b className="text-white">{stats!.favCar}</b></p><p>Wins: <b className="font-orbit text-tele">{stats!.wins}</b> • Podiums: <b className="font-orbit text-cyan2">{stats!.podiums}</b></p><p className="text-slate-500 text-xs">Counts of wins/podiums from stored finishes only.</p></div>
    <div className="bg-graphite border border-white/10 p-5"><p className="font-orbit text-xs tracking-widest text-slate-400">DATA & CLARITY</p><p className="text-sm text-slate-400 mt-2">Racing statistics above live in your browser (LocalStorage). Microsoft Clarity separately records behavioural UX signals — heatmaps, recordings, rage/dead clicks — only with consent and a configured Project ID. They are different datasets.</p></div>
    <div className="border border-race/50 bg-race/5 p-5"><p className="font-orbit text-xs tracking-widest text-race flex items-center gap-2"><Trash2 size={14}/> DANGER ZONE</p>
     {!confirm?(<button onClick={()=>setConfirm(true)} className="mt-3 text-sm underline text-red-300">Reset Statistics</button>):(<div><p className="text-sm flex gap-2 mt-2"><AlertTriangle size={16} className="text-amber-400 shrink-0"/> This permanently deletes {results.length} race result(s) from this device. Continue?</p><div className="flex gap-2 mt-3"><button onClick={()=>{resetStats(); setConfirm(false);}} className="bg-race px-4 py-2 font-orbit text-sm clip-btn">Yes, reset</button><button onClick={()=>setConfirm(false)} className="bg-white/10 px-4 py-2 font-orbit text-sm clip-btn">Cancel</button></div></div>)}
    </div>
   </aside>
  </div>
  <div className="bg-graphite border border-white/10 p-5 mt-5"><p className="font-orbit text-xs tracking-widest text-slate-400 mb-3">RECENT RACE RESULTS</p>
   <div className="overflow-x-auto"><table className="w-full text-sm min-w-[720px]"><thead><tr className="text-left text-slate-400 font-orbit text-xs"><th className="py-2">DATE</th><th>DRIVER</th><th>CAR</th><th>CIRCUIT</th><th>POS</th><th>TOTAL</th><th>BEST LAP</th><th>AVG</th><th>LAPS</th></tr></thead><tbody>{results.map(r=>(<tr key={r.id} className="border-t border-white/5"><td className="py-2.5">{new Date(r.date).toLocaleDateString()}</td><td>{DRIVERS.find(d=>d.id===r.driverId)?.name||r.driverId}</td><td>{CARS.find(c=>c.id===r.carId)?.name||r.carId}</td><td>{CIRCUITS.find(c=>c.id===r.circuitId)?.name||r.circuitId}</td><td><span className={`font-orbit ${r.position===1?'text-tele':r.position<=3?'text-cyan2':''}`}>P{r.position}</span></td><td className="font-orbit">{fmtTime(r.totalTimeSec)}</td><td className="font-orbit">{fmtTime(r.bestLapSec)}</td><td>{r.avgSpeedKmh} km/h</td><td>{r.laps} ({r.weather}/{r.time})</td></tr>))}</tbody></table></div>
   <Link to="/" className="inline-flex mt-4 text-cyan2 font-orbit text-sm">← Return home (completes T06 journey)</Link>
  </div>
 </div>);
}
function ExperiencePicker({experience,setExperience}:{experience:ExperienceLevel;setExperience:(e:ExperienceLevel)=>void}){
 return(<div className="mt-3"><label htmlFor="exp" className="text-xs font-orbit tracking-widest text-slate-400">RACING EXPERIENCE LEVEL</label><select id="exp" value={experience} onChange={e=>setExperience(e.target.value as ExperienceLevel)} className="w-full mt-1 bg-carbon border border-white/15 px-3 py-2">{(['Rookie','Club Racer','Semi-Pro','Elite'] as ExperienceLevel[]).map(e=>(<option key={e}>{e}</option>))}</select></div>);
}
