import { createContext, useContext } from 'react'

export const cubeThemes = ['classic', 'lunar', 'plush', 'ocean', 'cosmos'] as const
export type CubeTheme = typeof cubeThemes[number]
export const notations = ['friendly', 'dual', 'pro'] as const
export type Notation = typeof notations[number]

export const CubeThemeContext = createContext<CubeTheme>('classic')
export const NotationContext = createContext<Notation>('dual')

export function useCubeTheme() {
  return useContext(CubeThemeContext)
}
export function useNotation() {
  return useContext(NotationContext)
}

export function readPreference<T extends string>(key: string, choices: readonly T[]) {
  try {
    const saved = localStorage.getItem('rubiks-solver:' + key)
    return choices.find(value => saved === value)
  } catch { return undefined }
}

export function rememberPreference(key: string, value: string) {
  try { localStorage.setItem('rubiks-solver:' + key, value) } catch { /* Keep the in-memory selection. */ }
}
