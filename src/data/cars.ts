import type {Car,CarConfig,CarStats,Tyre,Aero} from '../types';
export const CARS:Car[]=[
{id:'c01',name:'VX-01 Spear',team:'PulseWorks',baseColor:'#FF1801',engine:'1.6L V6 Hybrid',desc:'Balanced flagship built for qualifying pace and racecraft.',base:{topSpeed:342,acceleration:88,handling:90,braking:91,aeroEff:86,tyreDurability:82}},
{id:'c02',name:'Aero GT-RX',team:'Scuderia Veloce',baseColor:'#E10600',engine:'1.6L V6 Hybrid',desc:'Cornering weapon with immense mid-corner grip.',base:{topSpeed:331,acceleration:84,handling:96,braking:94,aeroEff:97,tyreDurability:78}},
{id:'c03',name:'Nova Flux S',team:'Nova GP',baseColor:'#00E5FF',engine:'1.6L V6 E-Fuel',desc:'Electric-feel throttle response and sharp transient turn-in.',base:{topSpeed:338,acceleration:93,handling:89,braking:88,aeroEff:84,tyreDurability:80}},
{id:'c04',name:'NordAxis N-9',team:'NordAxis',baseColor:'#2E7CF6',engine:'1.6L V6 Hybrid',desc:'Efficiency king. Sips tyres over a full stint.',base:{topSpeed:329,acceleration:81,handling:91,braking:90,aeroEff:92,tyreDurability:95}},
{id:'c05',name:'Solar Inferno X',team:'Solar GP',baseColor:'#FFB800',engine:'1.6L V6 Turbo',desc:'Raw top-speed missile for power circuits.',base:{topSpeed:352,acceleration:90,handling:84,braking:85,aeroEff:79,tyreDurability:74}},
{id:'c06',name:'Alpen Shadow',team:'Alpen Racing',baseColor:'#8A94A6',engine:'1.6L V6 Hybrid',desc:'Stealth setup, superb braking stability under pressure.',base:{topSpeed:334,acceleration:85,handling:90,braking:96,aeroEff:88,tyreDurability:86}},
];
export const DEFAULT_CONFIG:CarConfig={color:'#FF1801',livery:'Stealth Carbon',tyre:'Medium',aero:'Balanced',brakeBalance:54,transmission:'Automatic'};
export const LIVERY_COLORS=['#FF1801','#00E5FF','#00E676','#FFB800','#7C4DFF','#F5F7FA','#FF2E88','#2E7CF6'];
export const computeStats=(car:Car,cfg:CarConfig):CarStats=>{
 const b={...car.base};
 const tyreMod:Record<Tyre,{acc:number;han:number;dur:number;top:number}>={Soft:{acc:4,han:3,dur:-14,top:1},Medium:{acc:0,han:0,dur:0,top:0},Hard:{acc:-3,han:-2,dur:12,top:-2}};
 const aeroMod:Record<Aero,{han:number;top:number;aero:number}>={'High Downforce':{han:6,top:-9,aero:10},Balanced:{han:0,top:0,aero:0},'Low Drag':{han:-6,top:11,aero:-9}};
 const t=tyreMod[cfg.tyre],a=aeroMod[cfg.aero];
 const bb=cfg.brakeBalance; // 40-65, ideal 52
 const brakePenalty=Math.max(0,Math.abs(bb-52)-4)*0.7;
 b.acceleration=Math.round(b.acceleration+t.acc); b.handling=Math.round(b.handling+t.han+a.han-brakePenalty*0.4);
 b.topSpeed=Math.round((b.topSpeed+t.top+a.top)*10)/10; b.aeroEff=Math.round(Math.max(20,Math.min(99,b.aeroEff+a.aero)));
 b.tyreDurability=Math.round(b.tyreDurability+t.dur); b.braking=Math.round(Math.max(30,b.braking-brakePenalty));
 // clamps
 b.acceleration=Math.max(40,Math.min(99,b.acceleration)); b.handling=Math.max(40,Math.min(99,b.handling)); b.braking=Math.max(40,Math.min(99,b.braking)); b.tyreDurability=Math.max(20,Math.min(99,b.tyreDurability));
 return b;
};
