import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import Quiz from './Quiz'
import Study from './Study'
import Knowledge from './Knowledge'
import { api } from './api'
import './style.css'

const features = [
  ['quiz', 'Quiz generator', 'Create AI-powered MCQs and test what you know.', '✦'],
  ['tutor', 'AI study tutor', 'Understand difficult concepts with simple explanations.', '✧'],
  ['notes', 'Smart study notes', 'Turn any subject into clear, organized revision notes.', '▤'],
  ['library', 'Knowledge base', 'Upload lecture notes and textbooks for source-grounded study.', '⌑']]
const icons = { home: 'M3 11l9-8 9 8v10H3z', quiz: 'M3 12h4l3-8 4 16 3-8h4',
  tutor: 'M4 4h16v13H9l-5 4z', notes: 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h5', library: 'M4 5h16v14H4zM8 9h8M8 13h5' }
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
function tilt(e) {
  if (calm()) return
  const r = e.currentTarget.getBoundingClientRect()
  gsap.to(e.currentTarget, { rotateY: ((e.clientX-r.left)/r.width-.5)*5, rotateX: ((e.clientY-r.top)/r.height-.5)*-5, transformPerspective:900, duration:.35 })
}
const flat = e => gsap.to(e.currentTarget,{rotateX:0,rotateY:0,duration:.55})

function Home({ go }) {
  const [history,setHistory] = useState([])
  const [error,setError] = useState('')
  useEffect(() => { api('/history').then(setHistory).catch(e => setError(e.message)) }, [])
  return <>
    <div className="eyebrow">Your personal AI learning space</div>
    <section className="hero glass">
      <div>
        <h1>Learn smarter.<br/><span>Practice better.</span></h1>
        <p>Upload lecture notes and textbooks, build a personal knowledge base, and turn your study material into summaries, flashcards, quizzes and grounded answers.</p>
        <div className="hero-actions">
          <button className="primary" onClick={() => go('quiz')}>Create a quiz <span aria-hidden="true">↗</span></button>
          <button className="ghost" onClick={() => go('tutor')}>Ask AI tutor</button>
        </div>
      </div>
      <div className="demo glass">
        <div><h3>Choose a topic</h3><p className="lit">Generative AI</p><p>Biology</p><p>Computer science</p></div>
        <div><h3>AI helps you</h3><p>✦ Generate MCQs</p><p>✧ Create flashcards</p><p>▤ Ask from your notes</p></div>
      </div>
    </section>
    <div className="section-head"><div><div className="eyebrow">Explore your tools</div><h2 style={{marginTop:12}}>Everything you need to study</h2></div><p>Powered by Google Gemini</p></div>
    <div className="cards">{features.map(([id,name,description,icon])=><button key={id} className="glass card" onClick={()=>go(id)} onPointerMove={tilt} onPointerLeave={flat}><span className="feature-icon">{icon}</span><h2>{name}</h2><p>{description}</p></button>)}</div>
    <div className="section-head"><div><div className="eyebrow">Your progress</div><h2 style={{marginTop:12}}>Recent quiz history</h2></div></div>
    {error && <p className="error">{error}</p>}
    {!history.length && !error && <div className="glass row"><span>Your completed quizzes will appear here.</span><span>—</span></div>}
    {history.map(h=><div key={h.id} className="glass row"><span>{h.topic} <small style={{color:'#bba9a8'}}>· {h.difficulty}</small></span><b>{h.percent}%</b></div>)}
  </>
}
function App(){
  const [page,setPage]=useState('home')
  const main=useRef()
  useLayoutEffect(()=>{
    if(calm()||!main.current)return
    const ctx=gsap.context(()=>{
      gsap.from(main.current.children,{y:18,opacity:0,stagger:.07,duration:.65,ease:'power3.out',clearProps:'all'})
      gsap.from('.hero h1 span',{y:24,opacity:0,stagger:.12,duration:.7,ease:'power3.out',clearProps:'all'})
      gsap.from('.demo p',{x:18,opacity:0,stagger:.08,delay:.2,duration:.5,clearProps:'all'})
    },main)
    return ()=>ctx.revert()
  },[page])
  useLayoutEffect(()=>{
    if(calm())return
    const ctx=gsap.context(()=>gsap.to('.orb',{y:-25,duration:4,yoyo:true,repeat:-1,ease:'sine.inOut'}))
    return ()=>ctx.revert()
  },[])
  return <div className="shell"><i className="orb"/><i className="orb"/>
    <nav className="glass" aria-label="Main navigation"><strong className="brand"><img src="/study-buddy-emblem.png" alt="Study Buddy logo" />Study Buddy</strong>
      {[['home','Dashboard'],...features.map(([id,name])=>[id,name])].map(([id,name])=><button key={id} className={page===id?'on':''} onClick={()=>setPage(id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[id]}/></svg>{name}</button>)}
      <small>Study smarter, one question at a time.</small>
    </nav>
    <main ref={main} key="main">
      {page==='home'&&<Home go={setPage}/>}
      <div hidden={page!=='quiz'}><Quiz/></div>
      <div hidden={page!=='tutor'}><Study type="tutor" title="Ask your AI study tutor" hint="e.g. Explain photosynthesis in simple words" action="Explain this topic"/></div>
      <div hidden={page!=='notes'}><Study type="notes" title="Create smart study notes" hint="e.g. The human digestive system" action="Generate my notes"/></div>
      <div hidden={page!=='library'}><Knowledge/></div>
    </main>
  </div>
}
createRoot(document.getElementById('root')).render(<App/>)
