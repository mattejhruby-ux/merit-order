"use strict";
/* Market engine shared by the game (index.html) and the tester (tester.html).
   Pure functions without DOM or storage, so both pages compute the market identically.
   Technology order everywhere: 0 solar, 1 onshore wind, 2 offshore wind, 3 nuclear, 4 coal, 5 gas. */

const NTECH = 6;
const BASE_DEMAND = [25,23,21,15,20,21,23,25];              // demand per round for 4 teams
const DEFAULT_EVENTS = {1:"nuclear",4:"heat",5:"planned",6:"co2"};
// share of all installed nuclear units taken offline: unplanned outage (after gate closure), planned summer refuelling (announced)
const NUCLEAR_OUTAGE = {nuclear:[0.5,0.8], planned:[1/3,2/3]};
// ante = announced before gate closure, post = revealed only after it
const EVENT_TIMING = {none:"ante", nuclear:"post", planned:"ante", co2:"ante", heat:"post"};

function round1(x){return Math.round(x*10)/10}
function round3(x){return Math.round(x*1000)/1000}
const num=v=>{const x=parseFloat(String(v).replace(",","."));return isFinite(x)?x:0};

function defaultConfig(n){
  n = n || 4;
  const months=["Leden","Březen","Květen","Červen","Červenec","Srpen","Říjen","Prosinec"];
  const parts=["večer","ráno","odpoledne","noc","poledne","ráno","večer","ráno"];
  // load factors averaged over the 8 rounds: solar ~1300 h (a bit above a typical CZ year of ~1050 h), onshore ~2000 h, offshore ~3300 h
  const fs=[0,.1,.4,0,.52,.15,0,.02], fon=[.35,.27,.16,.22,.1,.13,.27,.34], fof=[.55,.42,.28,.37,.18,.23,.45,.55];
  return {
    title:"Merit order", nTeams:n, budget:40, shortagePrice:5, current:0,
    phase:"nakup", editWindow:false, editAfter:4, editLimit:8, timerSec:120, autoReveal:true, roundEndsAt:null,
    teams:Array.from({length:n},(_,i)=>"Tým "+(i+1)),
    // investment costs, operating costs and bids as in the original game; firm capacity is paid by the shortage price
    invest:[1,2,3,7,5,4], op:[0,0,0,.2,1,2], price:[1,1,1,2,2.5,3],
    rounds:months.map((m,i)=>({month:m, part:parts[i], demand:round1(BASE_DEMAND[i]*n/4), forecast:[fs[i],fon[i],fof[i]], event:DEFAULT_EVENTS[i]||"none"})),
    results:{}
  };
}
function defaultActuals(){
  const as=[0,.07,.37,0,.6,.12,0,.02], aon=[.4,.2,.18,.27,.05,.09,.33,.3], aof=[.6,.36,.31,.42,.14,.19,.5,.49];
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
          price, marginal, shortage, team, priceLevels:P.price.slice(), op:P.op.slice(), ev:P.ev, outage:outage||null,
          off, own:Array.from({length:n},(_,i)=>T.map(t=>num(ports[i]?.[t])))};
}

function outageCount(total,kind,rng){const [lo,hi]=NUCLEAR_OUTAGE[kind]; return Math.min(total,Math.round(total*(lo+rng()*(hi-lo))))}
// unplanned unit-level outage after gate closure; a unit only matters if it was deployed. rng defaults to Math.random.
function drawOutage(ports, allocs, n, rng){
  rng=rng||Math.random;
  const units=[], inst=Array(n).fill(0);
  for(let i=0;i<n;i++){inst[i]=num(ports[i]?.[3]); const dep=Math.min(inst[i],num(allocs[i]?.[3]));
    for(let j=0;j<inst[i];j++) units.push({i,dep:j<dep});}
  const hit=Array(n).fill(0), dep=Array(n).fill(0), I=units.length, k=outageCount(I,"nuclear",rng);
  for(let a=I-1;a>0;a--){const b=Math.floor(rng()*(a+1));[units[a],units[b]]=[units[b],units[a]]}
  units.slice(0,k).forEach(u=>{hit[u.i]++; if(u.dep) dep[u.i]++});
  return {hit,dep,inst,total:I};
}

// planned outage (summer refuelling): drawn before the round and announced, so teams can deploy only what is available
function plannedOutage(ports, n, rng){
  rng=rng||Math.random;
  const units=[], inst=Array(n).fill(0);
  for(let i=0;i<n;i++){inst[i]=num(ports[i]?.[3]); for(let j=0;j<inst[i];j++) units.push(i);}
  const hit=Array(n).fill(0), I=units.length, k=outageCount(I,"planned",rng);
  for(let a=I-1;a>0;a--){const b=Math.floor(rng()*(a+1));[units[a],units[b]]=[units[b],units[a]]}
  units.slice(0,k).forEach(i=>hit[i]++);
  return {hit,inst,total:I,planned:true};
}
// deployed nuclear above the available units produces nothing (dep = units lost)
function applyPlanned(o, allocs, n){
  const dep=Array.from({length:n},(_,i)=>{const inst=num(o.inst[i]), avail=inst-num(o.hit[i]); return Math.max(0,Math.min(num(allocs[i]?.[3]),inst)-avail)});
  return Object.assign({},o,{dep});
}
// portfolios without the units in planned outage
const availablePorts=(ports,o)=>ports.map((p,i)=>p.map((u,t)=>t===3?Math.max(0,num(u)-num(o.hit[i])):u));

/* ---------- simulation (shared by the tester and the game's settings page) ---------- */
const WEATHER_SIGMA=[.08,.12,.10]; // spread of actual load factors around the forecast in random-weather mode
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gauss(rng){let u=0,v=0;while(u===0)u=rng();while(v===0)v=rng();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
const argmax=a=>a.reduce((b,x,i)=>x>a[b]?i:b,0);
const dominant=(p,cfg)=>argmax(p.map((u,t)=>num(u)*num(cfg.invest[t])));

// random portfolio spending the whole budget; about a third of technologies is skipped
function randomPortfolio(cfg,rng){
  const inv=cfg.invest.map(Number), u=Array(NTECH).fill(0); let left=num(cfg.budget);
  const w=inv.map(()=>rng()<0.35?0:-Math.log(1-rng()));
  if(w.every(x=>x===0)) w[Math.floor(rng()*NTECH)]=1;
  const pick=(ok,wt)=>{let s=ok.reduce((a,t)=>a+wt[t],0), x=rng()*s; for(const t of ok){x-=wt[t]; if(x<=0)return t} return ok[ok.length-1]};
  for(;;){const ok=[0,1,2,3,4,5].filter(t=>w[t]>0&&inv[t]>0&&inv[t]<=left+1e-9); if(!ok.length)break; const t=pick(ok,w); u[t]++; left-=inv[t]}
  for(;;){const ok=[0,1,2,3,4,5].filter(t=>inv[t]>0&&inv[t]<=left+1e-9); if(!ok.length)break; const t=ok[Math.floor(rng()*ok.length)]; u[t]++; left-=inv[t]}
  return u;
}
// mode: actual = moderator's actual weather, forecast = forecast, random = forecast plus gaussian noise
function weatherFor(R,actual,mode,sigma,rng){
  if(mode==="actual"&&actual) return actual.map(num);
  if(mode!=="random") return R.forecast.map(num);
  sigma=sigma||WEATHER_SIGMA;
  return R.forecast.map((f,k)=>{f=num(f); if(k===0&&f===0) return 0; return Math.round(Math.min(1,Math.max(0,f+gauss(rng)*sigma[k]))*100)/100});
}
// price the teams expect from the forecast, assuming full deployment (post events are unknown to them)
function forecastPrice(c,r,ports){
  const R=c.rounds[r], ev=R.event||"none";
  const cf=EVENT_TIMING[ev]==="post"?Object.assign({},c,{rounds:c.rounds.map((x,k)=>k===r?Object.assign({},x,{event:"none"}):x)}):c;
  return clearRound(cf,r,R.forecast.map(num),ports,ports,null).price;
}
// strats per team: full = deploy everything, rational = deploy only sources bidding at or below the forecast price
// opts: weather, events, sigma, from (first simulated round), base (team totals before round `from`)
function simulate(cfg,actuals,ports,strats,opts,rng){
  const n=cfg.nTeams, c=opts.events===false?Object.assign({},cfg,{rounds:cfg.rounds.map(R=>Object.assign({},R,{event:"none"}))}):cfg;
  const tot=opts.base?opts.base.slice():Array(n).fill(0), cum=[], rounds=[], techProfit=Array(NTECH).fill(0), techRev=Array(NTECH).fill(0), roundTech=[];
  for(let r=opts.from||0;r<c.rounds.length;r++){
    const R=c.rounds[r], lf=weatherFor(R,actuals?.lf?.[r],opts.weather,opts.sigma,rng);
    let fp=null; const ante=roundParams(c,r,true);
    const po=R.event==="planned"?plannedOutage(ports,n,rng):null, avail=po?availablePorts(ports,po):ports;
    const allocs=avail.map((p,i)=>{
      if(strats[i]!=="rational") return p.slice();
      if(fp==null) fp=forecastPrice(c,r,avail);
      return p.map((u,t)=>ante.price[t]<=fp+1e-9?u:0);
    });
    const outage=R.event==="nuclear"?drawOutage(ports,allocs,n,rng):po?applyPlanned(po,allocs,n):null;
    const res=clearRound(c,r,lf,allocs,ports,outage), P=roundParams(c,r), rt=Array(NTECH).fill(0);
    for(let t=0;t<NTECH;t++){
      let units=0; for(let i=0;i<n;i++){let u=Math.max(0,Math.min(num(allocs[i][t]),num(ports[i][t]))); if(t===3&&outage)u=Math.max(0,u-(outage.dep[i]||0)); units+=u}
      const rev=res.dispatch[t]*res.price; techRev[t]+=rev; rt[t]=rev-units*P.op[t]; techProfit[t]+=rt[t];
    }
    res.team.forEach((x,i)=>tot[i]+=x.profit); cum[r]=tot.slice(); roundTech[r]=rt;
    rounds[r]={res,lf,allocs,fp};
  }
  const techInv=[0,1,2,3,4,5].map(t=>ports.reduce((s,p)=>s+num(p[t])*num(cfg.invest[t]),0));
  return {rounds,tot,cum,techProfit,techRev,techInv,roundTech};
}

// many games at once. opts: games, strat (full|rational|mixed), weather, seed,
// ports (fixed team portfolios; random portfolios when missing), from, base (as in simulate)
function scenarioTest(cfg,actuals,opts){
  const n=cfg.nTeams, nR=cfg.rounds.length, from=opts.from||0, N=Math.max(1,opts.games||300);
  const rng=mulberry32(opts.seed!=null?opts.seed:Date.now()%1e9), fixed=!!opts.ports;
  const techP=Array(NTECH).fill(0), techI=Array(NTECH).fill(0), roundTech=cfg.rounds.map(()=>Array(NTECH).fill(0));
  const price=cfg.rounds.map(()=>({sum:0,short:0,dist:{}})), shortHist=Array(nR+1).fill(0);
  const domAll=Array(NTECH).fill(0), domWin=Array(NTECH).fill(0), wins=Array(n).fill(0), totSum=Array(n).fill(0), rankSum=Array(n).fill(0);
  let changes=0;
  for(let g=0;g<N;g++){
    const ports=fixed?opts.ports:Array.from({length:n},()=>randomPortfolio(cfg,rng));
    const strats=ports.map(()=>opts.strat==="mixed"?(rng()<.5?"full":"rational"):(opts.strat||"full"));
    const sim=simulate(cfg,actuals,ports,strats,{weather:opts.weather,sigma:opts.sigma,from,base:opts.base},rng);
    let ns=0;
    for(let r=from;r<nR;r++){const x=sim.rounds[r].res; if(x.shortage){ns++;price[r].short++} price[r].sum+=x.price;
      const k=x.shortage?"short":String(x.price); price[r].dist[k]=(price[r].dist[k]||0)+1;
      for(let t=0;t<NTECH;t++) roundTech[r][t]+=sim.roundTech[r][t];}
    shortHist[ns]++;
    for(let t=0;t<NTECH;t++){techP[t]+=sim.techProfit[t];techI[t]+=sim.techInv[t]}
    const w=argmax(sim.tot); wins[w]++;
    sim.tot.forEach((v,i)=>{totSum[i]+=v; rankSum[i]+=1+sim.tot.filter(x=>x>v).length});
    if(!fixed){ports.forEach(p=>domAll[dominant(p,cfg)]++); domWin[dominant(ports[w],cfg)]++}
    if(from===0&&nR>4&&argmax(sim.cum[3])!==w) changes++;
  }
  const perB=techP.map((p,t)=>techI[t]>0?p/techI[t]:null);
  return {N,n,from,fixed,perB,
    roundTech:roundTech.map(row=>row.map((p,t)=>techI[t]>0?p/techI[t]:null)),
    price:price.map(p=>({avg:p.sum/N,short:p.short/N,dist:p.dist})),
    avgShort:shortHist.reduce((s,h,k)=>s+h*k,0)/N, shortHist,
    leaderChange:from===0&&nR>4?changes/N:null,
    ratios:fixed?null:domAll.map((a,t)=>{const ps=a/(N*n), ws=domWin[t]/N; return {ps,ws,ratio:ps>0?ws/ps:null}}),
    teams:Array.from({length:n},(_,i)=>({win:wins[i]/N,avg:totSum[i]/N,rank:rankSum[i]/N}))};
}
