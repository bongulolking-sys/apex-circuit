import {useEffect,useState} from 'react';
import {motion,AnimatePresence} from 'framer-motion';
import {X,Play,Flag,Download} from 'lucide-react';
import {useStore} from '../../store/useStore';
import {TASK_DEFS,sessionToRows} from '../../lib/research';
import {download} from '../../lib/storage';
import {fmtDur} from '../common/ui';
export default function ResearchModal({open,onClose}:{open:boolean;onClose:()=>void}){
 const {research,startResearch,endResearch,clearResearch}=useStore();
 const [code,setCode]=useState(research.participantCode||''); const [rating,setRating]=useState<number|null>(research.rating); const [feedback,setFeedback]=useState(research.feedback||''); const [,force]=useState(0);
 useEffect(()=>{if(!open)return; const id=setInterval(()=>force(x=>x+1),1000); return()=>clearInterval(id);},[open]);
 useEffect(()=>{setCode(research.participantCode||''); setRating(research.rating); setFeedback(research.feedback||'');},[research.participantCode,research.rating,research.feedback]);
 const done=Object.values(research.tasks).filter(t=>t.status==='complete').length;
 const elapsed=research.startedAt?((research.endedAt?new Date(research.endedAt).getTime():Date.now())-new Date(research.startedAt).getTime()):0;
 const exportJSON=(rows:any[])=>download('apex-research.json',JSON.stringify({exportedAt:new Date().toISOString(),app_version:research.appVersion,session:research,rows},null,2),'application/json');
 const exportCSV=(rows:any[])=>{const keys=Object.keys(rows[0]||{participant_code:''}); const esc=(v:any)=>`"${String(v??'').replaceAll('"','""')}"`; download('apex-research.csv',[keys.join(','),...rows.map(r=>keys.map(k=>esc(r[k])).join(','))].join('\n'),'text/csv');};
 return(<AnimatePresence>{open&&(<motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="fixed inset-0 z-[60] bg-black/75 grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="UX Research Study" onClick={onClose}>
  <motion.div initial={{y:24,opacity:0}} animate={{y:0,opacity:1}} exit={{y:24,opacity:0}} onClick={e=>e.stopPropagation()} className="bg-graphite border border-white/15 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 relative">
   <button onClick={onClose} aria-label="Close research" className="absolute right-4 top-4 p-2"><X/></button>
   <p className="font-orbit text-cyan2 text-xs tracking-[.3em]">ACADEMIC USABILITY STUDY</p><h2 className="font-cond text-4xl font-bold uppercase mt-1">UX Research Study</h2>
   <p className="text-sm text-slate-400 mt-2">Optional. Tasks tick off only when you actually do them in the app. Times are measured locally. Exports stay on your device until you choose to share them.</p>
   <label className="block mt-5 text-sm font-semibold" htmlFor="rcode">Anonymous participant code <span className="text-slate-500">(masked from recordings)</span></label>
   <input id="rcode" data-clarity-mask="true" value={code} onChange={e=>setCode(e.target.value)} placeholder="e.g. P-042" className="mt-1 w-full bg-carbon border border-white/20 px-3 py-2.5" disabled={research.active||!!research.endedAt}/>
   <div className="flex flex-wrap gap-3 mt-4">
    {!research.active&&!research.endedAt&&<button onClick={()=>startResearch(code.trim())} className="inline-flex items-center gap-2 bg-race px-5 py-2.5 font-orbit text-sm clip-btn"><Play size={16}/> Start Research Session</button>}
    {research.active&&<button onClick={()=>endResearch(rating,feedback)} className="inline-flex items-center gap-2 bg-tele text-black px-5 py-2.5 font-orbit text-sm clip-btn font-bold"><Flag size={16}/> End Research Session</button>}
    {research.endedAt&&<p className="text-tele font-orbit text-sm py-2">SESSION ENDED — ready to export.</p>}
   </div>
   <div className="mt-6"><div className="flex justify-between text-xs font-orbit tracking-widest"><span>TASK PROGRESS {done}/6</span><span>SESSION {research.startedAt?fmtDur(elapsed):'0m 00s'} • {research.appVersion}</span></div><div className="h-2 bg-white/10 mt-2 skew-x-[-18deg]"><div className="h-full bg-cyan2 speedbar" style={{width:`${done/6*100}%`}}/></div></div>
   <ol className="mt-4 space-y-2">{TASK_DEFS.map(t=>{const s=research.tasks[t.id];return(<li key={t.id} className={`flex justify-between gap-3 border px-3 py-2.5 ${s?.status==='complete'?'border-tele/50 bg-tele/10':'border-white/10 bg-carbon'}`}><span><span className="font-orbit text-race mr-2">{t.code}</span>{t.instruction}</span><span className="font-orbit text-xs shrink-0">{s?.status==='complete'?`✓ ${s.durationMs!=null?fmtDur(s.durationMs):''}`:'PENDING'}</span></li>);})}</ol>
   <div className="grid md:grid-cols-2 gap-4 mt-6">
    <fieldset><legend className="text-sm font-semibold mb-2">Usability rating (optional)</legend><div className="flex gap-1" role="radiogroup" aria-label="Usability rating">{[1,2,3,4,5].map(n=>(<button key={n} role="radio" aria-checked={rating===n} onClick={()=>setRating(n)} className={`w-10 h-10 font-orbit border ${rating===n?'bg-race border-race':'border-white/20 bg-carbon'}`}>{n}</button>))}</div></fieldset>
    <div><label htmlFor="rfeed" className="text-sm font-semibold block mb-2">Feedback <span className="text-slate-500">(masked)</span></label><textarea id="rfeed" data-clarity-mask="true" value={feedback} onChange={e=>setFeedback(e.target.value)} rows={3} placeholder="What confused or delighted you?" className="w-full bg-carbon border border-white/20 px-3 py-2 text-sm"/></div>
   </div>
   {research.endedAt&&rating!=null&&<p className="text-xs text-slate-500 mt-2">Tip: rating/feedback above are saved on End. If you change them after ending, press End again is unavailable — export uses saved values.</p>}
   <div className="flex flex-wrap gap-3 mt-6 border-t border-white/10 pt-4">
    <button disabled={!research.startedAt} onClick={()=>exportJSON(sessionToRows(research))} className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 font-orbit text-sm clip-btn disabled:opacity-40"><Download size={15}/> Export JSON</button>
    <button disabled={!research.startedAt} onClick={()=>exportCSV(sessionToRows(research))} className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 font-orbit text-sm clip-btn disabled:opacity-40"><Download size={15}/> Export CSV</button>
    <button onClick={()=>{clearResearch(); setCode(''); setRating(null); setFeedback('');}} className="text-slate-400 text-sm underline px-2">Clear session</button>
   </div>
  </motion.div></motion.div>)}</AnimatePresence>);
}
