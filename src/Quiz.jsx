import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { api } from './api'
import { useEffect } from 'react'

export default function Quiz() {
  const [form, setForm] = useState({ topic: '', difficulty: 'Easy', count: 5, document_id: '' })
  const [documents,setDocuments] = useState([])
  async function loadDocuments(){ try { setDocuments(await api('/documents',undefined,'GET')) } catch {} }
  useEffect(()=>{ loadDocuments() },[])
  const [quiz, setQuiz] = useState(null)
  const [i, setI] = useState(0)
  const [choice, setChoice] = useState(null)
  const [fb, setFb] = useState(null)        // feedback for current question
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const card = useRef()

  useLayoutEffect(() => { // flip each new question like a flashcard
    if (!card.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.from(card.current, { y: 30, scale: .96, opacity: 0, duration: .5, ease: 'power3.out' })
      gsap.from('.option, .review', { x: -24, opacity: 0, stagger: .08, delay: .15, clearProps: 'transform,opacity' })
      if (done) { // count the score up from zero
        const text = card.current.querySelector('h1').firstChild, n = { v: 0 }
        gsap.to(n, { v: fb.result.percent, duration: 1.2, onUpdate: () => { text.nodeValue = Math.round(n.v) + '%' } })
      }
    }, card)
    return () => ctx.revert()
  }, [quiz, i, done])

  async function request(work) {
    setBusy(true); setError('')
    try { await work() } catch (e) { setError(e.message) }
    setBusy(false)
  }
  const start = e => { e.preventDefault(); request(async () => {
    if (form.topic.trim().length < 2) throw new Error('Type a topic first.')
    setQuiz(await api('/quiz', { ...form, count: Number(form.count), document_id: form.document_id ? Number(form.document_id) : null }))
    setI(0); setChoice(null); setFb(null); setDone(false)
  }) }
  const submit = () => request(async () => setFb(await api(`/quiz/${quiz.id}/answer`, { index: i, choice })))
  const next = () => {
    if (fb.result) return setDone(true)
    setI(i + 1); setChoice(null); setFb(null)
  }

  if (!quiz) return <form className="glass panel" onSubmit={start}>
    <div className="eyebrow">✦ Study Buddy practice</div><h1>Quiz generator</h1><p>Choose your topic and difficulty. Your AI-generated questions are created just for this session.</p>
    <label>Topic<input value={form.topic} maxLength="150" placeholder="e.g. Operating systems" onChange={e => setForm({ ...form, topic: e.target.value })} /></label>
    <div className="document-select-head"><label>Use uploaded material (optional)<select value={form.document_id} onChange={e=>setForm({...form,document_id:e.target.value})}><option value="">General topic quiz</option>{documents.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label><button type="button" className="ghost" onClick={loadDocuments}>Refresh files</button></div>
    <label>Difficulty<select value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })}>
      <option>Easy</option><option>Medium</option><option>Hard</option></select></label>
    <label>Questions<select value={form.count} onChange={e => setForm({ ...form, count: e.target.value })}>
      {[3, 5, 10, 15].map(n => <option key={n}>{n}</option>)}</select></label>
    <button className="primary" disabled={busy}>{busy ? 'Writing questions…' : 'Generate quiz'}</button>
    {error && <p className="error">{error}</p>}
  </form>

  if (done) return <div ref={card} className="glass panel">
    <h1>{`${fb.result.percent}%`}</h1>
    <p>You got {fb.result.correct} of {fb.result.total} correct.</p>
    {fb.review.map((q, n) => <div key={n} className={q.chosen === q.answer ? 'review good' : 'review bad'}>
      <b>{q.question}</b><p>Correct answer: {q.options[q.answer]}</p>
      {q.chosen !== q.answer && <p>You chose: {q.options[q.chosen]}. {q.explanation}</p>}</div>)}
    <button className="primary" onClick={() => setQuiz(null)}>New quiz</button>
  </div>

  const q = quiz.questions[i]
  return <div ref={card} className="glass panel">
    <div className="ai-result">✦ Study Buddy quiz</div>
    <div className="bar"><i style={{ width: `${(i + 1) / quiz.questions.length * 100}%` }} /></div>
    <p>Question {i + 1} of {quiz.questions.length}</p>
    <h2>{q.question}</h2>
    {q.options.map((o, n) => <button key={n} disabled={busy || !!fb} onClick={() => setChoice(n)}
      className={'option ' + (fb ? (n === fb.answer ? 'good' : n === choice ? 'bad' : '') : n === choice ? 'on' : '')}>{o}</button>)}
    {fb && <p><b>{fb.correct ? 'Correct.' : 'Incorrect.'}</b> {fb.explanation}</p>}
    {error && <p className="error">{error} <button onClick={() => setQuiz(null)}>Start over</button></p>}
    <button className="primary" disabled={busy || choice === null} onClick={fb ? next : submit}>
      {busy ? 'Checking…' : !fb ? 'Submit answer' : fb.result ? 'See results' : 'Next question'}</button>
  </div>
}
