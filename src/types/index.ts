export type DriverId=string; export type CarId=string; export type CircuitId=string;
export interface Driver{id:string;name:string;number:number;nationality:string;team:string;color:string;accent:string;speed:number;cornering:number;experience:number;aggression:number;overall:number;bio:string;style:string;}
export type Tyre='Soft'|'Medium'|'Hard'; export type Aero='High Downforce'|'Balanced'|'Low Drag';
export interface CarConfig{color:string;livery:string;tyre:Tyre;aero:Aero;brakeBalance:number;transmission:'Automatic'|'Manual';}
export interface CarStats{topSpeed:number;acceleration:number;handling:number;braking:number;aeroEff:number;tyreDurability:number;}
export interface Car{id:string;name:string;team:string;baseColor:string;base:CarStats;desc:string;engine:string;}
export type CircuitType='Permanent'|'Street'|'Night'; export type Difficulty='Moderate'|'Challenging'|'Expert';
export interface Circuit{id:string;name:string;country:string;lengthKm:number;corners:number;difficulty:Difficulty;type:CircuitType;characteristics:string;recommendedTyre:Tyre;topSpeed:number;shapeSeed:number;desc:string;gradient:number;}
export interface RaceConfig{weather:'Dry'|'Wet'|'Mixed';time:'Day'|'Night'|'Sunset';laps:number;}
export interface RaceResult{id:string;date:string;driverId:string;carId:string;circuitId:string;position:number;totalTimeSec:number;bestLapSec:number|null;avgSpeedKmh:number;laps:number;tyre:Tyre;weather:string;time:string;}
export interface TaskDef{id:string;code:string;instruction:string;}
export interface ResearchTaskState{code:string;status:'pending'|'complete';completedAt:string|null;durationMs:number|null;}
export interface ResearchSession{active:boolean;participantCode:string;startedAt:string|null;endedAt:string|null;tasks:Record<string,ResearchTaskState>;rating:number|null;feedback:string;appVersion:string;}
export type ExperienceLevel='Rookie'|'Club Racer'|'Semi-Pro'|'Elite';
