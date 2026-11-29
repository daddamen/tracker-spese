import { X } from 'lucide-react'
import { db } from '../db'
import { eliminaMovimento } from '../crediti'
import { chiediConferma } from './Dialogo'
import { euro, dataBreve, oggi } from '../lib'

// Menu delle azioni rapide (tieni premuto su un movimento)
export default function MenuMovimento({ m, onChiudi, onModifica, avvisa }) {
  const copia = () => { const { id, rimborsoDi, ricorrenzaId, saldato, dataSaldo, ...r } = m; return { ...r, data: oggi(), stato: 'effettuato' } }
  const prevista = m.stato === 'previsto'
  const voce = (icona, testo, azione, pericolo) => <button className={`menu-voce ${pericolo ? 'pericolo' : ''}`} onClick={azione}><span>{icona}</span>{testo}</button>
  return (
    <div className="velo" onMouseDown={(e) => e.target === e.currentTarget && onChiudi()}>
      <div className="foglio menu" role="dialog" aria-modal="true">
        <div className="foglio-testa">
          <div className="testo"><b>{m.nome}</b><small className="piccolo">{euro(m.importo)} · {dataBreve(m.data)}</small></div>
          <button className="icona-btn" onClick={onChiudi} aria-label="Chiudi"><X size={22} /></button>
        </div>
        {voce('✏️', 'Modifica', () => { onChiudi(); onModifica(m) })}
        {!m.rimborsoDi && voce('📋', 'Duplica (con la data di oggi)', async () => { await db.movimenti.add(copia()); onChiudi(); avvisa?.('Movimento duplicato') })}
        {!m.rimborsoDi && voce('📝', 'Duplica e modifica', () => { onChiudi(); onModifica(copia()) })}
        {voce(prevista ? '✅' : '🕒', prevista ? 'Segna come effettuata' : 'Segna come prevista', async () => { await db.movimenti.update(m.id, { stato: prevista ? 'effettuato' : 'previsto' }); onChiudi() })}
        {voce('🗑️', 'Elimina', async () => {
          if (await chiediConferma('Eliminare questo movimento?', `${m.nome} · ${euro(m.importo)}`, { conferma: 'Elimina', pericolo: true })) { await eliminaMovimento(m.id); onChiudi(); avvisa?.('Movimento eliminato') }
        }, true)}
      </div>
    </div>
  )
}
