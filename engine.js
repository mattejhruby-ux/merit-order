"use strict";
/* Market engine shared by the game (index.html) and the tester (tester.html).
   Pure functions without DOM or storage, so both pages compute the market identically.
   Technology order everywhere: 0 solar, 1 onshore wind, 2 offshore wind, 3 nuclear, 4 coal, 5 gas. */

const NTECH = 6;
const BASE_DEMAND = [25,23,20,15,19,21,23,25];              // demand per round for 4 teams
const DEFAULT_EVENTS = {1:"nuclear",4:"heat",6:"co2"};
const NUCLEAR_OUTAGE_MAX = 0.4; // random outage hits 1 unit up to 40 % of all installed nuclear units
// ante = announced before gate closure, post = revealed only after it
const EVENT_TIMING = {none:"ante", nuclear:"post", co2:"ante", heat:"post"};

function round1(x){return Math.round(x*10)/10}
function round3(x){return Math.round(x*1000)/1000}
const num=v=>{const x=parseFloat(String(v).replace(",","."));return isFinite(x)?x:0};

function defaultConfig(n){
  n = n || 4;
  const months=["Leden","Březen","Květen","Červen","Červenec","Srpen","Říjen","Prosinec"];
  const parts=["večer","ráno","odpoledne","noc","poledne","ráno","večer","ráno"];
  const fs=[0,.15,.5,0,.7,.25,0,.03], fon=[.38,.3,.18,.25,.12,.15,.3,.4], fof=[.58,.45,.3,.4,.2,.25,.48,.6];
  return {
    title:"Merit order", nTeams:n, budget:40, shortagePrice:7, current:0,
    phase:"nakup", editWindow:false, editAfter:4, editLimit:8, timerSec:120, autoReveal:true, roundEndsAt:null,
    teams:Array.from({length:n},(_,i)=>"Tým "+(i+1)),
    // calibration 12/2026: renewables bid 0 (no marginal cost), firm capacity is paid by the shortage price
    invest:[1.5,2.5,4,8,4.5,2.5], op:[0,0,0,.2,1,1], price:[0,0,0,2,2.5,3],
    rounds:months.map((m,i)=>({month:m, part:parts[i], demand:round1(BASE_DEMAND[i]*n/4), forecast:[fs[i],fon[i],fof[i]], event:DEFAULT_EVENTS[i]||"none"})),
    results:{}
  };
}
function defaultActuals(){
  const as=[0,.1,.42,0,.76,.3,0,.02], aon=[.45,.22,.2,.3,.06,.1,.36,.33], aof=[.62,.38,.33,.44,.15,.2,.52,.5];
  return {lf:as.map((_,i)=>[as[i],aon[i],aof[i]])};
}

// ante=true: only what the teams know before the gate closure (post events stay hidden)
function roundParams(cfg,r,ante){
  const ev=cfg.rounds[r].event||"none", known=!ante||(EVENT_TIMING[ev]||"ante")!=="post";
  const price=cfg.price.map(Number), op=cfg.op.map(Number); let demand=Number(cfg.rounds[r].demand)||0;
  if(ev==="co2"){op[4]+=1.5; price[4]+=1.5;}
  if(ev==="heat"&&known) demand=round1(demand*1.2);
  return {ev, visibleEv:known?ev:"none", price, op, demand, shortage:Math.max(Number(cfg.shortagePrice)||0,...price)};
}
function demandRange(cfg){const d=cfg.rounds.map(R=>Number(R.demand)||0);return [Math.min(...d),Math.max(...d)]}

// lf: actual load factors [solar, onshore, offshore]; allocs/ports: units per team and technology
function clearRound(cfg, r, lf, allocs, ports, outage){
  const P=roundParams(cfg,r), n=cfg.nTeams, demand=P.demand, T=[...Array(NTECH).keys()];
  const LF=[lf[0],lf[1],lf[2],1,1,1];
  const off=[]; // clamped offered capacity
  for(let i=0;i<n;i++){off.push(T.map(t=>Math.max(0,Math.min(num(allocs[i]?.[t]),num(ports[i]?.[t])))));}
  const prod=off.map((a,i)=>a.map((x,t)=>t===3?Math.max(0,x-(outage?.dep?.[i]||0)):x)); // outaged units produce nothing
  const supply=T.map(t=>prod.reduce((s,a)=>s+a[t]*LF[t],0));
  const total=supply.reduce((a,b)=>a+b,0);
  const dispatch=T.map(()=>0);
  let price, marginal, shortage=false;
  if(total < demand-1e-9){
    shortage=true; price=P.shortage; marginal=-1;
    supply.forEach((s,t)=>dispatch[t]=s);
  }else{
    const levels=[...new Set(P.price)].sort((a,b)=>a-b);
    let cum=0; price=0; marginal=-1;
    for(const lv of levels){
      const g=T.filter(t=>P.price[t]===lv && supply[t]>0);
      const gs=g.reduce((s,t)=>s+supply[t],0);
      if(gs<=0) continue;
      if(cum+gs >= demand-1e-9){
        const f=(demand-cum)/gs;
        g.forEach(t=>dispatch[t]=supply[t]*f);
        price=lv; marginal=g.length===1?g[0]:g; cum=demand; break;
      }
      g.forEach(t=>dispatch[t]=supply[t]); cum+=gs;
    }
  }
  const team=off.map((a,i)=>{
    let energy=0, cost=0;
    T.forEach(t=>{
      if(supply[t]>0) energy+=prod[i][t]*LF[t]/supply[t]*dispatch[t];
      cost+=prod[i][t]*P.op[t];
    });
    const rev=energy*price;
    return {energy:round3(energy),rev:round3(rev),cost:round3(cost),profit:round3(rev-cost)};
  });
  return {demand, lf:LF, supply:supply.map(round3), dispatch:dispatch.map(round3), total:round3(total),
          price, marginal, shortage, team, priceLevels:P.price.slice(), ev:P.ev, outage:outage||null};
}

// random unit-level outage; a unit only matters if it was deployed. rng defaults to Math.random.
function drawOutage(ports, allocs, n, rng){
  rng=rng||Math.random;
  const units=[], inst=Array(n).fill(0);
  for(let i=0;i<n;i++){inst[i]=num(ports[i]?.[3]); const dep=Math.min(inst[i],num(allocs[i]?.[3]));
    for(let j=0;j<inst[i];j++) units.push({i,dep:j<dep});}
  const hit=Array(n).fill(0), dep=Array(n).fill(0), I=units.length, maxK=Math.floor(NUCLEAR_OUTAGE_MAX*I);
  const k=maxK>=1?1+Math.floor(rng()*maxK):(rng()<NUCLEAR_OUTAGE_MAX*I?1:0);
  for(let a=I-1;a>0;a--){const b=Math.floor(rng()*(a+1));[units[a],units[b]]=[units[b],units[a]]}
  units.slice(0,k).forEach(u=>{hit[u.i]++; if(u.dep) dep[u.i]++});
  return {hit,dep,inst,total:I};
}
