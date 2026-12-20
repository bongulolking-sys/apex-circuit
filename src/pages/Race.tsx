import {useEffect,useMemo,useRef,useState,useCallback} from 'react';
import {Link} from 'react-router-dom';
import {motion,AnimatePresence} from 'framer-motion';
import {Play,Pause,RotateCcw,Flag,Timer,Gauge,Wind,Disc3,ChevronLeft,ChevronRight,ArrowUp,ArrowDown,OctagonPause,Keyboard,Smartphone,Trophy,Users,Wrench,Map,Check} from 'lucide-react';
import {useStore} from '../store/useStore';
import {computeStats} from '../data/cars';
import {DRIVERS} from '../data/drivers';
import {circuitPoints} from '../components/racing/CircuitSVG';
import {SectionTitle,fmtTime} from '../components/common/ui';
import {trackEvent} from '../lib/clarity';
type Phase='pre'|'countdown'|'racing'|'paused'|'finished';
interface Opp{id:number;name:string;color:string;prog:number;lat:number;lap:number;pace:number;finishedAt:number|null;totalProg:number;speed:number}
const W=960,H=560;
const OPP_COLORS=['#FFB800','#00E676','#7C4DFF','#FF2E88','#2E7CF6'];
export default function Race(){
 const {driver,car,config,circuit,raceConfig,addResult,results}=useStore();
 const stats=useMemo(()=>computeStats(car,config),[car,config]);
 const effLenKm=circuit.lengthKm*0.32;
 const maxSpeed=useMemo(()=>{let m=stats.topSpeed; if(raceConfig.weather==='Wet')m*=0.82; if(raceConfig.weather==='Mixed')m*=0.93; if(config.tyre==='Soft')m*=1.01; if(config.tyre==='Hard')m*=0.97; return m;},[stats,raceConfig.weather,config.tyre]);
 const canvasRef=useRef<HTMLCanvasElement|null>(null);
 const [phase,setPhase]=useState<Phase>('pre'); const [lights,setLights]=useState(0); const [countMsg,setCountMsg]=useState('');
 const [hud,setHud]=useState({speed:0,gear:1,lap:1,pos:1,tyre:100,throttle:false,brake:false,prog:0,raceTime:0,bestLap:null as number|null,curLap:0,off:false});
 const [final,setFinal]=useState<any>(null); const [err,setErr]=useState('');
 const keys=useRef<Record<string,boolean>>({}); const touch=useRef<Record<string,boolean>>({});
 const sim=useRef<any>(null); const raf=useRef<number>(0); const lastHud=useRef(0); const savedRef=useRef(false);
 const track=useMemo(()=>circuitPoints(circuit.shapeSeed,72).map(p=>({x:p.x/320*W,y:p.y/220*H})),[circuit.shapeSeed]);
 const curvature=useMemo(()=>track.map((p,i)=>{const a=track[(i-1+track.length)%track.length],b=track[(i+1)%track.length]; const v1={x:p.x-a.x,y:p.y-a.y},v2={x:b.x-p.x,y:b.y-p.y}; const cross=Math.abs(v1.x*v2.y-v1.y*v2.x); const l1=Math.hypot(v1.x,v1.y)||1,l2=Math.hypot(v2.x,v2.y)||1; return cross/(l1*l2);}),[track]);
 const curveAt=(prog:number)=>{const idx=Math.floor(((prog%1)+1)%1*track.length)%track.length; return curvature[idx]||0;};
 const pointAt=(prog:number,lat:number)=>{
  const n=track.length; const f=(((prog%1)+1)%1)*n; const i=Math.floor(f)%n, j=(i+1)%n, t=f-Math.floor(f);
  const p=track[i],q=track[j]; const x=p.x+(q.x-p.x)*t,y=p.y+(q.y-p.y)*t;
  const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1; const nx=-dy/l,ny=dx/l;
  const half=40; return {x:x+nx*lat*half,y:y+ny*lat*half,ang:Math.atan2(dy,dx)};
 };
 const makeOpps=useCallback(():Opp[]=>{
  const names=DRIVERS.filter(d=>d.id!==driver.id).slice(0,5);
  return names.map((d,i)=>({id:i,name:d.name,color:OPP_COLORS[i],prog:0.015*i,lat:[-0.35,0.3,-0.15,0.45,-0.5][i],lap:0,pace:0.80+ (i*0.035)+Math.max(0,(d.overall-84))*0.006,finishedAt:null,totalProg:i*0.015,speed:0}));
 },[driver.id]);
 const initSim=useCallback(()=>{sim.current={prog:0,lat:0,speed:0,lap:0,totalProg:0,raceTime:0,lapStart:0,bestLap:null as number|null,lapTimes:[] as number[],tyre:100,opp:makeOpps(),finished:false,startTs:Date.now()}; savedRef.current=false;},[makeOpps]);
 useEffect(()=>{initSim(); setPhase('pre'); setFinal(null); setErr(''); drawIdle();},[circuit.id,car.id,driver.id,raceConfig.weather,raceConfig.laps,initSim]); // eslint-disable-line
 function drawCar(ctx:CanvasRenderingContext2D,x:number,y:number,ang:number,color:string,label?:string){
  ctx.save(); ctx.translate(x,y); ctx.rotate(ang);
  ctx.fillStyle='rgba(0,0,0,.4)'; ctx.fillRect(-16,-9,34,22);
  ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(20,0); ctx.lineTo(8,-9); ctx.lineTo(-14,-9); ctx.lineTo(-18,-5); ctx.lineTo(-18,5); ctx.lineTo(-14,9); ctx.lineTo(8,9); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#0B0D10'; ctx.fillRect(-4,-6,10,12); ctx.fillRect(10,-3,6,6);
  ctx.fillStyle='#111'; ctx.fillRect(-16,-13,5,5); ctx.fillRect(10,-13,6,5); ctx.fillRect(-16,8,5,5); ctx.fillRect(10,8,6,5);
  ctx.restore();
  if(label){ctx.font='700 11px Orbitron';ctx.fillStyle='#fff';ctx.strokeStyle='#000';ctx.lineWidth=3; unsignedLabel(ctx,label,x,y-20);}
  function unsignedLabel(c:CanvasRenderingContext2D,t:string,xx:number,yy:number){c.strokeText(t,xx-ctx.measureText(t).width/2,yy);c.fillText(t,xx-ctx.measureText(t).width/2,yy);}
 }
 function drawScene(prog:number,lat:number,opps:Opp[]){
  const cv=canvasRef.current; if(!cv)return; const ctx=cv.getContext('2d'); if(!ctx)return;
  ctx.fillStyle=raceConfig.time==='Night'?'#070a12':raceConfig.time==='Sunset'?'#1a1220':'#12251c'; ctx.fillRect(0,0,W,H);
  // grass texture dots deterministic
  ctx.fillStyle='rgba(255,255,255,.04)'; for(let i=0;i<70;i++){ctx.fillRect((i*137)%W,(i*89)%H,18,3);}
  const trace=(width:number,style:string|CanvasGradient,dash?:number[])=>{ctx.beginPath(); track.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y)); ctx.closePath(); ctx.lineWidth=width; ctx.strokeStyle=style; ctx.setLineDash(dash||[]); ctx.lineJoin='round'; ctx.stroke(); ctx.setLineDash([]);};
  trace(88,'#F5F7FA'); trace(80, raceConfig.weather==='Wet'?'#2b2f38':'#23262e');
  trace(80,'rgba(0,0,0,0)'); // noop keep
  // red-white kerbs segments
  for(let i=0;i<track.length;i+=2){const p=track[i],q=track[(i+1)%track.length]; ctx.beginPath(); ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y); ctx.lineWidth=6; ctx.strokeStyle=i%(4)===0?'#FF1801':'rgba(245,247,250,.9)'; ctx.stroke();}
  trace(2,'rgba(245,247,250,.65)',[14,16]);
  // start line
  const sp=pointAt(0,0); ctx.save(); ctx.translate(sp.x,sp.y); ctx.rotate(sp.ang+Math.PI/2); for(let r=0;r<4;r++)for(let c=0;c<8;c++){ctx.fillStyle=(r+c)%2?'#0B0D10':'#F5F7FA'; ctx.fillRect(-32+c*8,-10+r*5,8,5);} ctx.restore();
  opps.forEach(o=>{const pt=pointAt(o.prog,o.lat); drawCar(ctx,pt.x,pt.y,pt.ang,o.color);});
  const pp=pointAt(prog,lat); drawCar(ctx,pp.x,pp.y,pp.ang,config.color,'YOU');
 }
 function drawIdle(){const s=sim.current; if(s) drawScene(s.prog,s.lat,s.opp); else {drawScene(0,0,makeOpps());}}
 // keyboard
 useEffect(()=>{
  const down=(e:KeyboardEvent)=>{const k=e.key.toLowerCase(); if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault(); keys.current[k]=true; if(e.key==='Escape'&&phase==='racing'){setPhase('paused'); trackEvent('race_paused');} else if(e.key==='Escape'&&phase==='paused')setPhase('racing');};
  const up=(e:KeyboardEvent)=>{keys.current[e.key.toLowerCase()]=false;};
  window.addEventListener('keydown',down); window.addEventListener('keyup',up); return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);};
 },[phase]);
 const isDown=(...ks:string[])=>ks.some(k=>keys.current[k]||touch.current[k]);
 const startRace=()=>{
  initSim(); setFinal(null); setErr(''); setPhase('countdown'); setLights(0); setCountMsg('WAIT FOR THE LIGHTS…');
  let step=0; const seq=[()=>{setLights(1);setCountMsg('LIGHT 1…');},()=>{setLights(2);},()=>{setLights(3);},()=>{setLights(0); setCountMsg('LIGHTS OUT!'); setPhase('racing'); trackEvent('race_started');}];
  const id=setInterval(()=>{ if(step<seq.length)seq[step++](); else clearInterval(id); },850);
  // store interval id on ref via closure cleanup ignored - short lived
 };
 const finishRace=useCallback((s:any)=>{
  const totalProgPlayer=s.totalProg; const ahead=s.opp.filter((o:any)=>o.totalProg>totalProgPlayer).length;
  const pos=ahead+1; const avg=s.raceTime>0?(effLenKm*raceConfig.laps)/(s.raceTime/3600):0;
  const res={id:Date.now().toString(),date:new Date().toISOString(),driverId:driver.id,carId:car.id,circuitId:circuit.id,position:pos,totalTimeSec:s.raceTime,bestLapSec:s.bestLap,avgSpeedKmh:Math.round(avg),laps:raceConfig.laps,tyre:config.tyre,weather:raceConfig.weather,time:raceConfig.time};
  setFinal({...res,lapTimes:s.lapTimes}); setPhase('finished'); trackEvent('race_completed');
  if(!savedRef.current){savedRef.current=true; addResult(res);}
 },[addResult,car.id,circuit.id,config.tyre,driver.id,effLenKm,raceConfig]);
 // main loop
 useEffect(()=>{
  if(phase!=='racing')return;
  let last=performance.now();
  const loop=(now:number)=>{
   const dt=Math.min(0.05,(now-last)/1000); last=now; const s=sim.current; if(!s)return;
   const thr=isDown('w','arrowup'); const brk=isDown('s','arrowdown'); const left=isDown('a','arrowleft'); const right=isDown('d','arrowright'); const hb=isDown(' ');
   const grip=raceConfig.weather==='Wet'?0.78:raceConfig.weather==='Mixed'?0.9:1;
   const cv=curveAt(s.prog);
   // speed dynamics km/h
   if(thr){s.speed+= (125*(stats.acceleration/88)*grip) * dt * Math.max(0.10,1-s.speed/maxSpeed) * (config.transmission==='Manual'?1.06:1);}
   else s.speed-=12*dt;
   if(brk)s.speed-=(95*(stats.braking/90))*dt;
   if(hb)s.speed-=140*dt;
   if(cv>0.45&&s.speed>170)s.speed-= (cv-0.45)*55*dt*10;
   if(s.speed>maxSpeed)s.speed=maxSpeed;
   if(Math.abs(s.lat)>0.82){s.speed-=55*dt; if(s.speed>150)s.speed=150;} // off track slows
   s.speed=Math.max(0,s.speed);
   const steerPower=(2.2+s.speed*0.012)*grip*(stats.handling/90);
   if(left&&s.speed>3)s.lat-=steerPower*dt;
   if(right&&s.speed>3)s.lat+=steerPower*dt;
   s.lat=Math.max(-1.15,Math.min(1.15,s.lat));
   // slight auto-centering? no
   const dprog=(s.speed/3.6*dt)/(effLenKm*1000);
   const prevProg=s.prog; s.prog+=dprog; s.totalProg+=dprog;
   if(prevProg>s.prog||s.prog>=1){ // wrapped
    s.prog=s.prog%1; const lapTime=s.raceTime-s.lapStart; if(s.raceTime>1){s.lapTimes.push(lapTime); if(!s.bestLap||lapTime<s.bestLap)s.bestLap=lapTime;} s.lapStart=s.raceTime; s.lap++;
    if(s.lap>=raceConfig.laps){s.speed=0; drawScene(s.prog,s.lat,s.opp); finishRace(s); return;}
   }
   // opponents
   s.opp.forEach((o:Opp)=>{
    const oc=curveAt(o.prog); const target=maxSpeed*o.pace*(1-Math.max(0,oc-0.22)*0.55)*(raceConfig.weather==='Wet'?0.94:1);
    o.speed+=(target-o.speed)*dt*0.8; const dp=(o.speed/3.6*dt)/(effLenKm*1000); o.prog+=dp; o.totalProg+=dp; if(o.prog>=1){o.prog%=1;o.lap++; if(o.lap>=raceConfig.laps&&!o.finishedAt)o.finishedAt=s.raceTime;}
    // simple avoidance
    if(Math.abs(o.prog-s.prog)<0.006&&Math.abs(o.lat-s.lat)<0.22){s.speed-=30*dt; s.lat+= (o.lat>s.lat?-1:1)*0.8*dt; setErr('');}
   });
   s.raceTime+=dt;
   s.tyre=Math.max(0,s.tyre - dt*(config.tyre==='Soft'?1.5:config.tyre==='Hard'?0.55:0.9)*(0.5+s.speed/maxSpeed)*(raceConfig.weather==='Wet'?1.25:1)*(Math.abs(s.lat)>0.82?2.2:1));
   drawScene(s.prog,s.lat,s.opp);
   if(now-lastHud.current>90){lastHud.current=now; const pos=1+s.opp.filter((o:Opp)=>o.totalProg>s.totalProg).length;
    setHud({speed:Math.round(s.speed),gear:s.speed<2?1:Math.min(8,1+Math.floor(s.speed/46)),lap:Math.min(raceConfig.laps,s.lap+1),pos,tyre:Math.round(s.tyre),throttle:thr&&s.speed<=maxSpeed,brake:brk||hb,prog:s.prog,raceTime:s.raceTime,bestLap:s.bestLap,curLap:s.raceTime-s.lapStart,off:Math.abs(s.lat)>0.82});}
   raf.current=requestAnimationFrame(loop);
  };
  raf.current=requestAnimationFrame(loop);
  return()=>cancelAnimationFrame(raf.current);
 },[phase,maxSpeed,stats,config.transmission,config.tyre,raceConfig,effLenKm,finishRace]); // eslint-disable-line
 useEffect(()=>{drawIdle();},[phase]); // eslint-disable-line
 const pause=()=>{setPhase('paused'); trackEvent('race_paused');};
 const resume=()=>setPhase('racing');
 const restart=()=>{trackEvent('race_restarted'); startRace();};
 const bindTouch=(k:string)=>(e:any)=>{e.preventDefault(); touch.current[k]=true;};
 const unbind=()=>(e:any)=>{e.preventDefault(); Object.keys(touch.current).forEach(k=>touch.current[k]=false);};
 const touchBtn=(k:string,label:any,cls='')=>(<button aria-label={k} onPointerDown={bindTouch(k)} onPointerUp={unbind} onPointerLeave={unbind} onPointerCancel={unbind} onContextMenu={e=>e.preventDefault()} className={`touch-none select-none bg-white/10 border border-white/25 active:bg-race rounded-none px-4 py-4 font-orbit ${cls}`}>{label}</button>);
 return(<div className="max-w-7xl mx-auto px-4 py-10">
  <SectionTitle kicker="LIVE RACE CENTRE" title="Lights out" sub={`${driver.name} #${driver.number} • ${car.name} • ${circuit.name} • ${raceConfig.laps} laps • ${raceConfig.weather}/${raceConfig.time}. Lap distance shortened for browser play (demonstration).`}/>
  <div className="grid md:grid-cols-3 gap-3 mb-4 text-sm">
   <Link to="/drivers" className="bg-graphite border border-white/10 p-3 flex items-center gap-2 hover:border-cyan2"><Users size={17} className={results.length?'text-tele':'text-race'}/>{driver.name} <span className="ml-auto font-orbit text-xs">{results.length?'✓ SAVED':'SELECTED'}</span></Link>
   <Link to="/garage" className="bg-graphite border border-white/10 p-3 flex items-center gap-2 hover:border-cyan2"><Wrench size={17} className="text-tele"/> {car.name} • {config.tyre} <span className="ml-auto font-orbit text-xs">✓ TUNED</span></Link>
   <Link to="/circuits" className="bg-graphite border border-white/10 p-3 flex items-center gap-2 hover:border-cyan2"><Map size={17} className="text-tele"/> {circuit.name} <span className="ml-auto font-orbit text-xs">✓ SET</span></Link>
  </div>
  <div className="grid lg:grid-cols-4 gap-5 items-start">
   <div className="lg:col-span-3">
    <div className="relative bg-graphite border border-white/10 p-2">
     <canvas ref={canvasRef} width={W} height={H} className="w-full h-auto block" aria-label="Top-down race track. Use W A S D or arrow keys to drive." data-clarity-event-note="canvas-gameplay"/>
     <AnimatePresence>{phase==='countdown'&&(<motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="absolute inset-0 bg-black/60 grid place-items-center"><div className="text-center"><div className="flex gap-3 justify-center mb-4">{[1,2,3].map(i=>(<span key={i} className={`w-10 h-10 rounded-full border-4 border-white/40 ${lights>=i?'bg-race':'bg-black/60'}`}/>))}</div><p className="font-orbit tracking-widest">{countMsg}</p></div></motion.div>)}</AnimatePresence>
     {phase==='paused'&&(<div className="absolute inset-0 bg-black/70 grid place-items-center text-center"><div><OctagonPause className="mx-auto text-amber-400" size={44}/><p className="font-cond text-4xl font-bold uppercase mt-2">Paused</p><button onClick={resume} className="mt-3 bg-race px-6 py-2.5 font-orbit clip-btn">RESUME</button></div></div>)}
     {err&&<p className="absolute top-3 left-1/2 -translate-x-1/2 bg-race px-3 py-1 font-orbit text-xs">{err}</p>}
    </div>
    {/* HUD */}
    <div className="grid grid-cols-2 md:grid-cols-6 gap-2 mt-3 text-center">
     {[{icon:Gauge,l:'SPEED',v:hud.speed+' km/h'},{icon:Timer,l:'LAP',v:`${hud.lap}/${raceConfig.laps}`},{icon:Flag,l:'POSITION',v:'P'+hud.pos},{icon:Timer,l:'RACE TIME',v:fmtTime(hud.raceTime)},{icon:Timer,l:'BEST LAP',v:fmtTime(hud.bestLap)},{icon:Disc3,l:'TYRE',v:hud.tyre+'%'}].map(x=>(<div key={x.l} className="bg-graphite border border-white/10 py-3"><x.icon size={16} className="mx-auto text-cyan2"/><p className="font-orbit">{x.v}</p><p className="text-[10px] tracking-widest text-slate-500">{x.l}</p></div>))}
    </div>
    <div className="grid md:grid-cols-3 gap-2 mt-2">
     <div className="bg-graphite border border-white/10 p-3"><p className="text-[10px] font-orbit tracking-widest text-slate-400 flex justify-between"><span>THROTTLE</span><span className={hud.throttle?'text-tele':'text-slate-500'}>{hud.throttle?'ON':'OFF'}</span></p><div className="h-2 bg-white/10 mt-2"><div className={`h-full ${hud.throttle?'bg-tele':'bg-transparent'} speedbar`} style={{width:hud.throttle?'100%':'0%'}}/></div></div>
     <div className="bg-graphite border border-white/10 p-3"><p className="text-[10px] font-orbit tracking-widest text-slate-400 flex justify-between"><span>BRAKE / HANDBRAKE</span><span className={hud.brake?'text-race':'text-slate-500'}>{hud.brake?'ON':'OFF'}</span></p><div className="h-2 bg-white/10 mt-2"><div className={`h-full ${hud.brake?'bg-race':'bg-transparent'} speedbar`} style={{width:hud.brake?'100%':'0%'}}/></div></div>
     <div className="bg-graphite border border-white/10 p-3"><p className="text-[10px] font-orbit tracking-widest text-slate-400 flex justify-between"><span>GEAR</span><span>{hud.off&&<span className="text-amber-400 mr-2">OFF TRACK</span>}</span></p><p className="font-orbit text-2xl">{hud.gear} <span className="text-xs text-slate-500">/ 8</span></p></div>
    </div>
    <div className="mt-2 bg-graphite border border-white/10 p-3"><div className="flex justify-between text-[10px] font-orbit tracking-widest text-slate-400"><span>RACE PROGRESS</span><span>LAP {hud.lap}/{raceConfig.laps}</span></div><div className="h-3 bg-white/10 mt-2 skew-x-[-18deg] overflow-hidden"><div className="h-full bg-gradient-to-r from-race to-cyan2 speedbar" style={{width:`${((hud.lap-1)+hud.prog)/raceConfig.laps*100}%`}}/></div></div>
    {/* touch controls */}
    <div className="lg:hidden mt-4 grid grid-cols-4 gap-2" aria-label="Touch driving controls">
     {touchBtn('a',<ChevronLeft size={22}/>)} {touchBtn('w',<ArrowUp size={20}/>,'bg-tele/20')} {touchBtn('d',<ChevronRight size={22}/>)} {touchBtn('s',<ArrowDown size={20}/>,'bg-race/30')}
    </div>
    <p className="text-[11px] text-slate-600 mt-2 lg:hidden">Touch: ← → steer • ↑ throttle • ↓ brake. Hold buttons to drive. Space handbrake is desktop-only.</p>
    {phase==='finished'&&final&&(<motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="mt-5 bg-gradient-to-r from-tele/20 to-cyan2/10 border border-tele/60 p-6">
     <p className="font-orbit text-tele text-xs tracking-widest flex items-center gap-2"><Trophy size={16}/> RACE COMPLETE — RESULT SAVED TO MY STATISTICS</p>
     <h3 className="font-cond text-5xl font-bold uppercase mt-1">Finished P{final.position} at {circuit.name}</h3>
     <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4 text-center">{[[fmtTime(final.totalTimeSec),'TOTAL TIME'],[fmtTime(final.bestLapSec),'BEST LAP'],[final.avgSpeedKmh+' km/h','AVG SPEED'],[final.position,'POSITION']].map(([v,l])=>(<div key={l} className="bg-carbon/70 py-3"><p className="font-orbit">{v}</p><p className="text-[10px] text-slate-400 tracking-widest">{l}</p></div>))}</div>
     {final.lapTimes?.length>0&&<p className="text-sm text-slate-300 mt-3">Laps: {final.lapTimes.map((t:number,i:number)=>(<span key={i} className="font-orbit mr-3">L{i+1} {fmtTime(t)}</span>))}</p>}
     <div className="flex flex-wrap gap-3 mt-4"><Link to="/statistics" className="bg-race px-5 py-2.5 font-orbit clip-btn text-sm">VIEW STATISTICS</Link><button onClick={restart} className="bg-white/10 px-5 py-2.5 font-orbit clip-btn text-sm inline-flex gap-2 items-center"><RotateCcw size={15}/> Race Again</button></div>
    </motion.div>)}
   </div>
   <aside className="space-y-4">
    <div className="bg-graphite border border-white/10 p-5">
     <p className="font-orbit text-xs tracking-widest text-slate-400 flex items-center gap-2"><Wind size={15} className="text-cyan2"/> PRE-RACE & CONTROLS</p>
     {phase==='pre'&&(<><ul className="text-sm space-y-2 mt-3"><li className="flex gap-2"><Check size={16} className="text-tele shrink-0"/>Driver: {driver.name}</li><li className="flex gap-2"><Check size={16} className="text-tele shrink-0"/>Car: {car.name} ({config.tyre}, {config.aero})</li><li className="flex gap-2"><Check size={16} className="text-tele shrink-0"/>Circuit: {circuit.name}, {raceConfig.laps} laps, {raceConfig.weather}</li></ul>
      <p className="text-sm text-slate-400 mt-3 flex gap-2"><Keyboard size={16} className="shrink-0 text-cyan2"/> W/↑ accelerate • S/↓ brake • A/D or ←/→ steer • Space handbrake • Esc pause. On mobile use the on-screen pedals.</p>
      <p className="text-xs text-slate-500 mt-2">Tip: lift before tight kerbs, brake early on the Soft tyre, and avoid the grass — off-track drains speed and tyre life.</p>
      <button onClick={startRace} className="w-full mt-4 bg-race py-3.5 font-orbit clip-btn font-bold inline-flex justify-center gap-2 items-center"><Play size={18}/> START RACE</button></>)}
     {phase!=='pre'&&phase!=='finished'&&(<div className="flex flex-col gap-2 mt-4">
      {phase==='racing'?<button onClick={pause} className="bg-amber-500 text-black py-3 font-orbit clip-btn font-bold inline-flex justify-center gap-2 items-center"><Pause size={17}/> Pause (Esc)</button>:<button onClick={resume} className="bg-race py-3 font-orbit clip-btn font-bold inline-flex justify-center gap-2 items-center"><Play size={17}/> Resume</button>}
      <button onClick={restart} className="border border-white/20 py-2.5 font-orbit inline-flex justify-center gap-2 items-center hover:border-cyan2"><RotateCcw size={15}/> Restart Race</button>
      <button onClick={()=>{setPhase('pre'); initSim(); drawIdle();}} className="border border-white/20 py-2.5 font-orbit hover:border-cyan2">Return to Pre-Race</button></div>)}
     {phase==='finished'&&(<button onClick={restart} className="w-full mt-4 bg-race py-3 font-orbit clip-btn font-bold inline-flex justify-center gap-2 items-center"><RotateCcw size={16}/> Restart Race</button>)}
    </div>
    <div className="bg-graphite border border-white/10 p-4">
     <p className="font-orbit text-xs tracking-widest text-slate-400 mb-2">MINI-MAP • {circuit.name.toUpperCase()}</p>
     <svg viewBox="0 0 320 220" className="w-full" aria-label="Race mini-map">
      <path d={circuitPoints(circuit.shapeSeed,36).map((p,i)=>`${i?'L':'M'}${p.x} ${p.y}`).join(' ')+' Z'} fill="none" stroke="#3a4152" strokeWidth="10" strokeLinejoin="round"/>
      <path d={circuitPoints(circuit.shapeSeed,36).map((p,i)=>`${i?'L':'M'}${p.x} ${p.y}`).join(' ')+' Z'} fill="none" stroke="#00E5FF" strokeWidth="2" strokeDasharray="6 8"/>
      {(()=>{const pts=circuitPoints(circuit.shapeSeed,36); const idx=Math.floor(hud.prog*36)%36; const p=pts[idx]; return <circle cx={p.x} cy={p.y} r="9" fill="#FF1801" stroke="#fff" strokeWidth="3"/>;})()}
     </svg>
     <p className="text-[11px] text-slate-500">Red dot = you. Opponents share your pace profile by driver rating.</p>
    </div>
    <div className="bg-graphite border border-white/10 p-4">
     <p className="font-orbit text-xs tracking-widest text-slate-400 flex items-center gap-2"><Smartphone size={14}/> SETUP SUMMARY</p>
     <ul className="text-sm text-slate-300 space-y-1.5 mt-2"><li>Top speed (sim): <b className="text-white font-orbit">{Math.round(maxSpeed)} km/h</b></li><li>Handling {stats.handling} • Braking {stats.braking}</li><li>Weather {raceConfig.weather} grip {raceConfig.weather==='Wet'?'78%':raceConfig.weather==='Mixed'?'90%':'100%'}</li><li><span className="text-slate-500">Canvas note:</span> Clarity records page clicks around the canvas; in-race actions use custom events (race_started/paused/completed).</li></ul>
    </div>
   </aside>
  </div>
 </div>);
}
