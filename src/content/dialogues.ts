import dialogues from './dialogues.json'

export type Who = 'doudou' | 'pipoune' | 'mimoune' | 'devil'

/** Who speaks a line and how, and who listens in front (the "Émotions des dialogues" table of docs/scenario.md). */
export interface SpokenStyle {
  speaker: Who
  emotion: string
  listener: Who
  listenerEmotion: string
}

/** A stage direction: told by no one, no portrait. */
export interface NarrationStyle {
  speaker: 'narration'
}

export type LineStyle = SpokenStyle | NarrationStyle

// tools/build-texts.mjs already refused any other character
const all = dialogues as Record<string, LineStyle>

/** The style of a dialogue line (`step1.success`, `step5.intro`, `hint`…); throws when the scenario has none. */
export function lineStyle(lineId: string): LineStyle {
  const style = all[lineId]
  if (!style) throw new Error(`no dialogue style for ${lineId}`)
  return style
}
