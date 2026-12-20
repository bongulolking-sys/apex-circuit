import {useId} from 'react';
export function circuitPoints(seed:number,n=36){
 const pts:{x:number,y:number}[]=[];
 for(let i=0;i<n;i++){const t=i/n*Math.PI*2; const r1=78+Math.sin(t*(2+seed%3)+seed)*22+Math.cos(t*5+seed*2)*10; const r2=58+Math.cos(t*(3+seed%2)+seed)*16;
  // blend shapes per seed for variety
  const rx=seed%3===0?120:seed%3===1?105:135; const ry=seed%3===0?70:82;
  pts.push({x:160+Math.cos(t)*rx+Math.sin(t*3+seed)*14, y:110+Math.sin(t)*ry+Math.cos(t*4+seed)*10}); void r1;void r2;}
 return pts;
}
export default function CircuitSVG({seed,color='#00E5FF',highlight}:{seed:number;color?:string;highlight?:number}){
 const pts=circuitPoints(seed); const d=pts.map((p,i)=>`${i?'L':'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')+' Z'; const id=useId();
 const hp=highlight!=null?pts[Math.floor(highlight)]||pts[0]:null;
 return (<svg viewBox="0 0 320 220" className="w-full h-auto" role="img" aria-label="Circuit outline">
 <defs><linearGradient id={id} x1="0" x2="1"><stop offset="0%" stopColor={color}/><stop offset="100%" stopColor="#FF1801"/></linearGradient></defs>
 <path d={d} fill="none" stroke={`url(#${id})`} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round" opacity=".95"/>
 <path d={d} fill="none" stroke="rgba(245,247,250,.85)" strokeWidth="2" strokeDasharray="8 10"/>
 {hp&&<circle cx={hp.x} cy={hp.y} r="10" fill="#FF1801" stroke="#fff" strokeWidth="3"/>}
 <circle cx={pts[0].x} cy={pts[0].y} r="6" fill="#F5F7FA"/><text x={pts[0].x+10} y={pts[0].y-8} fill="#F5F7FA" fontSize="11" fontFamily="Orbitron">START</text>
 </svg>);
}
