/**
 * Основні дані бренду й контакти.
 * Порожній рядок = кнопка автоматично прихована на сайті.
 */
export const site = {
  brand: 'RAFOVI',
  url: 'https://rafovi.github.io/',
  /** Куди ведуть живі сайти з портфоліо */
  projectsBase: 'https://rafovi.github.io/',
  contacts: {
    /** Нік у Telegram без @ */
    telegram: 'rafovsk1y',
    /** Наприклад: hello@example.com */
    email: '',
    /** Нік в Instagram без @ */
    instagram: '',
    /** Нік на GitHub */
    github: 'rafovi',
  },
} as const

export type ContactKey = keyof typeof site.contacts

/** Готові посилання для заповнених контактів (порожні не потрапляють у список) */
export function contactLinks() {
  const c = site.contacts
  const all: { key: ContactKey; label: string; handle: string; href: string }[] = [
    { key: 'telegram', label: 'Telegram', handle: c.telegram && '@' + c.telegram, href: c.telegram && `https://t.me/${c.telegram}` },
    { key: 'email', label: 'Email', handle: c.email, href: c.email && `mailto:${c.email}` },
    { key: 'instagram', label: 'Instagram', handle: c.instagram && '@' + c.instagram, href: c.instagram && `https://instagram.com/${c.instagram}` },
    { key: 'github', label: 'GitHub', handle: c.github && 'github.com/' + c.github, href: c.github && `https://github.com/${c.github}` },
  ]
  return all.filter((l) => l.href)
}
