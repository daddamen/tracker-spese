import { useRef } from 'react'
import { euro, dataBreve, fmtValuta } from '../lib'
import { usePersone } from '../persone'

export default function Riga({ m, voce, sotto, onClick, onLungo }) {
  const timer = useRef(null), lungo = useRef(false)
  const inizia = () => { if (!onLungo) return; lungo.current = false; timer.current = setTimeout(() => { lungo.current = true; navigator.vibrate?.(15); onLungo(m) }, 450) }
  const annulla = () => clearTimeout(timer.current)
  const clic = () => { if (lungo.current) { lungo.current = false; return } onClick?.() }
  const { persone, gruppi, societa } = usePersone()
  const prevista = m.stato === 'previsto'
  const nomeP = (id) => persone.find((p) => p.id === id)?.nome
  const tag = [
    m.credito && (m.saldato ? `✅ restituito il ${dataBreve(m.dataSaldo)}` : `💸 credito${nomeP(m.debitore) ? ' · ' + nomeP(m.debitore) : ''}`),
    m.pagataDa && `pagata da ${nomeP(m.pagataDa) ?? 'altri'}`,
    m.daPersona && `da ${persone.find((p) => p.id === m.daPersona)?.nome ?? '—'}`,
    m.daSocieta && `da ${societa.find((x) => x.id === m.daSocieta)?.nome ?? '—'}`,
    m.daGruppo && `da ${gruppi.find((g) => g.id === m.daGruppo)?.nome ?? '—'}`,
    m.gruppoId && (() => { const g = gruppi.find((x) => x.id === m.gruppoId); return `${g?.icona ?? '👥'} ${g?.nome ?? ''}` })()
  ].filter(Boolean)
  return (
    <li>
      <button className={`riga ${prevista ? 'prevista' : ''}`} onClick={clic} onPointerDown={inizia} onPointerUp={annulla} onPointerLeave={annulla} onPointerCancel={annulla}
        onContextMenu={onLungo ? (e) => { e.preventDefault(); annulla(); if (!lungo.current) onLungo(m) } : undefined}>
        <span className="pallino" style={{ background: (voce?.colore ?? '#64748b') + '26' }}>{voce?.icona ?? '💰'}</span>
        <span className="testo">
          <b>{m.nome}{prevista && <em className="badge-prev">Prevista</em>}</b>
          <small>{sotto ?? dataBreve(m.data)}{tag.map((t) => ' · ' + t).join('')}{m.ricorrenzaId ? ' · 🔁' : ''}</small>
        </span>
        <span className="cifra">
          <span className={`importo ${m.tipo}`}>{m.tipo === 'spesa' ? '−' : '+'}{euro(m.importo)}</span>
          {m.importoOrig && <small>{fmtValuta(m.importoOrig, m.valuta)}</small>}
        </span>
      </button>
    </li>
  )
}
