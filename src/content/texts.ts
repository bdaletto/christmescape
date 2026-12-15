import texts from './texts.json'

const all: Record<string, string> = texts

/** The scenario text of `id` (docs/scenario.md), each `{name}` replaced by `vars[name]` when given. */
export function t(id: string, vars?: Record<string, string | number>): string {
  const text = all[id]
  if (text === undefined) {
    console.error(`t: unknown text id ${id}`)
    return id
  }
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole))
}
