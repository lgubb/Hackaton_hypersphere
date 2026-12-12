import data from '../../shared/cards.json'

export type Option = { code: string; label: string; color?: string; icon?: string }
export type Card = { code: string; family: string; title: string; art: string; field: string; note?: string; options?: Option[]; label?: string }
export type Question = {label:string; type:string; required:boolean; text?:string; refs?:string[]; options?:Option[]; when?:string; max?:number}
export const cards: Card[] = data.cards
export const families = data.families
export const pages: {title:string; questions:Question[]}[] = data.forms.onboarding
export const familyOf = (card:Card) => families.find(f => f.id === card.family)!
export const optionLabel = new Map<string,string>([...data.relations, ...cards.flatMap(c => [{code:c.code,label:c.label ?? c.title}, ...c.options ?? []])].map(o => [o.code,o.label]))
export function sheets(deck:Card[]) {
  return Array.from({length:Math.ceil(deck.length / 9)}, (_, page) => {
    const front = Array.from({length:9}, (_, i) => deck[page * 9 + i] ?? null)
    return {front, back: front.map((_, i) => front[i - i % 3 + 2 - i % 3])}
  })
}
