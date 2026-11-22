export interface HeroMessages {
  close: string
  loading: string
}

export const messages: { en: HeroMessages; ru: HeroMessages } = {
  en: { close: 'Close', loading: 'Loading' },
  ru: { close: 'Закрыть', loading: 'Загрузка' },
}

export function resolveMessages(locale: string, overrides?: Partial<HeroMessages>): HeroMessages {
  const lang = locale.split('-')[0]!.toLowerCase()
  const base = (messages as Record<string, HeroMessages>)[lang] ?? messages.en
  return { ...base, ...overrides }
}
