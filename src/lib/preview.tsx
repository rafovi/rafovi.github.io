import { createContext, useContext } from 'react'

export type OpenPreview = (slug: string, from?: HTMLElement | null) => void
export const PreviewCtx = createContext<OpenPreview>(() => {})
export const usePreview = () => useContext(PreviewCtx)
