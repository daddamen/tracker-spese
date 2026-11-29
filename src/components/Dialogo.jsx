import { useEffect, useState, useSyncExternalStore } from 'react'

// Finestre di dialogo INTERNE all'app (al posto di prompt/confirm del sistema)
let stato = null
const asc = new Set()
const imposta = (s) => { stato = s; asc.forEach((f) => f()) }
const apri = (d) => new Promise((resolve) => imposta({ ...d, resolve }))
export const chiediTesto = (titolo, o = {}) => apri({ tipo: 'testo', titolo, ...o })          // -> testo oppure null
export const chiediConferma = (titolo, testo, o = {}) => apri({ tipo: 'conferma', titolo, testo, ...o }) // -> true / false

export function DialogoHost() {
  const d = useSyncExternalStore((f) => { asc.add(f); return () => asc.delete(f) }, () => stato)
  const [valore, setValore] = useState('')
  useEffect(() => { setValore(d?.valore ?? '') }, [d])
  const chiudi = (r) => { const res = d.resolve; imposta(null); res(r) }
  useEffect(() => {
    if (!d) return
    const k = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); chiudi(null) } }
    window.addEventListener('keydown', k, true) // in cattura: non chiude anche la finestra sotto
    return () => window.removeEventListener('keydown', k, true)
  }, [d])
  if (!d) return null
  const testo = d.tipo === 'testo'
  return (
    <div className="velo dialogo" onMouseDown={(e) => e.target === e.currentTarget && chiudi(null)}>
      <div className="foglio dialogo-box" role="dialog" aria-modal="true" aria-label={d.titolo}>
        <h2>{d.titolo}</h2>
        {d.testo && <p className="piccolo">{d.testo}</p>}
        {testo && <input autoFocus value={valore} placeholder={d.etichetta} aria-label={d.etichetta ?? d.titolo} onChange={(e) => setValore(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && valore.trim() && chiudi(valore)} />}
        <div className="dialogo-azioni">
          <button className="btn" onClick={() => chiudi(testo ? null : false)}>Annulla</button>
          <button className={`btn ${d.pericolo ? 'pericolo' : 'primario'}`} disabled={testo && !valore.trim()} onClick={() => chiudi(testo ? valore : true)}>{d.conferma ?? (testo ? 'Crea' : 'Conferma')}</button>
        </div>
      </div>
    </div>
  )
}
