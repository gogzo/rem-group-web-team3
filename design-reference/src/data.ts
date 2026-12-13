import type { Tx } from './lib/i18n'

export const CONTACT = {
  phone: '+389 70 886 624',
  phoneHref: 'tel:+38970886624',
  email: 'info@rem.mk',
  instagram: '@remrealestate.mk',
  instagramHref: 'https://www.instagram.com/remrealestate.mk/',
  /**
   * WhatsApp number in international format, digits only (e.g. '389XXXXXXXX').
   * Left empty until REM confirms its WhatsApp number; the footer icon then
   * links to the contact page instead.
   */
  whatsapp: '' as string,
  address: { en: 'Sv. Kiril i Metodij 3, Skopje', mk: 'Св. Кирил и Методиј 3, Скопје' } as Tx,
  area: {
    en: 'Skopje & surrounding municipalities · Diaspora-friendly · Remote onboarding',
    mk: 'Скопје и околните општини · За дијаспората · Онлајн вклучување',
  } as Tx,
}

export type ServiceSlug =
  | 'buy-sell'
  | 'short-term'
  | 'long-term'
  | 'unoccupied'
  | 'furnishing'
  | 'visualization'
  | 'cleaning'
  | 'rent-a-car'

export type Service = {
  slug: ServiceSlug
  icon: string
  group: 'transactions' | 'management' | 'care'
  name: Tx
  short: Tx
  intro: Tx
  image: string
  includes: Tx[]
  forWhom: Tx
  price?: Tx
  comingSoon?: boolean
  core?: boolean
}

export const SERVICES: Service[] = [
  {
    slug: 'short-term',
    icon: 'CalendarDays',
    group: 'management',
    core: true,
    image: '/images/bedroom.jpg',
    name: { en: 'Short-Term Rental Management', mk: 'Менаџирање краткорочен закуп' },
    short: {
      en: 'Listing, pricing, guest communication, check-ins and turnovers. Your apartment earns while we run it.',
      mk: 'Огласување, цени, комуникација со гости, пријавување и подготовка. Станот заработува, ние го водиме.',
    },
    intro: {
      en: 'We turn your apartment into a professionally operated short-stay property, from the first listing photo to the last guest review, while you keep full visibility.',
      mk: 'Вашиот стан го претвораме во професионално воден објект за краток престој, од првата фотографија до последната рецензија, а вие имате целосен увид.',
    },
    includes: [
      { en: 'Listing creation and optimisation on booking platforms', mk: 'Креирање и оптимизација на огласи на платформи' },
      { en: 'Dynamic pricing and occupancy planning', mk: 'Динамични цени и планирање на пополнетост' },
      { en: 'Guest communication, check-in and check-out', mk: 'Комуникација со гости, пријавување и одјавување' },
      { en: 'Cleaning, linen and preparation between stays', mk: 'Чистење, постелнина и подготовка меѓу престоите' },
      { en: 'Maintenance coordination and inspections', mk: 'Координација на одржување и инспекции' },
      { en: 'Transparent monthly reporting', mk: 'Транспарентни месечни извештаи' },
    ],
    forWhom: {
      en: 'Owners who want passive income from short stays without daily involvement.',
      mk: 'Сопственици кои сакаат пасивен приход од краток престој без секојдневна вклученост.',
    },
  },
  {
    slug: 'long-term',
    icon: 'KeyRound',
    group: 'management',
    core: true,
    image: '/images/living.jpg',
    name: { en: 'Long-Term Rental Management', mk: 'Менаџирање долгорочен закуп' },
    short: {
      en: 'Tenant search, contracts, rent collection and care. Complete management for a fixed monthly fee.',
      mk: 'Барање закупци, договори, наплата и грижа. Целосно менаџирање за фиксен месечен износ.',
    },
    intro: {
      en: 'A reliable tenant, a clear contract and a property that stays in excellent condition. We manage the whole relationship on your behalf.',
      mk: 'Сигурен закупец, јасен договор и имот во одлична состојба. Ние го водиме целиот однос во ваше име.',
    },
    includes: [
      { en: 'Tenant search, viewings and screening', mk: 'Барање закупци, разгледувања и проверка' },
      { en: 'Lease preparation and handover protocol', mk: 'Подготовка на договор и записник за предавање' },
      { en: 'Rent and utility monitoring', mk: 'Следење на кирија и комунални сметки' },
      { en: 'Repairs and maintenance coordination', mk: 'Координација на поправки и одржување' },
      { en: 'Periodic inspections with photo reports', mk: 'Периодични инспекции со фото-извештаи' },
      { en: 'One dedicated point of contact', mk: 'Една посветена контакт-личност' },
    ],
    forWhom: {
      en: 'Owners who prefer stable, predictable rental income.',
      mk: 'Сопственици кои претпочитаат стабилен, предвидлив приход.',
    },
    price: { en: '€50 / month', mk: '€50 / месечно' },
  },
  {
    slug: 'unoccupied',
    icon: 'ShieldCheck',
    group: 'management',
    core: true,
    image: '/images/facade.jpg',
    name: { en: 'Unoccupied Property Management', mk: 'Менаџирање ненаселен имот' },
    short: {
      en: 'Regular visits, airing, bills and repairs. Care for your apartment while you are away.',
      mk: 'Редовни посети, проветрување, сметки и поправки. Грижа за станот додека сте далеку.',
    },
    intro: {
      en: 'An empty apartment still needs attention. We visit, check, ventilate and report, so you always know your property is safe.',
      mk: 'Празниот стан сепак бара внимание. Посетуваме, проверуваме, проветруваме и известуваме, за да знаете дека имотот е безбеден.',
    },
    includes: [
      { en: 'Scheduled visits and condition checks', mk: 'Закажани посети и проверка на состојба' },
      { en: 'Ventilation, water and heating checks', mk: 'Проветрување, проверка на вода и греење' },
      { en: 'Utility bill payments on your behalf', mk: 'Плаќање комунални сметки во ваше име' },
      { en: 'Mail collection and key holding', mk: 'Подигнување пошта и чување клучеви' },
      { en: 'Repairs coordinated with trusted contractors', mk: 'Поправки со доверливи изведувачи' },
      { en: 'Photo reports after every visit', mk: 'Фото-извештај по секоја посета' },
    ],
    forWhom: {
      en: 'Diaspora owners and anyone whose property sits empty for long periods.',
      mk: 'Сопственици од дијаспората и сите чиј имот подолго стои празен.',
    },
  },
  {
    slug: 'buy-sell',
    icon: 'Building2',
    group: 'transactions',
    image: '/images/hero.jpg',
    name: { en: 'Buying & Selling', mk: 'Купување и продавање' },
    short: {
      en: 'Apartments, houses and plots. Valuation, presentation, negotiation and paperwork.',
      mk: 'Станови, куќи и плацеви. Проценка, презентација, преговори и документација.',
    },
    intro: {
      en: 'Whether you are buying your next home or selling a plot, we guide the transaction from first viewing to final signature.',
      mk: 'Без разлика дали купувате нов дом или продавате плац, ве водиме од првото разгледување до потписот.',
    },
    includes: [
      { en: 'Market positioning and price guidance', mk: 'Позиционирање на пазарот и насоки за цена' },
      { en: 'Professional photography and listing', mk: 'Професионални фотографии и оглас' },
      { en: 'Curated property search for buyers', mk: 'Селектирано пребарување за купувачи' },
      { en: 'Viewings and negotiation', mk: 'Разгледувања и преговори' },
      { en: 'Document review and notary coordination', mk: 'Преглед на документи и координација со нотар' },
    ],
    forWhom: {
      en: 'Buyers, sellers and investors in Skopje and across North Macedonia.',
      mk: 'Купувачи, продавачи и инвеститори во Скопје и низ Македонија.',
    },
  },
  {
    slug: 'furnishing',
    icon: 'Sofa',
    group: 'care',
    image: '/images/kitchen.jpg',
    name: { en: 'Furnishing & Renovations', mk: 'Опремување и реновирање' },
    short: {
      en: 'From empty shell to guest-ready. We coordinate design, suppliers and works.',
      mk: 'Од празен простор до подготвен за гости. Координираме дизајн, добавувачи и работи.',
    },
    intro: {
      en: 'We plan, source and supervise every detail of furnishing or renovating your property, designed to be lived in and to perform on the rental market.',
      mk: 'Го планираме, набавуваме и надгледуваме секој детал од опремувањето или реновирањето, за живеење и за успех на пазарот.',
    },
    includes: [
      { en: 'Concept, layout and material selection', mk: 'Концепт, распоред и избор на материјали' },
      { en: 'Furniture and equipment sourcing', mk: 'Набавка на мебел и опрема' },
      { en: 'Contractor coordination and supervision', mk: 'Координација и надзор на изведувачи' },
      { en: 'Budget and timeline control', mk: 'Контрола на буџет и рокови' },
      { en: 'Final styling and handover', mk: 'Финален стајлинг и предавање' },
    ],
    forWhom: {
      en: 'Owners preparing a property for living, renting or selling.',
      mk: 'Сопственици кои подготвуваат имот за живеење, издавање или продажба.',
    },
  },
  {
    slug: 'visualization',
    icon: 'Box',
    group: 'care',
    image: '/images/dark.jpg',
    name: { en: '3D Rendering & Visualization', mk: '3D рендерирање и визуелизација' },
    short: {
      en: 'See the finished space before any work begins.',
      mk: 'Видете го завршениот простор пред да почнат работите.',
    },
    intro: {
      en: 'Photorealistic visualizations help you decide with confidence, align contractors and present unfinished properties to buyers.',
      mk: 'Фотореалистичните визуелизации ви помагаат да одлучите сигурно, да ги усогласите изведувачите и да презентирате недовршени имоти.',
    },
    includes: [
      { en: 'Floor plan interpretation', mk: 'Толкување на основи' },
      { en: 'Interior and exterior renders', mk: 'Ентериерни и екстериерни рендери' },
      { en: 'Material and furniture variations', mk: 'Варијации на материјали и мебел' },
      { en: 'Marketing-ready imagery', mk: 'Слики подготвени за маркетинг' },
    ],
    forWhom: {
      en: 'Owners planning renovations and sellers of off-plan or unfurnished units.',
      mk: 'Сопственици кои планираат реновирање и продавачи на недовршени станови.',
    },
  },
  {
    slug: 'cleaning',
    icon: 'Sparkles',
    group: 'care',
    image: '/images/bath.jpg',
    name: { en: 'Professional Cleaning', mk: 'Професионално чистење' },
    short: {
      en: 'Scheduled and supervised by REM. Regular, deep and move-out cleaning.',
      mk: 'Закажано и надгледувано од REM. Редовно, длабинско и чистење при иселување.',
    },
    intro: {
      en: 'Consistent, hotel-standard cleaning for homes and rentals, scheduled and quality-checked by our team.',
      mk: 'Конзистентно чистење по хотелски стандард за домови и станови за издавање, закажано и проверено од нашиот тим.',
    },
    includes: [
      { en: 'Regular and one-off cleaning', mk: 'Редовно и еднократно чистење' },
      { en: 'Deep and post-renovation cleaning', mk: 'Длабинско и чистење по реновирање' },
      { en: 'Turnover cleaning for short stays', mk: 'Чистење меѓу гости за краток престој' },
      { en: 'Linen and consumables restocking', mk: 'Постелнина и потрошен материјал' },
    ],
    forWhom: {
      en: 'Homeowners, hosts and tenants who expect a consistent standard.',
      mk: 'Сопственици, домаќини и закупци кои очекуваат постојан стандард.',
    },
  },
  {
    slug: 'rent-a-car',
    icon: 'CarFront',
    group: 'care',
    comingSoon: true,
    image: '/images/terrace.jpg',
    name: { en: 'Rent a Car', mk: 'Изнајмување возила' },
    short: {
      en: 'Additional convenience for guests and visiting owners.',
      mk: 'Дополнителна удобност за гости и сопственици во посета.',
    },
    intro: {
      en: 'Soon you will be able to add a car to your stay or visit, arranged through the same REM contact.',
      mk: 'Наскоро ќе можете да додадете возило на вашиот престој, преку истиот REM контакт.',
    },
    includes: [
      { en: 'Vehicle ready on arrival', mk: 'Возило подготвено при пристигнување' },
      { en: 'Booked together with your stay', mk: 'Резервација заедно со престојот' },
    ],
    forWhom: {
      en: 'Guests and diaspora owners visiting Skopje.',
      mk: 'Гости и сопственици од дијаспората во посета на Скопје.',
    },
  },
]

export const serviceBySlug = (s: string) => SERVICES.find((x) => x.slug === s)

export type Deal = 'sale' | 'rent' | 'short'

export type Property = {
  id: string
  name: Tx
  location: Tx
  area: string
  type: 'apartment' | 'house' | 'penthouse' | 'studio'
  deal: Deal
  beds: number
  baths: number
  size: number
  price: number | null
  sample: boolean
  managed?: boolean
  images: string[]
  description: Tx
  amenities: Tx[]
  floor?: string
  year?: string
}

const A = {
  wifi: { en: 'High-speed Wi-Fi', mk: 'Брз Wi-Fi' },
  ac: { en: 'Air conditioning', mk: 'Климатизација' },
  heat: { en: 'Central heating', mk: 'Централно греење' },
  park: { en: 'Private parking', mk: 'Приватен паркинг' },
  view: { en: 'Panoramic views', mk: 'Панорамски поглед' },
  terrace: { en: 'Terrace', mk: 'Тераса' },
  pool: { en: 'Swimming pool', mk: 'Базен' },
  garden: { en: 'Garden', mk: 'Градина' },
  kitchen: { en: 'Fully equipped kitchen', mk: 'Целосно опремена кујна' },
  washer: { en: 'Washing machine', mk: 'Машина за перење' },
  elevator: { en: 'Elevator', mk: 'Лифт' },
  work: { en: 'Dedicated workspace', mk: 'Работен простор' },
  self: { en: 'Self check-in', mk: 'Самостојно пријавување' },
  furnished: { en: 'Fully furnished', mk: 'Целосно опремен' },
} satisfies Record<string, Tx>

export const PROPERTIES: Property[] = [
  {
    id: 'villa-all-seasons',
    name: { en: 'Villa All Seasons Residence', mk: 'Вила All Seasons Residence' },
    location: { en: 'Skopje Suburbs · Exact address on request', mk: 'Околина на Скопје · Точна адреса на барање' },
    area: 'skopje-suburbs',
    type: 'house',
    deal: 'short',
    beds: 3,
    baths: 3,
    size: 600,
    price: null,
    sample: false,
    managed: true,
    images: ['/images/hero.jpg', '/images/living.jpg', '/images/bedroom.jpg', '/images/bath.jpg', '/images/kitchen.jpg'],
    description: {
      en: 'A secluded residence on the edge of Skopje designed for every season: open living spaces, generous outdoor areas and calm, private surroundings. Managed end to end by REM for short stays.',
      mk: 'Издвоена резиденција на работ на Скопје, создадена за секоја сезона: отворени простори, широки надворешни површини и мирна, приватна околина. Целосно менаџирана од REM за краток престој.',
    },
    amenities: [A.pool, A.garden, A.park, A.view, A.kitchen, A.wifi, A.ac, A.washer],
  },
  {
    id: 'digital-nomad-penthouse',
    name: { en: 'Digital Nomad Flagship Full Penthouse', mk: 'Digital Nomad Flagship пентхаус' },
    location: { en: 'Skopje · Exact address on request', mk: 'Скопје · Точна адреса на барање' },
    area: 'centar',
    type: 'penthouse',
    deal: 'short',
    beds: 5,
    baths: 4,
    size: 250,
    price: null,
    sample: false,
    managed: true,
    images: ['/images/terrace.jpg', '/images/dark.jpg', '/images/living.jpg', '/images/bedroom.jpg'],
    description: {
      en: 'A full-floor penthouse built for long stays and remote work: dedicated workspaces, a terrace with city views toward Vodno and room for teams or families.',
      mk: 'Пентхаус на цел кат за подолг престој и работа од далечина: работни простори, тераса со поглед кон Водно и простор за тимови или семејства.',
    },
    amenities: [A.terrace, A.view, A.work, A.wifi, A.kitchen, A.elevator, A.ac, A.self],
  },
  {
    id: 'imperial-suite',
    name: { en: 'Renovated Imperial Suite 3BR · City Center', mk: 'Реновиран Imperial Suite 3С · Центар' },
    location: { en: 'Skopje Centar · Exact address on request', mk: 'Скопје Центар · Точна адреса на барање' },
    area: 'centar',
    type: 'apartment',
    deal: 'short',
    beds: 3,
    baths: 2,
    size: 110,
    price: null,
    sample: false,
    managed: true,
    images: ['/images/bedroom.jpg', '/images/kitchen.jpg', '/images/bath.jpg', '/images/living.jpg'],
    description: {
      en: 'A fully renovated three-bedroom suite in the heart of the city, with views, refined finishes and everything within walking distance.',
      mk: 'Целосно реновиран трисобен стан во срцето на градот, со поглед, префинети завршни обработки и сè на пешачка оддалеченост.',
    },
    amenities: [A.view, A.furnished, A.kitchen, A.wifi, A.ac, A.heat, A.washer, A.self],
  },
  {
    id: 'sample-karpos-garden',
    name: { en: 'Karpoš Garden Apartment', mk: 'Стан со градина во Карпош' },
    location: { en: 'Karpoš, Skopje', mk: 'Карпош, Скопје' },
    area: 'karpos',
    type: 'apartment',
    deal: 'sale',
    beds: 2,
    baths: 1,
    size: 78,
    price: 185000,
    sample: true,
    images: ['/images/living.jpg', '/images/kitchen.jpg', '/images/bath.jpg'],
    description: {
      en: 'Sample listing. A bright ground-floor apartment with a private garden in a quiet residential street of Karpoš.',
      mk: 'Пример оглас. Светол стан во приземје со приватна градина во мирна улица во Карпош.',
    },
    amenities: [A.garden, A.heat, A.park, A.kitchen],
    floor: '0 / 4',
    year: '2019',
  },
  {
    id: 'sample-vodno-house',
    name: { en: 'Vodno Hillside House', mk: 'Куќа под Водно' },
    location: { en: 'Vodno, Skopje', mk: 'Водно, Скопје' },
    area: 'centar',
    type: 'house',
    deal: 'sale',
    beds: 4,
    baths: 3,
    size: 240,
    price: 420000,
    sample: true,
    images: ['/images/facade.jpg', '/images/dark.jpg', '/images/terrace.jpg'],
    description: {
      en: 'Sample listing. A contemporary family house on the slopes of Vodno with terraces on every level.',
      mk: 'Пример оглас. Современа семејна куќа на падините на Водно со тераси на секое ниво.',
    },
    amenities: [A.terrace, A.view, A.park, A.garden, A.heat],
    year: '2021',
  },
  {
    id: 'sample-aerodrom-family',
    name: { en: 'Aerodrom Family Apartment', mk: 'Семеен стан во Аеродром' },
    location: { en: 'Aerodrom, Skopje', mk: 'Аеродром, Скопје' },
    area: 'aerodrom',
    type: 'apartment',
    deal: 'rent',
    beds: 3,
    baths: 2,
    size: 95,
    price: 650,
    sample: true,
    images: ['/images/kitchen.jpg', '/images/living.jpg', '/images/bedroom.jpg'],
    description: {
      en: 'Sample listing. A furnished three-bedroom apartment near schools and parks, available for long-term rent.',
      mk: 'Пример оглас. Опремен трисобен стан близу училишта и паркови, за долгорочен закуп.',
    },
    amenities: [A.furnished, A.elevator, A.heat, A.park, A.washer],
    floor: '5 / 9',
  },
  {
    id: 'sample-centar-studio',
    name: { en: 'Centar Design Studio', mk: 'Дизајнерско студио во Центар' },
    location: { en: 'Centar, Skopje', mk: 'Центар, Скопје' },
    area: 'centar',
    type: 'studio',
    deal: 'rent',
    beds: 1,
    baths: 1,
    size: 45,
    price: 420,
    sample: true,
    images: ['/images/bath.jpg', '/images/bedroom.jpg'],
    description: {
      en: 'Sample listing. A compact, fully furnished studio steps from the Vardar riverside.',
      mk: 'Пример оглас. Компактно, целосно опремено студио до кејот на Вардар.',
    },
    amenities: [A.furnished, A.wifi, A.ac, A.elevator],
    floor: '3 / 6',
  },
  {
    id: 'sample-ohrid-lake',
    name: { en: 'Ohrid Lakeview Apartment', mk: 'Стан со поглед на Охридско Езеро' },
    location: { en: 'Ohrid', mk: 'Охрид' },
    area: 'ohrid',
    type: 'apartment',
    deal: 'short',
    beds: 2,
    baths: 1,
    size: 70,
    price: 95,
    sample: true,
    images: ['/images/terrace.jpg', '/images/bedroom.jpg', '/images/living.jpg'],
    description: {
      en: 'Sample listing. A light-filled apartment with a balcony overlooking Lake Ohrid, ideal for summer stays.',
      mk: 'Пример оглас. Светол стан со балкон кон Охридското Езеро, идеален за летен престој.',
    },
    amenities: [A.view, A.terrace, A.wifi, A.ac, A.kitchen],
  },
]

export const AREAS: { value: string; label: Tx }[] = [
  { value: 'centar', label: { en: 'Centar', mk: 'Центар' } },
  { value: 'karpos', label: { en: 'Karpoš', mk: 'Карпош' } },
  { value: 'aerodrom', label: { en: 'Aerodrom', mk: 'Аеродром' } },
  { value: 'skopje-suburbs', label: { en: 'Skopje Suburbs', mk: 'Околина на Скопје' } },
  { value: 'ohrid', label: { en: 'Ohrid', mk: 'Охрид' } },
]

export const TYPES: { value: Property['type']; label: Tx }[] = [
  { value: 'apartment', label: { en: 'Apartment', mk: 'Стан' } },
  { value: 'house', label: { en: 'House / Villa', mk: 'Куќа / Вила' } },
  { value: 'penthouse', label: { en: 'Penthouse', mk: 'Пентхаус' } },
  { value: 'studio', label: { en: 'Studio', mk: 'Студио' } },
]

export const DEALS: { value: Deal | 'all'; label: Tx }[] = [
  { value: 'all', label: { en: 'All Properties', mk: 'Сите имоти' } },
  { value: 'sale', label: { en: 'For Sale', mk: 'За продажба' } },
  { value: 'rent', label: { en: 'For Rent', mk: 'За издавање' } },
  { value: 'short', label: { en: 'Short-Term Stays', mk: 'Краток престој' } },
]

export function priceLabel(p: Property, lang: 'en' | 'mk') {
  if (p.price == null) return lang === 'mk' ? 'Цена на барање' : 'Price on request'
  const n = '€' + p.price.toLocaleString('de-DE')
  if (p.deal === 'rent') return n + (lang === 'mk' ? ' / месечно' : ' / month')
  if (p.deal === 'short') return n + (lang === 'mk' ? ' / ноќ' : ' / night')
  return n
}

export const FAQS: { q: Tx; a: Tx }[] = [
  {
    q: { en: 'What services does REM provide?', mk: 'Кои услуги ги нуди REM?' },
    a: {
      en: 'REM covers the full property lifecycle: buying and selling, short-term and long-term rental management, care for unoccupied properties, furnishing and renovations, 3D visualization and professional cleaning. Car rental is coming soon.',
      mk: 'REM го покрива целиот животен циклус на имотот: купување и продавање, менаџирање краткорочен и долгорочен закуп, грижа за ненаселени имоти, опремување и реновирање, 3D визуелизација и професионално чистење. Наскоро и изнајмување возила.',
    },
  },
  {
    q: { en: 'How does property management work?', mk: 'Како функционира менаџирањето со имот?' },
    a: {
      en: 'We start with a conversation and a property visit, then agree on a plan that fits your goals. From there a dedicated REM contact handles tenants or guests, cleaning, maintenance and payments, and keeps you informed with regular reports.',
      mk: 'Почнуваме со разговор и посета на имотот, а потоа договараме план според вашите цели. Посветена контакт-личност од REM се грижи за закупци или гости, чистење, одржување и плаќања, и ве известува редовно.',
    },
  },
  {
    q: { en: 'Can REM manage my property while I live abroad?', mk: 'Може ли REM да управува со мојот имот додека живеам во странство?' },
    a: {
      en: 'Yes. Many of our owners live outside North Macedonia. Onboarding can be done remotely, and you receive updates, photos and reports without needing to travel.',
      mk: 'Да. Многу наши сопственици живеат надвор од Македонија. Вклучувањето може да се направи онлајн, а вие добивате новости, фотографии и извештаи без да патувате.',
    },
  },
  {
    q: { en: 'Can REM help furnish and renovate my apartment?', mk: 'Може ли REM да помогне во опремување и реновирање?' },
    a: {
      en: 'Yes. We coordinate design, sourcing, contractors and timelines, and can show you the result in 3D before any work starts.',
      mk: 'Да. Координираме дизајн, набавка, изведувачи и рокови, а резултатот можеме да ви го покажеме во 3D пред да почнат работите.',
    },
  },
  {
    q: { en: 'How are management prices determined?', mk: 'Како се определуваат цените за менаџирање?' },
    a: {
      en: 'Long-term rental management is a fixed €50 per month. Other services are quoted based on the property size, location, condition and the scope of work you need. You receive a clear proposal before anything begins.',
      mk: 'Менаџирањето долгорочен закуп е фиксни €50 месечно. Другите услуги се пресметуваат според големината, локацијата, состојбата и обемот на работа. Добивате јасна понуда пред да почнеме.',
    },
  },
  {
    q: { en: 'How can I submit my property?', mk: 'Како да го пријавам мојот имот?' },
    a: {
      en: 'Use the inquiry form and select the service you are interested in, or contact us by phone, email or Instagram. We will follow up to arrange a call or a visit.',
      mk: 'Пополнете го формуларот и изберете ја услугата, или контактирајте нè по телефон, е-пошта или Instagram. Ќе ве контактираме за разговор или посета.',
    },
  },
]

/**
 * Homepage client reviews. These are editable placeholders: replace text, name and
 * category with verified client reviews and set placeholder to false.
 * Add a rating (1–5) only when it comes from real review data.
 */
export type Review = { text: Tx; name: Tx; category: Tx; rating?: number; placeholder: boolean }

export const REVIEWS: Review[] = [
  {
    placeholder: true,
    text: {
      en: 'Placeholder review. Replace with a verified quote from a property owner about their experience with REM property management.',
      mk: 'Пример рецензија. Заменете со потврден цитат од сопственик за неговото искуство со менаџирањето на REM.',
    },
    name: { en: 'Client name', mk: 'Име на клиент' },
    category: { en: 'Property owner · Management', mk: 'Сопственик · Менаџирање' },
  },
  {
    placeholder: true,
    text: {
      en: 'Placeholder review. Replace with a verified quote from a buyer or tenant about finding their property with REM.',
      mk: 'Пример рецензија. Заменете со потврден цитат од купувач или закупец за наоѓањето имот со REM.',
    },
    name: { en: 'Client name', mk: 'Име на клиент' },
    category: { en: 'Buyer / Tenant', mk: 'Купувач / Закупец' },
  },
  {
    placeholder: true,
    text: {
      en: 'Placeholder review. Replace with a verified quote from a diaspora owner or short-stay guest about working with REM.',
      mk: 'Пример рецензија. Заменете со потврден цитат од сопственик од дијаспората или гостин за соработката со REM.',
    },
    name: { en: 'Client name', mk: 'Име на клиент' },
    category: { en: 'Diaspora owner / Guest', mk: 'Сопственик од дијаспора / Гостин' },
  },
]
