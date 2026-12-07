import React,{useEffect,useMemo,useRef,useState} from 'react';
import './tururu.css';

const symbols=[
 {id:'mask',mark:'♛',name:'Máscara Garuda',pay:18,weight:5,tone:'mask'},
 {id:'ruby',mark:'◆',name:'Rubí real',pay:10,weight:12,tone:'ruby'},
 {id:'sapphire',mark:'⬟',name:'Zafiro',pay:8,weight:14,tone:'sapphire'},
 {id:'emerald',mark:'⬢',name:'Esmeralda',pay:7,weight:14,tone:'emerald'},
 {id:'pig',mark:'🐷',name:'Tururu',pay:12,weight:8,tone:'pig'},
 {id:'gold',mark:'✥',name:'Amuleto dorado',pay:6,weight:15,tone:'gold'},
 {id:'bell',mark:'♜',name:'Reliquia',pay:5,weight:16,tone:'bell'},
 {id:'wild',mark:'W',name:'Super Wild',pay:22,weight:4,tone:'wild'},
 {id:'scatter',mark:'✦',name:'Scatter',pay:0,weight:7,tone:'scatter'}
];
const paylines=[
 [1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],
 [0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],
 [2,1,1,1,2],[0,0,1,1,2],[2,2,1,1,0],[1,0,1,2,1],[1,2,1,0,1],
 [0,1,0,1,0],[2,1,2,1,2],[1,1,0,1,1],[1,1,2,1,1],[0,2,0,2,0],
 [2,0,2,0,2],[0,2,2,2,0],[2,0,0,0,2],[0,1,2,2,1],[2,1,0,0,1]
];
const multipliers=[2,3,5,8,12];
const grandMultipliers=[3,5,10,20,50];
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const draw=()=>{let n=Math.random()*symbols.reduce((a,s)=>a+s.weight,0);for(const s of symbols){n-=s.weight;if(n<0)return s}return symbols[0]};
const makeGrid=()=>Array.from({length:5},()=>Array.from({length:3},draw));
const evaluate=(grid,bet,scale)=>{
 let total=0,wins=[];
 paylines.forEach((line,index)=>{
  const cells=line.map((row,col)=>grid[col][row]);
  const first=cells.find(s=>!['wild','scatter'].includes(s.id));
  const target=first||symbols.find(s=>s.id==='wild');
  let count=0;
  for(const s of cells){if(s.id==='scatter')break;if(s.id===target.id||s.id==='wild')count++;else break}
  if(count>=3){const base=count===3?1:count===4?3.5:10;const amount=Math.floor(bet*target.pay*base*scale/25);total+=amount;wins.push({line:index+1,count,amount,cells:line.slice(0,count).map((row,col)=>col*3+row)})}
 });
 return {total,wins};
};
function PigMascot(){return <div className="tg-pig" aria-label="Tururu, puerquito de la fortuna"><div className="tg-pig-ear ear-a"/><div className="tg-pig-ear ear-b"/><div className="tg-pig-body"/><div className="tg-pig-head"><i className="tg-eye eye-a"/><i className="tg-eye eye-b"/><b className="tg-snout"><i/><i/></b><i className="tg-mouth"/></div><span className="tg-pig-spark">✦</span></div>}
export default function TururuFortune({variant,balance,busy,onStart,onFinish}){
 const isGrand=variant==='1000',scale=isGrand?1.55:1;
 const [bet,setBet]=useState(isGrand?100:50),[grid,setGrid]=useState(makeGrid),[spinning,setSpinning]=useState(false),[result,setResult]=useState(null),[freeSpins,setFreeSpins]=useState(0),[cascade,setCascade]=useState(0),[multiplier,setMultiplier]=useState(1),[nudges,setNudges]=useState(0),[selectedReel,setSelectedReel]=useState(0),[auto,setAuto]=useState(false),[quick,setQuick]=useState(false),[sound,setSound]=useState(true),[payInfo,setPayInfo]=useState(false),[lastWins,setLastWins]=useState([]);
 const lock=useRef(false),stop=useRef(false),autoRef=useRef(false),audioRef=useRef(null);
 function playSfx(kind){
  if(!sound)return;
  try{
   const AudioEngine=window.AudioContext||window.webkitAudioContext;
   if(!AudioEngine)return;
   const ctx=audioRef.current||(audioRef.current=new AudioEngine());
   if(ctx.state==='suspended')ctx.resume();
   const now=ctx.currentTime;
   const tones=kind==='spin'?[[110,.12,'sawtooth',.045],[165,.16,'triangle',.035],[220,.2,'sine',.025]]:
    kind==='stop'?[[520,.08,'triangle',.055],[780,.11,'sine',.035]]:
    kind==='win'?[[523,.18,'sine',.07],[659,.18,'sine',.07],[784,.22,'sine',.08],[1047,.38,'triangle',.09]]:
    kind==='bonus'?[[660,.15,'sine',.06],[880,.15,'sine',.07],[1109,.2,'triangle',.08],[1320,.36,'sine',.08]]:
    kind==='nudge'?[[330,.09,'square',.035],[440,.12,'triangle',.05],[660,.16,'sine',.06]]:
    [[440,.08,'sine',.025]];
   tones.forEach(([freq,duration,type,volume],i)=>{
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=type;osc.frequency.setValueAtTime(freq,now+i*.105);
    gain.gain.setValueAtTime(.0001,now+i*.105);
    gain.gain.exponentialRampToValueAtTime(volume,now+i*.105+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,now+i*.105+duration);
    osc.connect(gain);gain.connect(ctx.destination);
    osc.start(now+i*.105);osc.stop(now+i*.105+duration+.02);
   });
  }catch(e){/* Audio is optional; gameplay must continue if the device blocks sound. */}
 }
 const name='Tururu Fortune '+variant;
 const scatters=useMemo(()=>grid.flat().filter(s=>s.id==='scatter').length,[grid]);
 useEffect(()=>{autoRef.current=auto},[auto]);
 useEffect(()=>()=>{autoRef.current=false;stop.current=true},[]);
 const sleep=async ms=>{await wait(quick?Math.min(65,ms):ms)};
 async function spin(){
  if(lock.current||busy||spinning)return;
  const free=freeSpins>0,amount=free?0:bet;
  if(!free&&!onStart(amount))return;
  lock.current=true;stop.current=false;setSpinning(true);playSfx('spin');setResult(null);setLastWins([]);setCascade(0);
  if(free)setFreeSpins(v=>Math.max(0,v-1));
  let final=makeGrid();
  for(let turn=0;turn<15;turn++){if(stop.current)break;setGrid(makeGrid());await sleep(85+turn*5)}
  const chosen=makeGrid();
  for(let col=0;col<5;col++){if(stop.current){setGrid(chosen);break}setGrid(old=>old.map((r,c)=>c===col?chosen[col]:r));playSfx('stop');await sleep(quick?80:210)}
  final=chosen;setGrid(final);await sleep(quick?50:260);
  let scored=evaluate(final,bet,scale),total=scored.total,winCells=scored.wins.flatMap(w=>w.cells),rounds=0;
  setLastWins(scored.wins);
  while(winCells.length&&rounds<3&&!stop.current){
   rounds++;setCascade(rounds);await sleep(quick?100:420);
   final=final.map((col,c)=>col.map((s,r)=>winCells.includes(c*3+r)?draw():s));
   setGrid(final);await sleep(quick?80:330);
   scored=evaluate(final,bet,scale);total+=Math.floor(scored.total*(rounds===1?1.15:rounds===2?1.35:1.6));winCells=scored.wins.flatMap(w=>w.cells);setLastWins(scored.wins);
  }
  const scatterCount=final.flat().filter(s=>s.id==='scatter').length;
  const awarded=scatterCount>=5?20:scatterCount===4?12:scatterCount===3?8:0;
  if(awarded){setFreeSpins(v=>v+awarded);total+=Math.floor(bet*scale*(scatterCount===3?2:scatterCount===4?5:12))}
  const railMultipliers=isGrand?grandMultipliers:multipliers;
  const wildCount=final.flat().filter(s=>s.id==='wild').length;
  const x=wildCount?railMultipliers[Math.min(railMultipliers.length-1,wildCount-1)]:1;
  const hasWin=total>0;total=hasWin?Math.floor(total*x):0;setMultiplier(x);
  const extra=Math.random()<.14?1:0;if(extra)setNudges(v=>v+1);
  setResult({payout:total,scatterCount,awarded,cascades:rounds,free,multiplier:x});if(total>0)playSfx('win');if(awarded)playSfx('bonus');
  onFinish(name,total,(hasWin?'¡Premio de fortuna! ':'Sin combinación ganadora. ')+(awarded?' '+awarded+' giros gratis.':'')+(rounds?' '+rounds+' cascadas.':'')+' Multiplicador x'+x,amount);
  setSpinning(false);lock.current=false;
  if(autoRef.current&&!stop.current){await wait(700);if(autoRef.current)spin()}
 }
 function nudge(){
  if(spinning||!nudges)return;
  const col=selectedReel;
  const shifted=grid.map((reel,i)=>i===col?[reel[2],reel[0],reel[1]]:reel);
  setGrid(shifted);setNudges(v=>v-1);playSfx('nudge');
  const scored=evaluate(shifted,bet,scale);
  const bonus=scored.total?Math.floor(scored.total*multiplier):0;
  setLastWins(scored.wins);
  setResult({payout:bonus,scatterCount:0,awarded:0,cascades:0,free:false,nudged:true});
  if(bonus>0)onFinish(name,bonus,'Premio adicional de Ex Nudge en rodillo '+(col+1)+'.',0);
 }
 const setAutoMode=()=>{if(auto){setAuto(false);autoRef.current=false;stop.current=true}else{setAuto(true);autoRef.current=true;spin()}};
 return <div className={'tg-game '+(isGrand?'tg-1000':'tg-500')}>
  <section className="tg-scene"><div className="tg-sky"/><div className="tg-sun"/><div className="tg-temple temple-left"/><div className="tg-temple temple-right"/><div className="tg-wing wing-left">✧</div><div className="tg-wing wing-right">✧</div><div className="tg-statue"><div className="statue-crown">♛</div><div className="statue-head">◉</div><div className="statue-body">◆</div></div><div className="tg-scene-vignette"/><div className="tg-title-plaque"><span>ⓘ</span><strong>TURURU <em>GARUDA</em> <b>{variant}</b></strong><small>FORTUNE TEMPLE</small></div><PigMascot/><div className="tg-scene-caption">✦ EL TEMPLO DE LA FORTUNA ✦</div></section>
  <div className="tg-machine"><div className="tg-machine-heading"><span>✧</span><b>TURURU GARUDA {variant}</b><button onClick={()=>setPayInfo(v=>!v)}>ⓘ PREMIOS</button></div>
   <div className="tg-reel-area"><div className="tg-reels">{grid.map((reel,c)=><div className={'tg-reel '+(spinning?'reel-moving':'')} key={c} onClick={()=>setSelectedReel(c)}>{reel.map((s,r)=><div key={r} className={'tg-symbol '+s.tone+' '+(lastWins.some(w=>w.cells.includes(c*3+r))?'winning':'')}><span>{s.mark}</span><small>{s.id==='wild'?'SUPER WILD':s.id==='scatter'?'SCATTER':s.id==='pig'?'TURURU':''}</small></div>)}</div>)}</div>
    <aside className="tg-multiplier-rail"><span className="rail-label">FORTUNA</span>{(isGrand?grandMultipliers:multipliers).map((m,i)=><b className={'rail-chip chip-'+i} key={m}>{m}x</b>)}<button onClick={nudge} disabled={!nudges||spinning}>EX<br/>NUDGE<br/><strong>{nudges}</strong></button></aside>
   </div>
   <div className="tg-frame-foot"><span>25 LÍNEAS ACTIVAS</span><span>{cascade?'CASCADA '+cascade+'/3':'BUENA SUERTE'}</span><span>{freeSpins?'GIROS GRATIS '+freeSpins:'5 × 3 RODILLOS'}</span></div>
  </div>
  {payInfo&&<div className="tg-pay-panel"><button onClick={()=>setPayInfo(false)}>×</button><b>TABLA DE PREMIOS</b><span>Super Wild sustituye los símbolos de gema y reliquia.</span><span>3 / 4 / 5 símbolos iguales desde el primer rodillo: premio creciente.</span><span>3 o más Scatter: activa 8, 12 o 20 giros gratis.</span><span>El multiplicador lateral aumenta el premio de la ronda.</span></div>}
  <div className="tg-status"><div><small>GANANCIAS</small><strong>{result?.payout?result.payout.toLocaleString('es-MX'):'0'}</strong></div><div className="tg-status-message">{result?.nudged?'RODILLO MOVIDO':result?.payout?'¡TURURU ENCONTRÓ FORTUNA!':result?'PRUEBA TU SUERTE':'LISTO PARA GIRAR'}</div><div><small>MULTIPLICADOR</small><strong>x{multiplier}</strong></div></div>
  {result?.payout>0&&<div className="tg-win-pop">✦ ¡PREMIO! +{result.payout.toLocaleString('es-MX')} MONEDAS ✦</div>}
  <div className="tg-console"><div className="tg-pig-medallion"><PigMascot/></div><div className="tg-balance"><small>SALDO</small><b>{Math.floor(balance).toLocaleString('es-MX')}</b></div><div className="tg-bet-control"><small>APUESTA</small><div><button disabled={spinning} onClick={()=>setBet(v=>Math.max(10,v-10))}>−</button><b>{bet}</b><button disabled={spinning} onClick={()=>setBet(v=>Math.min(5000,v+10))}>+</button></div></div><button className="tg-spin" disabled={spinning||busy||(!freeSpins&&balance<bet)} onClick={spin}><span>{spinning?'Ⅱ':'↻'}</span><b>{spinning?'GIRANDO':freeSpins?'GIRO GRATIS':'GIRAR'}</b></button><div className="tg-side-controls"><button disabled={spinning||busy} onClick={setAutoMode} className={auto?'active':''}>⟳<small>{auto?'PARAR AUTO':'AUTO'}</small></button><button disabled={!spinning} onClick={()=>{stop.current=true;setAuto(false);autoRef.current=false}}>ϟ<small>PARADA RÁPIDA</small></button><button onClick={()=>{setSound(v=>!v);if(!sound){const AudioEngine=window.AudioContext||window.webkitAudioContext;if(AudioEngine){audioRef.current=audioRef.current||new AudioEngine();audioRef.current.resume();}setTimeout(()=>playSfx('bonus'),0)}}}>♫<small>{sound?'SONIDO ON':'SONIDO OFF'}</small></button></div></div>
  <div className="tg-bottom"><span>LV 0</span><b>MONEDAS DE JUEGO</b><strong>{Math.floor(balance).toLocaleString('es-MX')}</strong><label>✦ DEMO ✦</label></div>
  <div className="tg-nudge-select"><span>EX NUDGE · SELECCIONA RODILLO</span>{[0,1,2,3,4].map(n=><button key={n} className={selectedReel===n?'selected':''} onClick={()=>setSelectedReel(n)}>{n+1}</button>)}<button disabled={!nudges||spinning} onClick={nudge}>MOVER RODILLO ({nudges})</button></div>
  <p className="tg-disclaimer">Juego de entretenimiento con monedas virtuales sin valor monetario. No permite depósitos ni retiros.</p>
 </div>
}
