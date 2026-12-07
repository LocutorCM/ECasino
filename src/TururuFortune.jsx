import React,{useMemo,useRef,useState} from 'react';
import './tururu.css';

const symbols=[
 {id:'pig',icon:'🐷',name:'Tururu',pay:8,weight:13},
 {id:'coin',icon:'🪙',name:'Moneda dorada',pay:5,weight:18},
 {id:'ingot',icon:'🧧',name:'Sobre de fortuna',pay:7,weight:12},
 {id:'lantern',icon:'🏮',name:'Farol',pay:4,weight:15},
 {id:'fan',icon:'🪭',name:'Abanico',pay:4,weight:15},
 {id:'drum',icon:'🥁',name:'Tambor',pay:3,weight:14},
 {id:'wild',icon:'👑',name:'Wild',pay:10,weight:5},
 {id:'scatter',icon:'✨',name:'Scatter',pay:0,weight:8}
];
const lineRows=[
 [1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],
 [0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],
 [2,1,1,1,2],[0,0,1,1,2],[2,2,1,1,0],[1,0,1,2,1],[1,2,1,0,1],
 [0,1,0,1,0],[2,1,2,1,2],[1,1,0,1,1],[1,1,2,1,1],[0,2,0,2,0],
 [2,0,2,0,2],[0,2,2,2,0],[2,0,0,0,2],[0,1,2,2,1],[2,1,0,0,1]
];
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function draw(){const total=symbols.reduce((n,s)=>n+s.weight,0);return Array.from({length:total},(_,i)=>i).length&&(()=>{let r=Math.random()*total;for(const s of symbols){r-=s.weight;if(r<0)return s}return symbols[0]})()}
function makeGrid(){return Array.from({length:3},()=>Array.from({length:5},draw))}
function score(grid,scale,stake){let payout=0,won=new Set(),wins=[];for(let li=0;li<lineRows.length;li++){const line=lineRows[li],cells=line.map((row,col)=>grid[row][col]);let target=cells.find(s=>s.id!=='wild'&&s.id!=='scatter');if(!target)target=symbols.find(s=>s.id==='wild');let count=0;for(const s of cells){if(s.id==='scatter')break;if(s.id===target.id||s.id==='wild')count++;else break}if(count>=3){const multiplier=count===3?1.5:count===4?4:12;const amount=Math.floor(stake*target.pay*multiplier*scale);payout+=amount;for(let col=0;col<count;col++)won.add(line[col]*5+col);wins.push({line:li+1,count,amount})}}return{payout,won,wins}}
function Pig(){return <div className="tururu-pig" aria-label="Puerquito Tururu sonriente"><span className="pig-crown">♛</span><span className="pig-ear left"/><span className="pig-ear right"/><span className="pig-face"><i className="pig-eye left-eye"/><i className="pig-eye right-eye"/><b className="pig-snout"><i/><i/></b><span className="pig-smile"/></span><span className="pig-coin">🪙</span></div>}
export default function TururuFortune({variant,balance,busy,onStart,onFinish}){
 const [bet,setBet]=useState(variant==='1000'?100:50),[grid,setGrid]=useState(makeGrid),[spinning,setSpinning]=useState(false),[result,setResult]=useState(null),[freeSpins,setFreeSpins]=useState(0),[cascade,setCascade]=useState(0);
 const lock=useRef(false),scale=variant==='1000'?2.1:1.35,name='Tururu Fortune '+variant;
 const scatterCount=useMemo(()=>grid.flat().filter(s=>s.id==='scatter').length,[grid]);
 async function spin(){
  if(lock.current||busy||spinning)return;
  const free=freeSpins>0,amount=free?0:bet;
  if(!free&&!onStart(amount))return;
  lock.current=true;setSpinning(true);setResult(null);setCascade(0);
  if(free)setFreeSpins(v=>Math.max(0,v-1));
  let final=makeGrid();
  for(let t=0;t<16;t++){setGrid(makeGrid());await delay(75+t*3)}
  setGrid(final);await delay(300);
  let total=0,rounds=0,first=score(final,scale,bet);
  total+=first.payout;
  let active=first.won;
  while(active.size&&rounds<3){
   rounds++;setCascade(rounds);const next=final.map((row,r)=>row.map((s,col)=>active.has(r*5+col)?draw():s));final=next;setGrid(final);await delay(520);
   const nextScore=score(final,scale,bet);
   total+=Math.floor(nextScore.payout*(rounds===1?1.2:rounds===2?1.45:1.8));active=nextScore.won;
  }
  const scatters=final.flat().filter(s=>s.id==='scatter').length;
  let awarded=scatters>=5?18:scatters===4?12:scatters===3?8:0;
  if(awarded){setFreeSpins(v=>v+awarded);total+=Math.floor(bet*scale*(scatters===3?2:scatters===4?5:10))}
  setResult({payout:total,scatters,awarded,cascades:rounds,free});
  onFinish(name,total,(total?'¡Tururu encontró fortuna! ':'Ronda sin combinación. ')+(scatters>=3?' '+awarded+' giros gratis.':'')+(rounds?' '+rounds+' cascadas.':''),amount);
  setSpinning(false);lock.current=false;
 }
 return <div className={'tururu-game variant-'+variant}>
  <div className="tururu-banner"><div className="tururu-brand"><span>✦ EDICIÓN DE LA FORTUNA ✦</span><h2>TURURU <em>FORTUNE {variant}</em></h2><p>Gira con el puerquito sonriente y encuentra la fortuna</p></div><Pig/><div className="tururu-jackpot"><small>PREMIO DE TEMPORADA</small><b>{variant==='1000'?'1,000,000':'500,000'}</b><span>MONEDAS DEMO</span></div></div>
  <div className="tururu-machine"><div className="tururu-machine-top"><span>🐷 TURURU'S GOLDEN TEMPLE</span><span>25 LÍNEAS · 5 × 3</span></div><div className={'tururu-reels '+(spinning?'is-spinning':'')}>{grid.map((row,r)=>row.map((s,col)=><div key={r+'-'+col} className={'tururu-symbol '+(s.id==='wild'?'wild':s.id==='scatter'?'scatter':s.id==='pig'?'pig-symbol':'') }><span>{s.icon}</span><small>{s.id==='wild'?'WILD':s.id==='scatter'?'SCATTER':''}</small></div>))}</div><div className="tururu-machine-foot"><span>✦ 25 LÍNEAS ACTIVAS ✦</span><span>{cascade? 'CASCADA '+cascade+'/3':'BUENA SUERTE'}</span></div></div>
  {result&&<div className={'tururu-result '+(result.payout?'win':'')}><b>{result.payout?'¡TURURU TE TRAJO FORTUNA!':'SIGUE INTENTANDO'}</b><strong>{result.payout?'+'+result.payout.toLocaleString('es-MX')+' 🪙':'—'}</strong><small>{result.scatters>=3?'¡BONO DE GIROS GRATIS!':result.cascades?'Combinaciones en cascada':'Cada giro es una nueva ronda'}</small></div>}
  <div className="tururu-controls"><div className="tururu-bet"><label>APUESTA POR GIRO</label><div><button disabled={spinning||busy} onClick={()=>setBet(v=>Math.max(10,v-10))}>−</button><strong>{bet.toLocaleString('es-MX')} 🪙</strong><button disabled={spinning||busy} onClick={()=>setBet(v=>Math.min(5000,v+10))}>+</button></div></div><button className="tururu-spin" disabled={spinning||busy||(!freeSpins&&balance<bet)} onClick={spin}>{spinning?'GIRANDO…':freeSpins?'GIRO GRATIS · '+freeSpins:'GIRAR · '+bet.toLocaleString('es-MX')+' 🪙'}</button><div className="tururu-free"><small>GIROS GRATIS</small><b>{freeSpins}</b></div></div>
  <div className="tururu-paytable"><div><b>👑 WILD</b><span>Sustituye símbolos comunes</span></div><div><b>✨ SCATTER</b><span>3, 4 o 5 activan 8, 12 o 18 giros gratis</span></div><div><b>🌊 CASCADA</b><span>Los símbolos ganadores desaparecen y caen nuevos</span></div><div><b>🐷 TURURU</b><span>Símbolo especial de la fortuna</span></div></div>
  <p className="tururu-disclaimer">Juego original de entretenimiento. Las monedas son ficticias, no tienen valor monetario y no se pueden retirar.</p>
 </div>
}
