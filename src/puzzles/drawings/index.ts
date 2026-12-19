import type { ComponentType } from 'react'
import { Scales } from './Scales.tsx'
import { Train } from './Train.tsx'

/** The drawings of the typed-answer riddles, by the key that the content writes in config.drawing. */
export const drawings = { train: Train, scales: Scales } satisfies Record<string, ComponentType>

export type DrawingKey = keyof typeof drawings
