import {create} from 'zustand';
import type {Driver,Car,Circuit,CarConfig,RaceConfig,RaceResult,ResearchSession,ExperienceLevel} from '../types';
import {DRIVERS} from '../data/drivers'; import {CARS} from '../data/cars'; import {CIRCUITS} from '../data/circuits'; import {DEFAULT_CONFIG} from '../data/cars';
import {loadJSON,saveJSON} from '../lib/storage'; import {trackEvent,APP_VERSION} from '../lib/clarity'; import {emptyTasks} from '../lib/research';
const KEY='apex_v1';
interface Saved{driverId:string;carId:string;config:CarConfig;circuitId:string;raceConfig:RaceConfig;experience:ExperienceLevel;results:RaceResult[];consent:'accepted'|'declined'|null;research:ResearchSession;}
const defResearch:ResearchSession={active:false,participantCode:'',startedAt:null,endedAt:null,tasks:emptyTasks(),rating:null,feedback:'',appVersion:APP_VERSION};
const initial:Saved={driverId:'d01',carId:'c01',config:{...DEFAULT_CONFIG},circuitId:'monza',raceConfig:{weather:'Dry',time:'Day',laps:3},experience:'Rookie',results:[],consent:null,research:defResearch};
const loaded={...initial,...loadJSON<Saved>(KEY,initial)};
interface State extends Saved{
 driver:Driver; car:Car; circuit:Circuit;
 selectDriver:(id:string)=>void; selectCar:(id:string)=>void; setConfig:(c:CarConfig)=>void; resetConfig:()=>void;
 selectCircuit:(id:string)=>void; setRaceConfig:(r:RaceConfig)=>void; setExperience:(e:ExperienceLevel)=>void;
 addResult:(r:RaceResult)=>void; resetStats:()=>void; setConsent:(c:'accepted'|'declined'|null)=>void;
 startResearch:(code:string)=>void; completeTask:(code:string)=>void; endResearch:(rating:number|null,feedback:string)=>string|null;
 clearResearch:()=>void;
}
const persist=(s:Saved)=>saveJSON(KEY,{driverId:s.driverId,carId:s.carId,config:s.config,circuitId:s.circuitId,raceConfig:s.raceConfig,experience:s.experience,results:s.results,consent:s.consent,research:s.research});
export const useStore=create<State>((set,get)=>({
 ...loaded,
 driver:DRIVERS.find(d=>d.id===loaded.driverId)||DRIVERS[0],
 car:CARS.find(c=>c.id===loaded.carId)||CARS[0],
 circuit:CIRCUITS.find(c=>c.id===loaded.circuitId)||CIRCUITS[0],
 selectDriver:(id)=>{const driver=DRIVERS.find(d=>d.id===id); if(!driver)return; set(s=>{const n={...s,driverId:id,driver}; persist(n as any); return n;}); trackEvent('driver_selected'); get().completeTask('T02');},
 selectCar:(id)=>{const car=CARS.find(c=>c.id===id); if(!car)return; set(s=>{const n={...s,carId:id,car,config:{...s.config,color:car.baseColor}}; persist(n as any); return n;}); trackEvent('car_selected');},
 setConfig:(c)=>{set(s=>{const n={...s,config:c}; persist(n as any); return n;}); trackEvent('car_customized');},
 resetConfig:()=>{const car=get().car; get().setConfig({...DEFAULT_CONFIG,color:car.baseColor});},
 selectCircuit:(id)=>{const circuit=CIRCUITS.find(c=>c.id===id); if(!circuit)return; set(s=>{const n={...s,circuitId:id,circuit}; persist(n as any); return n;}); trackEvent('circuit_selected'); get().completeTask('T04');},
 setRaceConfig:(r)=>set(s=>{const n={...s,raceConfig:r}; persist(n as any); return n;}),
 setExperience:(e)=>set(s=>{const n={...s,experience:e}; persist(n as any); return n;}),
 addResult:(r)=>{set(s=>{const n={...s,results:[r,...s.results]}; persist(n as any); return n;}); get().completeTask('T05');},
 resetStats:()=>{set(s=>{const n={...s,results:[]}; persist(n as any); return n;});},
 setConsent:(c)=>set(s=>{const n={...s,consent:c}; persist(n as any); return n;}),
 startResearch:(code)=>{const sess:ResearchSession={active:true,participantCode:code,startedAt:new Date().toISOString(),endedAt:null,tasks:emptyTasks(),rating:null,feedback:'',appVersion:APP_VERSION}; set(s=>{const n={...s,research:sess}; persist(n as any); return n;}); trackEvent('research_started'); if(get().consent==='accepted'){} },
 completeTask:(code)=>{const s=get(); if(!s.research.active) return; const t=s.research.tasks[code]; if(!t||t.status==='complete')return; const now=new Date(), start=s.research.startedAt?new Date(s.research.startedAt).getTime():now.getTime(); const nt={...s.research.tasks,[code]:{code,status:'complete' as const,completedAt:now.toISOString(),durationMs:now.getTime()-start}}; set(st=>{const n={...st,research:{...st.research,tasks:nt}}; persist(n as any); return n;});},
 endResearch:(rating,feedback)=>{const s=get(); if(!s.research.active&&!s.research.startedAt) return null; const ended=new Date().toISOString(); const sess={...s.research,active:false,endedAt:ended,rating,feedback}; set(st=>{const n={...st,research:sess}; persist(n as any); return n;}); trackEvent('research_completed'); return ended;},
 clearResearch:()=>set(s=>{const n={...s,research:defResearch}; persist(n as any); return n;}),
}));
{}
