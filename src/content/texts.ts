import texts from './texts.json'

const all: Record<string, string> = texts

const NBSP = ' '

/** French typography: a non-breaking space before ! ? : ; » and after «, so a sign never starts a line. */
const frenchSpaces = (text: string) => text.replace(/ ([!?:;»])/g, `${NBSP}$1`).replace(/« /g, `«${NBSP}`)

/** The scenario text of `id` (docs/scenario.md), each `{name}` replaced by `vars[name]` when given. */
export function t(id: string, vars?: Record<string, string | number>): string {
  const text = all[id]
  if (text === undefined) {
    console.error(`t: unknown text id ${id}`)
    return id
  }
  const filled = vars ? text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole)) : text
  return frenchSpaces(filled)
}
