import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {create,landing,move} from './game'
import {landscape,logo} from './art'
import './style.css'

const local=import.meta.env.DEV
const fmt=n=>n.toLocaleString('ro-RO')
const themes=['Amurg','Neon','Sorbet']
const colors=['4aeacc ffc245 c984ff ff537e 98e858 609aff ff8640','00f6ff fff04b e771ff ff396f 24ff96 638aff ff9838','05bbbd ffba19 aa65e7 fa537d 78ce31 4d92ff ff7934']
const paths={
 trophy:'M5 2h14v2h4v5h-2v3h-4v2h-3v4h4v3H6v-3h4v-4H7v-2H3V9H1V4h4zm0 4H3v3h2zm14 0v3h2V6z',
 play:'M5 2v20l16-10z',
 sound:'M2 9h4l6-6v18l-6-6H2zm13-3q7 6 0 12v-4q2-2 0-4zm3-4q11 10 0 20v-3q7-7 0-14z',
 mute:'M2 9h4l6-6v18l-6-6H2zm13 0 2-2 2 2 2-2 2 2-2 2 2 2-2 2-2-2-2 2-2-2 2-2z',
 theme:'M2 3h20v18H2zm2 2v12l6-7 4 5 2-2 4 4V5zm10 2h4v4h-4z',
 pause:'M5 3h5v18H5zm9 0h5v18h-5z'
}
function Icon({id}){return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d={paths[id]}/></svg>}
let audio
function beep(freq,theme){
 try{
   audio??=new AudioContext()
   audio.resume()
   const notes=freq===540?[1,1.25,1.5]:freq===810?[1,1.25,1.5,2]:freq===85?[2,1.5,1]:[1]
   notes.forEach((ratio,i)=>{
     const o=audio.createOscillator(),v=audio.createGain()
     const t=audio.currentTime+i*.079,duration=[.14,.23,.31][theme]
     const hz=freq*ratio*[1,.6,1.45][theme]
     o.type=['square','triangle','sine'][theme]
     o.frequency.setValueAtTime(hz,t)
     if(theme===1)o.frequency.exponentialRampToValueAtTime(hz*.48,t+duration)
     if(theme===2)o.frequency.exponentialRampToValueAtTime(hz*1.16,t+.06)
     v.gain.setValueAtTime(0,t)
     v.gain.linearRampToValueAtTime([.035,.13,.09][theme],t+.006)
     v.gain.exponentialRampToValueAtTime(.0001,t+duration)
     o.connect(v).connect(audio.destination)
     o.start(t)
     o.stop(t+duration)
   })
 }catch{}
}
async function ranking(entry){
  if(local){
    const list=JSON.parse(localStorage.getItem('scores')||'[]')
    if(entry){
      list.push(entry)
      list.sort((a,b)=>b.score-a.score)
      localStorage.setItem('scores',JSON.stringify(list.slice(0,10)))
    }
    return list.slice(0,10)
  }
  const res=await fetch('/api/top',entry?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(entry)}:{})
  if(!res.ok)throw Error()
  return res.json()
}
function App(){
 const [page,set]=useState('home'),[theme,skin]=useState(+localStorage.theme||0)
 const [sound,toggle]=useState(localStorage.sound!=='false'),[best,record]=useState(+localStorage.best||0)
 const [rows,list]=useState(null),[error,fail]=useState(''),[busy,wait]=useState(false)
 const bg=useRef(),title=useRef(),game=useRef(null),[,refresh]=useState(0)
 const g=game.current,active=page==='play',level=1+Math.floor((g?.lines||0)/8)
 useEffect(()=>{
   function paint(){landscape(bg.current,theme)}
   paint()
   window.addEventListener('resize',paint)
   return ()=>window.removeEventListener('resize',paint)
 },[theme])
 useEffect(()=>{if(title.current)logo(title.current)},[page])
 function go(p){fail('');set(p)}
 function start(){
   game.current=create()
   go('play')
   if(sound)beep(540,theme)
 }
 function act(key){
   if(!active||g.over)return
   if(move(g,key)){
     if(sound)beep(g.over?85:g.combo?810:190,theme)
   }else if(sound&&key==='up')beep(360,theme)
   if(g.over){
     if(g.score>best){record(g.score);localStorage.best=g.score}
     go('end')
   }
   refresh(n=>n+1)
 }
 useEffect(()=>{
   if(!active)return
   const id=setInterval(()=>act('tick'),Math.max(95,780*.84**(level-1)))
   const pause=()=>{if(!g.over)set('pause')}
   window.addEventListener('blur',pause)
   return ()=>{clearInterval(id);window.removeEventListener('blur',pause)}
 },[page,level,sound,g,theme])
 useEffect(()=>{
   function keyboard(e){
     if(e.target.tagName==='INPUT')return
     if(e.key==='Escape'||e.key.toLowerCase()==='p'){
       if(!e.repeat&&!busy)go(active?'pause':page==='pause'?'play':'home')
       return
     }
     if(!active)return
     const key={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'up',' ':'drop'}[e.key]
     if(key){e.preventDefault();if(!e.repeat||!['up','drop'].includes(key))act(key)}
   }
   window.addEventListener('keydown',keyboard)
   return ()=>window.removeEventListener('keydown',keyboard)
 })
 useEffect(()=>{
   if(page!=='top'&&page!=='end')return
   let alive=true
   async function load(){
     try{const a=await ranking();if(alive){list(a);if(page==='top')fail('')}}
     catch{if(alive)fail('Topul nu este disponibil momentan.')}
   }
   load()
   const id=setInterval(load,5000)
   return ()=>{alive=false;clearInterval(id)}
 },[page])
 async function save(e){
   e.preventDefault()
   const name=e.target.elements.player.value.trim()
   if(!/^[\p{L}\p{N}_ -]{1,14}$/u.test(name))return fail('Folosește litere, cifre, spații, - sau _.')
   wait(true)
   try{list(await ranking({name,score:g.score}));go('top')}
   catch{fail('Nu s-a salvat. Încearcă din nou.')}
   finally{wait(false)}
 }
 const palette=colors[theme].split(' ')
 function cells(grid){return grid.flat().map((v,i)=><i key={i} className={v>0?'block':v<0?'ghost':''} style={{'--c':'#'+palette[Math.abs(v)-1]}}/>)}
 function board(){
   const grid=g.board.map(r=>r.slice())
   for(const y of [landing(g),g.y])g.p.forEach((r,j)=>r.forEach((v,i)=>{if(v)grid[y+j][g.x+i]=y===g.y?v:-v}))
   return cells(grid)
 }
 const back=<button className="link" disabled={busy} onClick={()=>go('home')}>← Meniu</button>
 return <main className={'skin'+theme+(active?' playing':'')}>
 <canvas ref={bg} id="bg"/>
 <header><span className="badge"><Icon id="trophy"/> {fmt(best)} <small>record</small></span>
 <button onClick={()=>{const v=(theme+1)%3;skin(v);localStorage.theme=v;if(sound)beep(540,v)}} aria-label="Schimbă tema"><Icon id="theme"/>{themes[theme]}</button>
 <button aria-label="Sunet" aria-pressed={sound} onClick={()=>{localStorage.sound=!sound;toggle(!sound);if(!sound)beep(440,theme)}}><Icon id={sound?'sound':'mute'}/></button></header>
 {page==='home'?<section className="home">
 <canvas width="258" height="61" ref={title} aria-label="Cascade" role="img"/>
 <button className="big" onClick={start}><Icon id="play"/>Joacă</button>
 <button className="big alt" onClick={()=>go('top')}><Icon id="trophy"/>Top 10</button>
 <button className="help" onClick={()=>go('help')}>Cum se joacă?</button>
 </section>:active?<section className="stage">
 <div className="board">{board()}</div>
 <aside className="stats">
   <canvas ref={title} width="258" height="61" aria-label="Cascade"/>
   <div className="card points"><small>Scor</small><output>{fmt(g.score)}</output></div>
   <div className="card"><small>Nivel</small>{level}
   <div className="meter">{Array.from({length:8},(_,i)=><span key={i} className={i<g.lines%8?'lit':''}/>)}</div>
   <small>Linii</small>{g.lines}</div>
   {g.combo>1&&<strong>Combo ×{g.combo}</strong>}
 </aside>
 <aside className="tools">
   <div className="card"><small>Urmează</small><div className="preview" style={{gridTemplateColumns:'repeat('+g.next[0].length+',1fr)'}}>{cells(g.next)}</div></div>
   <button aria-label="Pauză" onClick={()=>go('pause')}><Icon id="pause"/>Pauză</button>
   <div className="keys"><div><kbd>← →</kbd> Mută</div><div><kbd>↑</kbd> Rotește</div><div><kbd>↓</kbd> Coboară</div><div><kbd>Spațiu</kbd> Lasă piesa</div></div>
 </aside>
 <div className="pad">{['left','right','up','down','drop'].map((k,i)=><button key={k} aria-label={['Stânga','Dreapta','Rotire','Jos','Cădere instantanee'][i]} onClick={()=>act(k)}>{['←','→','↻','↓','⤓'][i]}</button>)}</div>
 </section>:<section className="panel">
 {page==='help'?<><h1>Cum se joacă?</h1><p>Completează rânduri pentru a le elimina. Blocurile rămase cad separat. Fiecare reacție în lanț multiplică punctele!</p><p>← → Mută piesa<br/>↑ Rotește &nbsp; ↓ Coboară<br/>Spațiu ⤓ Cădere instantanee<br/>P / Esc Pauză</p><p>La fiecare 8 linii, viteza crește. Lasă loc sus pentru piesa următoare.</p><button className="big" onClick={start}>Joacă</button></>:page==='top'?<>
 <h1>🏆 Top 10</h1><small>{local?'Pe acest dispozitiv':'Global · actualizare la 5 s'}</small>
 {rows?.map((r,i)=><div className="rank" key={i}><b>{i+1}</b>{r.name}<em>{fmt(r.score)}</em></div>)}
 {!rows?.length&&!error&&<p>{rows?'Fii primul care înscrie un scor!':'Se încarcă…'}</p>}
 </>:page==='pause'?<><h1>Pauză</h1><button className="big" onClick={()=>go('play')}>Continuă</button></>:<>
 <h1>Joc încheiat</h1><p>{fmt(g.score)} puncte · {g.lines} linii</p>
 {g.score>0&&(!rows||rows.length<10||rows[9].score<g.score)?<form onSubmit={save}><input name="player" placeholder="Numele tău" maxLength="14" required/><button className="big" disabled={busy}>Salvează</button></form>:<p>Scor insuficient pentru top.</p>}
 <button disabled={busy} className="big alt" onClick={start}>Din nou</button></>}
 {error&&<p role="alert">{error}</p>}{back}</section>}
 </main>
}
createRoot(document.getElementById('root')).render(<App/>)
