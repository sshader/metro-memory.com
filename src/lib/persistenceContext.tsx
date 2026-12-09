'use client'

import { createContext, useContext } from 'react'
import { PersistenceContextType } from './types'

export const PersistenceContext = createContext<PersistenceContextType>(
  null as any,
)

export const usePersistence = () => {
  const context = useContext(PersistenceContext)
  if (!context) {
    throw new Error('usePersistence must be used within a PersistenceProvider')
  }
  return context
}
