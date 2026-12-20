import type {TaskDef,ResearchSession} from '../types';
export const TASK_DEFS:TaskDef[]=[
 {id:'T01',code:'T01',instruction:'Explore the homepage.'},
 {id:'T02',code:'T02',instruction:'Find and select a specific driver.'},
 {id:'T03',code:'T03',instruction:'Select and customize a racing car.'},
 {id:'T04',code:'T04',instruction:'Find and select a racing circuit.'},
 {id:'T05',code:'T05',instruction:'Start and complete a race.'},
 {id:'T06',code:'T06',instruction:'View your race statistics and return home.'},
];
export const emptyTasks=(prev?:Record<string,any>)=>{const o:any={};TASK_DEFS.forEach(t=>{o[t.id]=prev?.[t.id]||{code:t.id,status:'pending',completedAt:null,durationMs:null};});return o;};
export const sessionToRows=(s:ResearchSession)=>{
 const started=s.startedAt?new Date(s.startedAt).getTime():null;
 const ended=s.endedAt?new Date(s.endedAt).getTime():(started?Date.now():null);
 return TASK_DEFS.map(t=>{const st=s.tasks[t.id];return{participant_code:s.participantCode||'(anonymous)',app_version:s.appVersion,task:t.id,instruction:t.instruction,status:st?.status||'pending',completed_at:st?.completedAt||'',duration_ms:st?.durationMs??'',session_duration_ms:started&&ended?ended-started:'',started_at:s.startedAt||'',ended_at:s.endedAt||'',usability_rating:s.rating??'',feedback:s.feedback||''};});
};
