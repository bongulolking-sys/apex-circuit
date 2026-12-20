import Clarity from '@microsoft/clarity';
const projectId=(import.meta.env.VITE_CLARITY_PROJECT_ID||'').trim();
export const APP_VERSION=(import.meta.env.VITE_APP_VERSION||'baseline_v1').trim()||'baseline_v1';
let initialized=false; let consentGranted=false;
export const isClarityConfigured=()=>Boolean(projectId);
export const grantConsent=()=>{consentGranted=true; initializeClarity(); try{Clarity.consentV2({ad_Storage:'denied',analytics_Storage:'granted'});}catch{}};
export const withdrawConsent=()=>{consentGranted=false; try{Clarity.consentV2({ad_Storage:'denied',analytics_Storage:'denied'});}catch{}};
export const initializeClarity=()=>{
  if(!projectId||initialized||!consentGranted) return;
  try{ Clarity.init(projectId); initialized=true; try{Clarity.setTag('app_version',APP_VERSION);}catch{} }
  catch(e){console.warn('Microsoft Clarity initialization failed:',e);}
};
export const trackEvent=(eventName:string)=>{
  if(!initialized||!consentGranted) return;
  try{Clarity.event(eventName);}catch(e){console.warn('Clarity event tracking failed:',e);}
};
export const setClarityTag=(k:string,v:string)=>{ if(!initialized) return; try{Clarity.setTag(k,v);}catch{} };
export const isClarityInitialized=()=>initialized;
