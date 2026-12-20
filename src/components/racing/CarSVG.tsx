export default function CarSVG({color,livery}:{color:string;livery?:string}){
 const stripe=livery==='Classic Stripes'?'#F5F7FA':livery==='Neon Pulse'?'#00E5FF':livery==='Stealth Carbon'?'#22262F':'#11141A';
 return (<svg viewBox="0 0 640 220" role="img" aria-label={`Formula car preview in ${color}`} className="w-full h-auto drop-shadow-[0_18px_28px_rgba(0,0,0,.6)]">
 <ellipse cx="320" cy="185" rx="270" ry="14" fill="rgba(0,0,0,.55)"/>
 {/* rear wing */}<rect x="78" y="38" width="18" height="78" fill="#12151c"/><path d="M52 34 L132 34 L120 58 L64 58 Z" fill={color} stroke="#0B0D10"/>
 <path d="M120 92 L210 72 L300 58 L420 66 L520 88 L590 118 L600 136 L520 146 L150 148 L110 124 Z" fill={color}/>
 <path d="M210 72 L300 58 L420 66 L360 92 L250 96 Z" fill={stripe} opacity=".95"/>
 <path d="M250 96 L360 92 L430 104 L300 108 Z" fill="#0e1420"/>
 <circle cx="330" cy="82" r="22" fill="#10131b" stroke={color} strokeWidth="5"/><path d="M318 74 q12-8 24 0" stroke="#F5F7FA" strokeWidth="4" fill="none"/>
 <path d="M470 70 L530 92 L585 122 L590 136 L500 138 L470 108 Z" fill={stripe}/>
 <path d="M585 122 L612 128 L612 144 L580 144 Z" fill="#12151c"/>
 {/* halo */}<path d="M285 68 Q335 42 385 66" stroke="#0B0D10" strokeWidth="9" fill="none" strokeLinecap="round"/>
 {/* wheels */}{[168,472].map(x=>(<g key={x}><circle cx={x} cy="148" r="38" fill="#0a0a0c" stroke="#2a2f3a" strokeWidth="7"/><circle cx={x} cy="148" r="16" fill={color}/><circle cx={x} cy="148" r="6" fill="#F5F7FA"/></g>))}
 <path d="M118 140 L600 140" stroke="rgba(0,0,0,.35)" strokeWidth="3"/>
 </svg>);
}
