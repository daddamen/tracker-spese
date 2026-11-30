import { createContext, useContext } from 'react'
export const DatiPersone = createContext({ persone: [], gruppi: [], societa: [] })
export const usePersone = () => useContext(DatiPersone)
