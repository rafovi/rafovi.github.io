/**
 * Усі проєкти портфоліо. Картки, фільтри, лічильники й блок «У фокусі»
 * будуються автоматично з цього списку.
 *
 * Як додати новий сайт:
 * 1. Поклади превʼю в public/projects/<slug>/ (desktop.webp, desktop-720.webp,
 *    mobile.webp, long.webp, extra-1.webp …) — скрипт: npm run shots -- <slug>
 * 2. Додай обʼєкт у масив `projects` нижче (порядок у масиві = порядок на сайті).
 * 3. Якщо потрібна нова ніша — додай її в `categories`.
 */

export type Lang = 'ua' | 'en'
export type L10n = Record<Lang, string>

export type CategoryId =
  | 'beauty'
  | 'medicine'
  | 'food'
  | 'ecommerce'
  | 'auto'
  | 'construction'
  | 'services'
  | 'furniture'

/** Порядок тут = порядок фільтрів. Показуються лише ніші, де є хоча б один проєкт. */
export const categories: { id: CategoryId; label: L10n }[] = [
  { id: 'beauty', label: { ua: 'Краса та стиль', en: 'Beauty & Style' } },
  { id: 'medicine', label: { ua: 'Медицина', en: 'Healthcare' } },
  { id: 'food', label: { ua: 'Ресторани та заклади', en: 'Restaurants & Cafés' } },
  { id: 'ecommerce', label: { ua: 'Інтернет-магазини', en: 'E-commerce' } },
  { id: 'auto', label: { ua: 'Автомобільний бізнес', en: 'Automotive' } },
  { id: 'construction', label: { ua: 'Будівництво та ремонт', en: 'Construction & Renovation' } },
  { id: 'services', label: { ua: 'Послуги', en: 'Services' } },
  { id: 'furniture', label: { ua: 'Меблі та інтерʼєр', en: 'Furniture & Interior' } },
]

export type ProjectType = 'concept' | 'demo' | 'client'
export const projectTypes: Record<ProjectType, L10n> = {
  concept: { ua: 'Concept Project', en: 'Concept Project' },
  demo: { ua: 'Demo Project', en: 'Demo Project' },
  client: { ua: 'Клієнтський проєкт', en: 'Client Project' },
}

export type Project = {
  id: number
  slug: string
  name: string
  /** Адреса живого сайту */
  url: string
  category: CategoryId
  type: ProjectType
  year: number
  /** Формат сайту одним рядком */
  format: L10n
  /** Коротко — для карток */
  short: L10n
  /** Розгорнуто — для «У фокусі» та швидкого перегляду */
  description: L10n
  /** Що всередині: ключові функції */
  features: { ua: string[]; en: string[] }
  stack: string[]
  /** Колір проєкту для акцентів у картці */
  accent: string
  images: {
    desktop: string
    desktopSmall: string
    mobile: string
    /** Довгий знімок сторінки для прокрутки при наведенні */
    long: string
    extra: string[]
  }
  /** Показати в блоці «У фокусі» */
  featured: boolean
}

const img = (slug: string, extras: number) => ({
  desktop: `projects/${slug}/desktop.webp`,
  desktopSmall: `projects/${slug}/desktop-720.webp`,
  mobile: `projects/${slug}/mobile.webp`,
  long: `projects/${slug}/long.webp`,
  extra: Array.from({ length: extras }, (_, i) => `projects/${slug}/extra-${i + 1}.webp`),
})

const live = (slug: string) => `https://rafovi.github.io/${slug}/`

export const projects: Project[] = [
  {
    id: 1,
    slug: 'onyra',
    name: 'ONYRA',
    url: live('onyra'),
    category: 'auto',
    type: 'concept',
    year: 2026,
    format: { ua: 'Лендинг · UA / EN', en: 'Landing page · UA / EN' },
    short: {
      ua: 'Детейлінг-студія: глибокий чорний, хром і кінематографічна прокрутка.',
      en: 'Detailing studio: deep black, chrome and cinematic scrolling.',
    },
    description: {
      ua: 'Односторінковий сайт детейлінг-студії в Києві. Темна хромова естетика, великі шрифти й анімації, що відкривають послуги, пакети та результати робіт. Є калькулятор вартості і запис.',
      en: 'A one-page site for a Kyiv detailing studio. Dark chrome aesthetics, oversized type and motion that unveils services, packages and results. Includes a price estimator and booking.',
    },
    features: {
      ua: ['Калькулятор вартості', 'Пакети послуг', 'Дві мови'],
      en: ['Price estimator', 'Service packages', 'Two languages'],
    },
    stack: ['HTML', 'CSS', 'JavaScript'],
    accent: '#D9DEE6',
    images: img('onyra', 2),
    featured: true,
  },
  {
    id: 2,
    slug: 'oretty',
    name: 'Oretty',
    url: live('oretty'),
    category: 'beauty',
    type: 'concept',
    year: 2026,
    format: { ua: 'Лендинг · UA / EN', en: 'Landing page · UA / EN' },
    short: {
      ua: 'Салон краси з мʼякою пудровою палітрою та елегантною типографікою.',
      en: 'A beauty salon with a soft powder palette and elegant typography.',
    },
    description: {
      ua: 'Сайт салону краси: манікюр, брови, косметологія та SPA. Тиха розкіш у пудрових відтінках, апаратні процедури, прайс, майстри та онлайн-запис.',
      en: 'A beauty salon site: nails, brows, cosmetology and spa. Quiet luxury in powder tones, device treatments, price list, specialists and online booking.',
    },
    features: {
      ua: ['Онлайн-запис', 'Прайс із вкладками', 'Подарункові сертифікати'],
      en: ['Online booking', 'Tabbed price list', 'Gift cards'],
    },
    stack: ['HTML', 'CSS', 'JavaScript'],
    accent: '#C79A86',
    images: img('oretty', 2),
    featured: true,
  },
  {
    id: 3,
    slug: 'mirvo',
    name: 'MIRVO',
    url: live('mirvo'),
    category: 'construction',
    type: 'concept',
    year: 2026,
    format: { ua: 'Сайт компанії · UA / EN', en: 'Company website · UA / EN' },
    short: {
      ua: 'Ремонт під ключ: прозорі ціни, етапи робіт і калькулятор кошторису.',
      en: 'Turnkey renovation: transparent pricing, work stages and an estimate calculator.',
    },
    description: {
      ua: 'Сайт ремонтної компанії. Головна ідея — фіксований кошторис, тому в центрі уваги ціни за метр, етапи робіт і калькулятор. Окрема сторінка з портфоліо обʼєктів.',
      en: 'A renovation company website built around a fixed estimate: price per square metre, work stages and a calculator up front, plus a separate project portfolio page.',
    },
    features: {
      ua: ['Калькулятор кошторису', 'Етапи робіт', 'Портфоліо обʼєктів'],
      en: ['Estimate calculator', 'Work stages', 'Project portfolio'],
    },
    stack: ['HTML', 'CSS', 'JavaScript'],
    accent: '#F0642A',
    images: img('mirvo', 2),
    featured: false,
  },
  {
    id: 4,
    slug: 'flemio',
    name: 'Flemio',
    url: live('flemio'),
    category: 'food',
    type: 'concept',
    year: 2026,
    format: { ua: 'Лендинг', en: 'Landing page' },
    short: {
      ua: 'Кавʼярня, де напої обертаються по дузі, а фон змінює колір.',
      en: 'A café where drinks rotate along an arc and the background changes colour.',
    },
    description: {
      ua: 'Лендинг затишної кавʼярні в Києві. Головний екран — карусель кави, чаю та десертів: товари рухаються по дузі, а фон підлаштовується під вибраний напій.',
      en: 'A landing page for a cosy Kyiv café. The hero is a carousel of coffee, tea and desserts: items travel along an arc while the background adapts to the chosen drink.',
    },
    features: {
      ua: ['Карусель по дузі', 'Кава · чай · десерти', 'Кошик-демо'],
      en: ['Arc carousel', 'Coffee · tea · desserts', 'Demo cart'],
    },
    stack: ['HTML', 'CSS', 'JavaScript'],
    accent: '#D7A57A',
    images: img('flemio', 1),
    featured: false,
  },
  {
    id: 5,
    slug: 'orvena',
    name: 'ORVENA',
    url: live('orvena'),
    category: 'medicine',
    type: 'concept',
    year: 2026,
    format: { ua: 'Багатосторінковий сайт · 27 сторінок', en: 'Multi-page website · 27 pages' },
    short: {
      ua: 'Багатопрофільна клініка: спокійний дизайн, лікарі та запис на прийом.',
      en: 'A multi-specialty clinic: calm design, doctors and appointment booking.',
    },
    description: {
      ua: 'Повноцінний сайт клініки на 27 сторінок: відділення, лікарі, послуги, блог і сертифікати. Теплі відтінки, арки та спокійні анімації, окреме вікно запису на прийом.',
      en: 'A full 27-page clinic website: departments, doctors, services, blog and gift certificates. Warm tones, arches, calm motion and a dedicated appointment window.',
    },
    features: {
      ua: ['27 сторінок', 'Запис на прийом', 'Сторінки лікарів'],
      en: ['27 pages', 'Appointment booking', 'Doctor profiles'],
    },
    stack: ['HTML', 'CSS', 'JavaScript'],
    accent: '#D0754F',
    images: img('orvena', 1),
    featured: true,
  },
  {
    id: 6,
    slug: 'klaro',
    name: 'KLARO',
    url: live('klaro'),
    category: 'services',
    type: 'concept',
    year: 2026,
    format: { ua: 'Багатосторінковий сайт', en: 'Multi-page website' },
    short: {
      ua: 'Клінінгова компанія: чисто, світло і з калькулятором ціни.',
      en: 'A cleaning company: clean, bright and with a price calculator.',
    },
    description: {
      ua: 'Сайт клінінгу для квартир, будинків і офісів. Яскраві жовті акценти, послуги з цінами «від», пʼять кроків до чистоти, знижки та калькулятор прибирання.',
      en: 'A cleaning service website for flats, houses and offices. Bright yellow accents, services with starting prices, five steps to clean, discounts and a cleaning calculator.',
    },
    features: {
      ua: ['Калькулятор прибирання', 'Сторінки послуг', 'Знижки'],
      en: ['Cleaning calculator', 'Service pages', 'Discounts'],
    },
    stack: ['HTML', 'CSS', 'JavaScript'],
    accent: '#F7C536',
    images: img('klaro', 2),
    featured: false,
  },
  {
    id: 7,
    slug: 'clotwert',
    name: 'CLOTWERT',
    url: live('clotwert'),
    category: 'ecommerce',
    type: 'demo',
    year: 2026,
    format: { ua: 'Інтернет-магазин · демо', en: 'Online store · demo' },
    short: {
      ua: 'Магазин одягу: каталог, фільтри, кошик і оформлення замовлення.',
      en: 'A clothing store: catalogue, filters, cart and checkout.',
    },
    description: {
      ua: 'Демо-магазин українського бренду одягу. Повний шлях покупця: каталог із фільтрами, сортуванням і пошуком, сторінка товару, обране, кошик із промокодами та оформлення у 3 кроки. Без реальної оплати.',
      en: 'A demo store for a Ukrainian clothing brand. The full shopper journey: catalogue with filters, sorting and search, product page, wishlist, cart with promo codes and a 3-step checkout. No real payments.',
    },
    features: {
      ua: ['Каталог і фільтри', 'Кошик і промокоди', 'Оформлення у 3 кроки'],
      en: ['Catalogue & filters', 'Cart & promo codes', '3-step checkout'],
    },
    stack: ['HTML', 'CSS', 'JavaScript'],
    accent: '#FF5A47',
    images: img('clotwert', 2),
    featured: true,
  },
  {
    id: 8,
    slug: 'fatsion',
    name: 'FATSION',
    url: live('fatsion'),
    category: 'beauty',
    type: 'concept',
    year: 2026,
    format: { ua: 'Багатосторінковий сайт', en: 'Multi-page website' },
    short: {
      ua: 'Барбершоп: глибокий синій, електричний лайм і запис у 7 кроків.',
      en: 'A barbershop: midnight blue, electric lime and 7-step booking.',
    },
    description: {
      ua: 'Сайт барбершопу з характером: строга палітра з синього й лайму, прайс без сюрпризів, команда з персональними сторінками, галерея, вакансії й запис у 7 кроків.',
      en: 'A barbershop site with attitude: a strict midnight-blue and lime palette, transparent pricing, team with personal pages, gallery, careers and a 7-step booking flow.',
    },
    features: {
      ua: ['Запис у 7 кроків', 'Сторінки барберів', 'Вакансії'],
      en: ['7-step booking', 'Barber profiles', 'Careers'],
    },
    stack: ['Next.js', 'React', 'TypeScript'],
    accent: '#DBFF00',
    images: img('fatsion', 2),
    featured: true,
  },
  {
    id: 9,
    slug: 'tapie',
    name: 'TAPIE',
    url: live('tapie'),
    category: 'beauty',
    type: 'concept',
    year: 2026,
    format: { ua: 'Багатосторінковий сайт', en: 'Multi-page website' },
    short: {
      ua: 'Тату- і пірсинг-студія в стилі dark editorial.',
      en: 'A tattoo and piercing studio in a dark editorial style.',
    },
    description: {
      ua: 'Сайт тату-студії з напрямом пірсингу. Темна редакційна стилістика, галерея з фільтрами й повноекранним переглядом, майстри з особистими сторінками, ціни та FAQ.',
      en: 'A tattoo studio with a piercing line. Dark editorial styling, filterable gallery with a full-screen viewer, artists with personal pages, pricing and FAQ.',
    },
    features: {
      ua: ['Галерея з фільтрами', 'Сторінки майстрів', 'Тату і пірсинг'],
      en: ['Filterable gallery', 'Artist pages', 'Tattoo & piercing'],
    },
    stack: ['Next.js', 'React', 'TypeScript'],
    accent: '#C4F82A',
    images: img('tapie', 2),
    featured: false,
  },
  {
    id: 10,
    slug: 'velmora',
    name: 'VELMORA',
    url: live('velmora'),
    category: 'food',
    type: 'concept',
    year: 2026,
    format: { ua: 'Багатосторінковий сайт', en: 'Multi-page website' },
    short: {
      ua: 'Італійський ресторан: темне кіно, золото і бронювання столика.',
      en: 'An Italian restaurant: dark cinema, muted gold and table booking.',
    },
    description: {
      ua: 'Сайт ресторану авторської італійської кухні. Кінематографічна темна атмосфера, меню з категоріями й фільтрами, шеф і команда, галерея та бронювання столика з календарем.',
      en: 'A fine-dining Italian restaurant. Cinematic dark mood, a menu with categories and filters, chef and team, gallery and table booking with a calendar.',
    },
    features: {
      ua: ['Меню з фільтрами', 'Бронювання столика', 'Галерея'],
      en: ['Filterable menu', 'Table booking', 'Gallery'],
    },
    stack: ['Next.js', 'React', 'TypeScript'],
    accent: '#C9A86A',
    images: img('velmora', 2),
    featured: true,
  },
  {
    id: 11,
    slug: 'lignaveo',
    name: 'LIGNAVEO',
    url: live('lignaveo'),
    category: 'furniture',
    type: 'concept',
    year: 2026,
    format: { ua: 'Багатосторінковий сайт', en: 'Multi-page website' },
    short: {
      ua: 'Меблі на замовлення: архітектурна сітка, матеріали та калькулятор.',
      en: 'Custom furniture: an architectural grid, materials and a calculator.',
    },
    description: {
      ua: 'Сайт виробництва меблів на замовлення. Архітектурний мінімалізм із кресленнями й розмірами, каталог виробів, інтерактивний каталог матеріалів, калькулятор вартості та портфоліо.',
      en: 'A custom furniture maker. Architectural minimalism with drawings and dimensions, product catalogue, interactive materials library, cost calculator and portfolio.',
    },
    features: {
      ua: ['Калькулятор вартості', 'Каталог матеріалів', 'Креслення'],
      en: ['Cost calculator', 'Materials library', 'Blueprint details'],
    },
    stack: ['Next.js', 'React', 'TypeScript'],
    accent: '#C9A27A',
    images: img('lignaveo', 1),
    featured: true,
  },
]

/** Ніші, у яких реально є проєкти (для фільтрів) */
export const usedCategories = categories.filter((c) => projects.some((p) => p.category === c.id))
/** Порядок у шоукейсі «У фокусі»: чергуємо темні й світлі палітри */
const SHOWCASE_ORDER = ['onyra', 'clotwert', 'velmora', 'oretty', 'fatsion', 'lignaveo', 'orvena']
export const featuredProjects = projects
  .filter((p) => p.featured)
  .sort((a, b) => (SHOWCASE_ORDER.indexOf(a.slug) + 1 || 99) - (SHOWCASE_ORDER.indexOf(b.slug) + 1 || 99))
export const categoryLabel = (id: CategoryId, lang: Lang) =>
  categories.find((c) => c.id === id)?.label[lang] ?? id
