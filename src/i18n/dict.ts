import type { Lang } from '../data/projects'

const ua = {
  meta: {
    title: 'RAFOVI — незалежний веб-дизайнер і розробник',
    description:
      'Портфоліо RAFOVI: індивідуальні сайти для бізнесу — дизайн, розробка й анімації. Перегляньте живі проєкти.',
  },
  skip: 'Перейти до вмісту',
  nav: {
    home: 'Головна',
    projects: 'Проєкти',
    services: 'Послуги',
    about: 'Про мене',
    contact: 'Контакти',
    cta: 'Обговорити проєкт',
    menu: 'Меню',
    close: 'Закрити',
    langLabel: 'Мова сайту',
  },
  hero: {
    role: 'Independent Web Designer & Developer',
    lines: [['СТВОРЮЮ', 'САЙТИ,'], ['ЯКІ', '*ВИДІЛЯЮТЬ*'], ['ВАШ', 'БІЗНЕС.']],
    lead: 'Індивідуальний дизайн, сучасні технології та інтерактивні рішення для бізнесу.',
    primary: 'Переглянути роботи',
    secondary: 'Обговорити проєкт',
    scroll: 'Гортайте',
    live: 'Живі сайти',
    projectsCount: (n: number) => `${n} ${plural(n, 'проєкт', 'проєкти', 'проєктів')}`,
    nichesCount: (n: number) => `${n} ${plural(n, 'ніша', 'ніші', 'ніш')}`,
    open: 'Відкрити',
  },
  featured: {
    label: 'У фокусі',
    title: 'Роботи, з яких варто почати',
    note: 'Пʼять сайтів із різних ніш — від кінематографічного ресторану до інтернет-магазину.',
  },
  card: {
    view: 'Переглянути сайт',
    quick: 'Швидкий перегляд',
    newTab: '(відкриється в новій вкладці)',
  },
  catalog: {
    label: 'Каталог',
    title: 'Обрані проєкти',
    lead: 'Різні бізнеси. Різні завдання. Індивідуальний підхід до кожного проєкту.',
    all: 'Усі',
    filter: 'Фільтр за нішею',
    shown: (n: number) => `Показано: ${n}`,
    prev: 'Прокрутити ліворуч',
    next: 'Прокрутити праворуч',
  },
  preview: {
    close: 'Закрити перегляд',
    desktop: 'Компʼютер',
    mobile: 'Телефон',
    scrollHint: 'Гортайте сторінку всередині вікна',
    open: 'Відкрити сайт',
    format: 'Формат',
    niche: 'Ніша',
    stack: 'Технології',
    inside: 'Що всередині',
    prev: 'Попередній проєкт',
    next: 'Наступний проєкт',
    page: 'Сторінка',
    section: 'Розділ',
  },
  services: {
    label: 'Послуги',
    title: 'Що я можу зробити для вашого бізнесу',
    example: 'Приклад',
    items: [
      ['Лендинги', 'Одна сторінка, яка швидко пояснює, що ви пропонуєте, і веде до заявки.'],
      ['Багатосторінкові сайти', 'Окрема сторінка для кожної послуги, команди чи розділу — зручно і зрозуміло.'],
      ['Сайти для бізнесу', 'Представництво компанії в інтернеті: послуги, ціни, роботи та контакти.'],
      ['Інтернет-магазини (frontend)', 'Каталог, фільтри, картка товару й кошик — візуальна частина магазину.'],
      ['UI/UX-дизайн', 'Продумую, як людина рухається сайтом, щоб їй було легко знайти потрібне.'],
      ['Інтерактивні сайти', 'Калькулятори, конфігуратори, галереї — елементи, з якими хочеться взаємодіяти.'],
      ['Анімації та моушн', 'Плавний рух, який додає сайту характеру й не заважає читати.'],
    ],
  },
  why: {
    label: 'Чому RAFOVI',
    title: 'Сайт, зроблений під вас, а не під шаблон',
    items: [
      ['Індивідуальний дизайн', 'Кожен сайт — окремий візуальний стиль під конкретну нішу.'],
      ['Будь-які екрани', 'Окремо продумую вигляд на телефоні, планшеті й компʼютері.'],
      ['Сучасні анімації', 'Рух підкреслює зміст і не гальмує сторінку.'],
      ['Швидке завантаження', 'Стислі зображення та легкий код.'],
      ['Зручний інтерфейс', 'Зрозуміла навігація і чіткі кнопки дії.'],
      ['Увага до деталей', 'Відступи, шрифти й переходи перевіряю на кожній ширині.'],
      ['Структура під задачу', 'Розділи сайту будую під те, що потрібно саме вашому бізнесу.'],
    ],
  },
  process: {
    label: 'Процес',
    title: 'Як ми працюватимемо',
    steps: [
      ['Обговорення проєкту', 'Розбираємо бізнес, цілі, аудиторію та приклади, які вам подобаються.'],
      ['Концепція та дизайн', 'Структура сторінок і візуальний стиль, які погоджуємо разом.'],
      ['Розробка', 'Верстка, анімації та адаптація під усі пристрої.'],
      ['Тестування', 'Перевіряю сайт на різних екранах, у браузерах і на швидкість.'],
      ['Запуск', 'Публікую сайт і передаю все, що потрібно для подальшої роботи.'],
    ],
  },
  about: {
    label: 'Про мене',
    text: 'Створюю сучасні вебсайти, поєднуючи дизайн, технології та увагу до деталей. Кожен проєкт — це індивідуальна робота над візуальним стилем, зручністю та взаємодією користувача із сайтом.',
    projects: 'проєктів у портфоліо',
    niches: 'ніш бізнесу',
    langs: 'мови цього сайту',
    skillsTitle: 'Навички',
    skills: ['Веб-дизайн', 'UI/UX', 'Адаптивна верстка', 'React', 'Next.js', 'TypeScript', 'GSAP-анімації', 'Інтерактивні елементи'],
  },
  contact: {
    label: 'Контакти',
    title: ['СТВОРІМО', 'ЩОСЬ ОСОБЛИВЕ.'],
    lead: 'Маєте ідею для сайту? Давайте обговоримо ваш проєкт.',
    write: 'Написати в Telegram',
  },
  footer: {
    rights: 'Незалежний веб-дизайнер і розробник',
    top: 'Нагору',
    note: 'Усі проєкти в портфоліо — концепти та демо, створені для демонстрації можливостей.',
  },
}

export type Dict = typeof ua

const en: Dict = {
  meta: {
    title: 'RAFOVI — Independent Web Designer & Developer',
    description:
      'RAFOVI portfolio: custom websites for businesses — design, development and motion. Explore live projects.',
  },
  skip: 'Skip to content',
  nav: {
    home: 'Home',
    projects: 'Work',
    services: 'Services',
    about: 'About',
    contact: 'Contact',
    cta: 'Discuss a project',
    menu: 'Menu',
    close: 'Close',
    langLabel: 'Site language',
  },
  hero: {
    role: 'Independent Web Designer & Developer',
    lines: [['I', 'BUILD', 'WEBSITES'], ['THAT', 'MAKE', 'YOUR'], ['BUSINESS', '*STAND', 'OUT.*']],
    lead: 'Custom design, modern technology and interactive solutions for business.',
    primary: 'View work',
    secondary: 'Discuss a project',
    scroll: 'Scroll',
    live: 'Live websites',
    projectsCount: (n: number) => `${n} project${n === 1 ? '' : 's'}`,
    nichesCount: (n: number) => `${n} niche${n === 1 ? '' : 's'}`,
    open: 'Open',
  },
  featured: {
    label: 'In focus',
    title: 'Where to start',
    note: 'Five sites across different niches — from a cinematic restaurant to an online store.',
  },
  card: {
    view: 'View website',
    quick: 'Quick preview',
    newTab: '(opens in a new tab)',
  },
  catalog: {
    label: 'Index',
    title: 'Selected projects',
    lead: 'Different businesses. Different goals. A custom approach to every project.',
    all: 'All',
    filter: 'Filter by niche',
    shown: (n: number) => `Showing: ${n}`,
    prev: 'Scroll left',
    next: 'Scroll right',
  },
  preview: {
    close: 'Close preview',
    desktop: 'Desktop',
    mobile: 'Mobile',
    scrollHint: 'Scroll the page inside the window',
    open: 'Open website',
    format: 'Format',
    niche: 'Niche',
    stack: 'Stack',
    inside: 'Inside',
    prev: 'Previous project',
    next: 'Next project',
    page: 'Page',
    section: 'Section',
  },
  services: {
    label: 'Services',
    title: 'What I can build for your business',
    example: 'Example',
    items: [
      ['Landing Pages', 'One page that quickly explains your offer and leads visitors to get in touch.'],
      ['Multi-page Websites', 'A dedicated page for every service, team member or section — clear and easy.'],
      ['Business Websites', 'Your company online: services, prices, work and contacts.'],
      ['E-commerce Frontend', 'Catalogue, filters, product page and cart — the visual side of a store.'],
      ['UI/UX Design', 'I plan how people move through the site so they find what they need fast.'],
      ['Interactive Web Experiences', 'Calculators, configurators, galleries — things people enjoy using.'],
      ['Animation & Motion Design', 'Smooth motion that gives a site character without getting in the way.'],
    ],
  },
  why: {
    label: 'Why RAFOVI',
    title: 'Made for you, not for a template',
    items: [
      ['Custom design', 'Every site gets its own visual language for its niche.'],
      ['Every screen', 'Phone, tablet and desktop layouts are designed separately.'],
      ['Modern motion', 'Animation supports the content and keeps pages smooth.'],
      ['Fast loading', 'Compressed images and lightweight code.'],
      ['Easy to use', 'Clear navigation and obvious calls to action.'],
      ['Attention to detail', 'Spacing, type and transitions checked at every width.'],
      ['Built around your goals', 'The structure follows what your business actually needs.'],
    ],
  },
  process: {
    label: 'Process',
    title: 'How we will work',
    steps: [
      ['Project discussion', 'We go through your business, goals, audience and the references you like.'],
      ['Concept & design', 'Page structure and visual style that we agree on together.'],
      ['Development', 'Build, animation and adaptation for every device.'],
      ['Testing', 'I check the site on different screens, browsers and for speed.'],
      ['Launch', 'I publish the site and hand over everything you need next.'],
    ],
  },
  about: {
    label: 'About',
    text: 'I create modern websites by combining design, technology and attention to detail. Every project is individual work on visual style, usability and how people interact with the site.',
    projects: 'projects in the portfolio',
    niches: 'business niches',
    langs: 'languages of this site',
    skillsTitle: 'Skills',
    skills: ['Web design', 'UI/UX', 'Responsive layout', 'React', 'Next.js', 'TypeScript', 'GSAP animation', 'Interactive elements'],
  },
  contact: {
    label: 'Contact',
    title: ["LET'S CREATE", 'SOMETHING SPECIAL.'],
    lead: 'Have an idea for a website? Let’s talk about your project.',
    write: 'Message on Telegram',
  },
  footer: {
    rights: 'Independent web designer & developer',
    top: 'Back to top',
    note: 'All portfolio projects are concepts and demos created to showcase capabilities.',
  },
}

function plural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}

export const dicts: Record<Lang, Dict> = { ua, en }
