import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

export function Dialog({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; d.showModal(); return () => d.close(); }, []);
  return <dialog ref={ref} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => e.target === ref.current && onClose()}><div className="dialog"><header><h2>{title}</h2><button type="button" className="b quiet" onClick={onClose}>Close</button></header>{children}</div></dialog>;
}
const Ctx = createContext(null);
export const useUi = () => useContext(Ctx);
export function UiProvider({ children }) {
  const [note, setNote] = useState(null), [ask, setAsk] = useState(null), timer = useRef(0);
  const toast = useCallback((text, bad) => { clearTimeout(timer.current); setNote({ text, bad }); timer.current = setTimeout(() => setNote(null), bad ? 8000 : 3500); }, []);
  const confirm = useCallback((text, yes) => new Promise((done) => setAsk({ text, yes, done: (v) => { setAsk(null); done(v); } })), []);
  return <Ctx.Provider value={{ toast, confirm }}>{children}
    <div className="toast-wrap" role="status">{note && <p className={note.bad ? 'toast bad' : 'toast'}>{note.text}</p>}</div>
    {ask && <Dialog title="Please confirm" onClose={() => ask.done(false)}><p>{ask.text}</p><div className="btn-row"><button type="button" className="b danger" onClick={() => ask.done(true)}>{ask.yes}</button><button type="button" className="b" onClick={() => ask.done(false)}>Cancel</button></div></Dialog>}
  </Ctx.Provider>;
}
