import { useState } from 'react'
import Markdown from 'react-markdown'
import { api } from './api'
export default function Study({ type, title, hint, action }) {
  const [text,setText]=useState(''),[reply,setReply]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('')
  async function send(e){e.preventDefault();if(text.trim().length<2)return setError('Type a study topic or question first.');setBusy(true);setError('');setReply('');try{setReply((await api('/'+type,{text})).text)}catch(err){setError(err.message)}finally{setBusy(false)}}
  return <form className="glass panel" onSubmit={send}><div className="eyebrow">✦ Study Buddy AI</div><h1>{title}</h1><textarea rows="3" maxLength="2000" aria-label={title} placeholder={hint} value={text} onChange={e=>setText(e.target.value)}/><button className="primary" disabled={busy}>{busy?'Thinking…':action}</button>{error&&<p className="error">{error}</p>}{reply&&<><div className="ai-result">✦ Study Buddy response</div><article><Markdown>{reply}</Markdown></article></>}</form>
}
