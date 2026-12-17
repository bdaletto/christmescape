import dialogues from './dialogues.json'

export type Who = 'doudou' | 'pipoune' | 'mimoune' | 'devil'

/** Who speaks a line and how, and who listens in front (the "Émotions des dialogues" table of docs/scenario.md). */
export interface LineStyle {
  speaker: Who
  emotion: string
  listener: Who
  listenerEmotion: string
}

// tools/build-texts.mjs already refused any other character
const all = dialogues as Record<string, LineStyle>

/** The style of a dialogue line (`step1.success`, `hint`…); throws when the scenario has none. */
export function lineStyle(lineId: string): LineStyle {
  const style = all[lineId]
  if (!style) throw new Error(`no dialogue style for ${lineId}`)
  return style
}
