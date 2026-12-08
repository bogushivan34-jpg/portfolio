/*
 * All the copy on the page, in Russian and English.
 *
 * Every fact comes from the project folders or from Ivan directly. Sources, so the next edit stays honest:
 * - Trouvère: 113 active paying subscribers, the funnel, channels, retention, bot reach and costs for the 6 months to
 *   22 November 2026 given by Ivan on 22 November 2026; his raw figures are kept on disk, not in this public repo
 *   (trouvere-metrics-2026-11-22.md, gitignored). 40+ Instagram followers given by Ivan (November 2026);
 *   reel figures from Instagram insights (trouvere-social/.../content-plan/src/content/posts.ts); ~50 000 views given
 *   by Ivan on 26 November 2026. On 1 December 2026 Ivan restated that figure as the account's first week from zero,
 *   so the proof line says that instead of the follower count.
 *   channels from TROUVERE.APP/PR, Desktop/Bots and trouvere-social (brand kit, reels, Discord).
 *   The bots (Картограф and 24 timetable bots for different universities; 4 800 a month is all of them together, per
 *   Ivan on 26 November 2026) and their dashboard (Desktop/Bots/inspector) are told inside Trouvère, without names.
 *   On 26 November 2026 Ivan asked for one channel to go from the page in any form, and he said the weekly Discord
 *   ear test wasn't true. Both are gone. Later that day he asked for the table to add up again, so the channel's
 *   figures came back as an unnamed «Другие каналы» row; it isn't named or described anywhere on the page.
 *   On 27 November 2026 Ivan corrected the six-month acquisition cost from $1 390 to ~3 000 ₽ for hosting and domains,
 *   and monthly revenue per subscriber from ~$12 to 299 ₽.
 * - ArtЛогос: MusicSchoolMeta/specs.md; the outcome is reported by the school's owners. The funnel and the local
 *   search figure are from the site's analytics as Ivan gave them on 23 November 2026 (the counter has since been
 *   removed from the site); he gave ranges, the site shows the middle of each. Raw figures on disk, not in this repo
 *   (artlogos-metrics-2026-11-23.md, gitignored). No figure for paid lessons, so the funnel stops at the booking click.
 * - Южное небо Тавриды: tour/southern-sky-project, tour/flyers; live at неботавриды.рф (screenshot taken 10 November 2026).
 *   The booklet (tour/booklet-astrokanikuly): Ivan's photos of the printed copy, 26 November 2026, straightened and
 *   cropped; a corner the photo cut off is plain background in the design, filled in.
 * - ArtЛогос site: live at artlogos.fun.
 * - ПроДостояние.Крым: makam/deploy-reg-ru (page and archive counts), makam/presentation. Search figures (Yandex
 *   Webmaster, Google Search Console), indexation and the visitor funnel (Metrica) for the first six months given by
 *   Ivan on 26 November 2026; the case shows month 6. The analytics were last updated on 20 November 2026 (per Ivan,
 *   26 November 2026), and the case says so. Raw figures on disk, not in this repo
 *   (prodostoyanie-metrics-2026-11-26.md, gitignored). The site is down for maintenance (November 2026), so the case
 *   has no link. The 3D hall screenshots were taken from its last local build (makam/site/out) on 26 November 2026.
 * - Education, languages: MGIK documents.
 * - Legal name, tax status, INN and phone: given by Ivan for the YooKassa application (YOOKASSA_REQUIREMENTS.md).
 * - YooKassa: the shop is approved, per Ivan on 15 November 2026; he sends clients its payment links.
 *   Card and SBP are what the legal pages already named; correct `preview.pricing.official.pay` if the shop gives more.
 * - Prices: given by Ivan on 11 November 2026 as provisional ("not a final version"), see `prices` below.
 * - Reviews: clients' Telegram messages, screenshots given by Ivan on 26 November 2026 (telegram-reviews/, kept on disk,
 *   not in this repo). The site shows them as they are, smaller (public/images/reviews); the alt text is their words.
 *
 * Every number here is real. What wasn't measured is left out rather than explained away.
 */

import { aiModels, aiRequestsPerDay } from "./ai-models";

export type Lang = "ru" | "en";
export type L = { ru: string; en: string };

export interface Shot {
  src: string;
  width: number;
  height: number;
  alt: L;
  caption?: L;
}

export interface CaseSummaryPart {
  text: string;
  strong?: boolean;
}

export interface CaseTableData {
  caption: L;
  columns: [L, L, L, L];
  rows: { label: L; values: [L | string, string, string]; isTotal?: boolean }[];
}

export interface CaseFunnelData {
  steps: { label: L; share: string; transition: string }[];
  note?: L;
}

export interface CaseProofLink {
  label: L;
  href: string;
}

export interface CaseRecord {
  id: string;
  indexCategory: L;
  title: L;
  meta: L;
  role: L;
  link?: { label: string; url: string };
  brief: {
    task: L;
    done: L;
    result: L;
  };
  ledger: {
    ariaLabel: L;
    headLeft: L;
    headRight: L;
    lines: { ru: CaseSummaryPart[]; en: CaseSummaryPart[] }[];
    details?: {
      summary: L;
      table?: CaseTableData;
      funnel?: CaseFunnelData;
      proofsLabel?: L;
      proofs?: CaseProofLink[];
    };
  };
  artifactsLayout: "cols-1" | "cols-2" | "cols-3" | "cols-4" | "asym-3";
  artifacts: {
    src: string;
    width: number;
    height: number;
    alt: L;
    caption: L;
    priority?: boolean;
  }[];
}

export const profile = {
  name: { ru: "Иван Богуш", en: "Ivan Bogush" } as L,
  location: { ru: "Москва / удалённо", en: "Moscow / remote" } as L,
  telegram: "@ivan_bogush",
  telegramUrl: "https://t.me/ivan_bogush",
  email: "pr@ivanbogush.ru",
  phone: "+7 999 809-02-08",
  phoneHref: "tel:+79998090208",
  portrait: "/images/ivan_bogush.jpg",
  /* Who the customer pays: shown in the footer and in the legal pages. YooKassa's review looks for these. */
  legalName: { ru: "Богуш Иван Владиславович", en: "Bogush Ivan Vladislavovich" } as L,
  taxStatus: {
    ru: "самозанятый, плательщик налога на профессиональный доход",
    en: "self-employed, professional income tax payer",
  } as L,
  inn: "673207647506",
  /* ФНС's public check of a self-employed person's status: anyone enters the INN and a date. It can't be pre-filled. */
  statusCheckUrl: "https://npd.nalog.ru/check-status/",
};

export const nav: { id: string; label: L }[] = [
  { id: "work", label: { ru: "Кейсы", en: "Cases" } },
  { id: "reviews", label: { ru: "Отзывы", en: "Reviews" } },
  { id: "about", label: { ru: "Обо мне", en: "About" } },
];

export const hero = {
  brandLine: {
    ru: "Иван Богуш · сайты, контент, привлечение",
    en: "Ivan Bogush · websites, content, acquisition",
  } as L,
  title: {
    ru: "Помогаю небольшим проектам находить клиентов - и считаю, что сработало",
    en: "I help small projects find customers - and measure what worked",
  } as L,
  lead: {
    ru: "Делаю сайт, контент и каналы привлечения как одну систему: человек узнаёт о вас, понимает, чем вы полезны, и записывается или платит. Сначала проверяю всё на собственном продукте: у Trouvère больше 100 платящих подписчиков без платной рекламы.",
    en: "I build the website, content and acquisition channels as one system: people discover you, see how you help, and book or pay. I test everything on my own product first: Trouvère has over 100 paying subscribers with no paid ads.",
  } as L,
  directLabel: {
    ru: "Написать в Telegram",
    en: "Message on Telegram",
  } as L,
  directMeta: {
    ru: "Напрямую",
    en: "Direct",
  } as L,
};

export const briefLabels = {
  task: { ru: "Задача", en: "Task" } as L,
  done: { ru: "Сделано", en: "Done" } as L,
  result: { ru: "Итог", en: "Outcome" } as L,
};

export const caseItems: CaseRecord[] = [
  {
    id: "trouvere",
    indexCategory: { ru: "Продукт · 2026", en: "Product · 2026" },
    title: { ru: "Trouvère", en: "Trouvère" },
    meta: {
      ru: "Собственный продукт · музыкальное образование · 2026",
      en: "Own product · music education · 2026",
    },
    role: {
      ru: "Бренд, контент, привлечение",
      en: "Brand, content, acquisition",
    },
    link: { label: "trouvere.app", url: "https://trouvere.app" },
    brief: {
      task: {
        ru: "Найти первых платящих пользователей для веб-приложения, которое учит взрослых новичков слышать музыку, без рекламного бюджета - только контентом и собственными каналами.",
        en: "Find the first paying users for a web app that teaches adult beginners to hear music, with no ad budget - using only content and owned channels.",
      },
      done: {
        ru: "Собрал бренд с нуля (имя, маскот Wren, шаблоны роликов), открыл первый урок без регистрации и скачивания, запустил Reels с тестами на слух, полезные Telegram-боты (расписание пар и поиск карт) и сообщество в Discord для удержания привычки.",
        en: "Built the brand from scratch (name, Wren mascot, video templates), opened the first lesson with no sign-up or download, launched Reels with ear tests, useful Telegram bots (class timetables and map lookup), and a Discord community for habit retention.",
      },
      result: {
        ru: "113\u00a0платящих подписчиков сейчас и 156\u00a0оплат за полгода при нулевых расходах на рекламу - привлечение стоило ~3\u00a0000\u00a0₽ на хостинг и домены при подписке 299\u00a0₽/мес.",
        en: "113 paying subscribers now and 156 payments in six months with zero ad spend - acquisition cost ~3,000 ₽ for hosting and domains at 299 ₽/month.",
      },
    },
    ledger: {
      ariaLabel: { ru: "Показатели Trouvère", en: "Trouvère metrics" },
      headLeft: { ru: "Метрики · 6\u00a0мес · UTM last-click", en: "Metrics · 6 mo · UTM last-click" },
      headRight: { ru: "Реклама: 0\u00a0₽", en: "Ads: 0 ₽" },
      lines: [
        {
          ru: [
            { text: "156\u00a0оплат", strong: true },
            { text: " (113\u00a0активных) · конверсия из регистрации в оплату " },
            { text: "8,2%", strong: true },
            { text: " · удержание " },
            { text: "77%", strong: true },
            { text: " (2-й\u00a0мес) и " },
            { text: "65%", strong: true },
            { text: " (3-й\u00a0мес)" },
          ],
          en: [
            { text: "156 payments", strong: true },
            { text: " (113 active) · registration-to-paid conversion " },
            { text: "8.2%", strong: true },
            { text: " · retention " },
            { text: "77%", strong: true },
            { text: " (month 2) and " },
            { text: "65%", strong: true },
            { text: " (month 3)" },
          ],
        },
        {
          ru: [
            { text: "11\u00a0900\u00a0визитов", strong: true },
            { text: " · боты 4\u00a0800\u00a0чел/мес · лучший Reels 10\u00a0000\u00a0просмотров (~50\u00a0000 за первую неделю с нуля) · 1/3 посетителей пробует урок без входа, почти 1/2 регистрируется" },
          ],
          en: [
            { text: "11,900 visits", strong: true },
            { text: " · bots 4,800 users/mo · best reel 10,000 views (~50,000 in week 1 from zero) · 1/3 try the lesson without sign-up, nearly 1/2 register" },
          ],
        },
        {
          ru: [
            { text: "~40\u00a0подписчиков в Instagram* при 113\u00a0платящих - каждый канал ведёт прямо в продукт · расходы ~3\u00a0000\u00a0₽ / 6\u00a0мес" },
          ],
          en: [
            { text: "~40 Instagram* followers with 113 paying subscribers - every channel leads straight into the product · costs ~3,000 ₽ / 6 mo" },
          ],
        },
      ],
      details: {
        summary: { ru: "Таблица каналов и Яндекс.Метрика", en: "Channel table and Yandex Metrica" },
        table: {
          caption: { ru: "Распределение визитов и оплат Trouvère по каналам", en: "Trouvère visits and payments by channel" },
          columns: [
            { ru: "Канал", en: "Channel" },
            { ru: "Визиты", en: "Visits" },
            { ru: "Оплаты", en: "Paid" },
            { ru: "Выручка", en: "Revenue" },
          ],
          rows: [
            {
              label: { ru: "Telegram-боты", en: "Telegram bots" },
              values: [{ ru: "3\u00a0680", en: "3,680" }, "55", "35%"],
            },
            {
              label: { ru: "Короткие ролики", en: "Short videos" },
              values: [{ ru: "4\u00a0920", en: "4,920" }, "27", "16%"],
            },
            {
              label: { ru: "Прямые и рекомендации", en: "Direct and referrals" },
              values: [{ ru: "850", en: "850" }, "16", "10%"],
            },
            {
              label: { ru: "Другие каналы", en: "Other channels" },
              values: [{ ru: "2\u00a0450", en: "2,450" }, "58", "39%"],
            },
            {
              label: { ru: "Всего", en: "Total" },
              values: [{ ru: "11\u00a0900", en: "11,900" }, "156", "100%"],
              isTotal: true,
            },
          ],
        },
        proofsLabel: { ru: "Метрика:", en: "Metrica:" },
        proofs: [
          {
            label: { ru: "источники (42,9к просм.)", en: "sources (42.9k views)" },
            href: "/images/trouvere_metrica_sources.jpg",
          },
          {
            label: { ru: "новые/вернувшиеся", en: "new/returning" },
            href: "/images/trouvere_metrica_visitors.jpg",
          },
          {
            label: { ru: "просмотры URL", en: "URL views" },
            href: "/images/trouvere_metrica_urls.jpg",
          },
          {
            label: { ru: "страницы входа", en: "entry pages" },
            href: "/images/trouvere_metrica_entry.jpg",
          },
        ],
      },
    },
    artifactsLayout: "cols-3",
    artifacts: [
      {
        src: "/images/trouvere_mobile_songs.jpg",
        width: 780,
        height: 1688,
        alt: { ru: "Trouvère: экран песен", en: "Trouvère: songs screen" },
        caption: { ru: "Экран песен", en: "Songs screen" },
        priority: true,
      },
      {
        src: "/images/trouvere_mobile_village.jpg",
        width: 780,
        height: 1688,
        alt: { ru: "Trouvère: карта острова", en: "Trouvère: island map" },
        caption: { ru: "Карта прогресса", en: "Progress map" },
      },
      {
        src: "/images/trouvere_mobile_lesson.jpg",
        width: 780,
        height: 1688,
        alt: { ru: "Trouvère: урок", en: "Trouvère: lesson" },
        caption: { ru: "Первый урок без регистрации", en: "First lesson without sign-up" },
      },
      {
        src: "/images/trouvere_discord.jpg",
        width: 1600,
        height: 900,
        alt: { ru: "Баннер Discord-сервера Trouvère", en: "Trouvère Discord server banner" },
        caption: { ru: "Discord-сервер", en: "Discord server" },
      },
      {
        src: "/images/trouvere_reels.jpg",
        width: 1800,
        height: 1274,
        alt: { ru: "Обложки Reels Trouvère", en: "Trouvère Reels covers" },
        caption: { ru: "Шаблоны Reels", en: "Reels templates" },
      },
      {
        src: "/images/trouvere_carousel.jpg",
        width: 1800,
        height: 1274,
        alt: { ru: "Карусель-знакомство Trouvère", en: "Trouvère intro carousel" },
        caption: { ru: "Карусель-знакомство", en: "Intro carousel" },
      },
    ],
  },
  {
    id: "artlogos",
    indexCategory: { ru: "Школа · 2024", en: "School · 2024" },
    title: { ru: "ArtЛогос", en: "ArtLogos" },
    meta: { ru: "Частная музыкальная школа · Симеиз · 2024", en: "Private music school · Simeiz · 2024" },
    role: { ru: "Позиционирование, стиль, сайт", en: "Positioning, visual style, website" },
    link: { label: "artlogos.fun", url: "https://artlogos.fun" },
    brief: {
      task: {
        ru: "Школа преподаёт очно в Симеизе и онлайн. Нужен сайт, который понятно объясняет родителям и взрослым отличие школы и позволяет сразу записаться на пробный урок или оплатить занятия.",
        en: "The school teaches in person in Simeiz and online. It needed a site that clearly explains to parents and adults what sets it apart and lets them book a trial lesson or pay right away.",
      },
      done: {
        ru: "Вывел позиционирование из названия («Логос» - академическая база преподавателей, «Арт» - свобода музыки дома), встроил тренажёр «Угадай ноту» и подсказку аккордов прямо на страницу, собрал 17\u00a0отзывов, запись на пробный урок и онлайн-оплату пакетов.",
        en: "Built the positioning from the name (“Logos” for the teachers' academic foundation, “Art” for musical freedom at home), embedded a “Guess the note” trainer and chord helper on the page, collected 17 reviews, trial booking and online payment for lesson packs.",
      },
      result: {
        ru: "Школа полностью загружена учениками - по словам владельцев, новых преподавателей сейчас не ищут, а из местного поиска заявку оставляет каждый десятый посетитель.",
        en: "The school is at full student capacity - the owners say they are not hiring more teachers, and 1 in 10 visitors from local search leaves a booking enquiry.",
      },
    },
    ledger: {
      ariaLabel: { ru: "Показатели ArtЛогос", en: "ArtLogos metrics" },
      headLeft: { ru: "Метрики · поведение на сайте", en: "Metrics · on-site behavior" },
      headRight: { ru: "Местный поиск: 1 из 10", en: "Local search: 1 in 10" },
      lines: [
        {
          ru: [
            { text: "10%", strong: true },
            { text: " посетителей из местного поиска (Симеиз, Ялта, Крым) нажимают «Записаться», пишут или звонят" },
          ],
          en: [
            { text: "10%", strong: true },
            { text: " of local search visitors (Simeiz, Yalta, Crimea) tap “Book”, write or call" },
          ],
        },
        {
          ru: [
            { text: "5%", strong: true },
            { text: " по всему трафику (каждый двадцатый; часть аудитории заходит поиграть в тренажёр) · " },
            { text: "70%", strong: true },
            { text: " остаются дольше 10\u00a0секунд" },
          ],
          en: [
            { text: "5%", strong: true },
            { text: " across all traffic (1 in 20; part of visitors come for the ear trainer) · " },
            { text: "70%", strong: true },
            { text: " stay longer than 10 seconds" },
          ],
        },
      ],
      details: {
        summary: { ru: "Путь посетителя по шагам", en: "Step-by-step visitor funnel" },
        funnel: {
          steps: [
            { label: { ru: "Зашли на сайт", en: "Opened the site" }, share: "100%", transition: "—" },
            {
              label: { ru: "Остались >10\u00a0с или сыграли в тренажёр", en: "Stayed >10 s or played the trainer" },
              share: "70%",
              transition: "→ 70%",
            },
            { label: { ru: "Дошли до программ", en: "Reached programmes" }, share: "52%", transition: "→ 74%" },
            {
              label: { ru: "Дошли до записи на пробный урок", en: "Reached trial booking" },
              share: "27%",
              transition: "→ 52%",
            },
            {
              label: { ru: "Нажали «Записаться», написали или позвонили", en: "Tapped “Book”, wrote or called" },
              share: "5%",
              transition: "→ 19%",
            },
          ],
          note: {
            ru: "Слева - доля от всех посетителей, справа - переход с предыдущего шага.",
            en: "Left: share of all visitors; right: step-to-step conversion.",
          },
        },
      },
    },
    artifactsLayout: "cols-1",
    artifacts: [
      {
        src: "/images/artlogos_page1.jpg",
        width: 1631,
        height: 958,
        alt: { ru: "Главная страница сайта школы ArtЛогос", en: "ArtLogos school home page" },
        caption: {
          ru: "Главная страница, позиционирование и встроенный тренажёр",
          en: "Home page, positioning and embedded trainer",
        },
      },
    ],
  },
  {
    id: "southern-sky",
    indexCategory: { ru: "Экскурсии · 2026", en: "Tours · 2026" },
    title: { ru: "Южное небо Тавриды", en: "Southern Sky of Taurida" },
    meta: {
      ru: "Экскурсии и лекции · Симеизская обсерватория · 2026",
      en: "Tours and lectures · Simeiz Observatory · 2026",
    },
    role: { ru: "Сайт с записью, печатные флаеры", en: "Booking website, printed flyers" },
    link: { label: "неботавриды.рф", url: "https://неботавриды.рф" },
    brief: {
      task: {
        ru: "У команды астрономов и историков-краеведов была сильная программа, но не было места, куда отправить человека, чтобы он разобрался в маршрутах и сразу записался.",
        en: "A team of astronomers and local historians had a strong programme, but nowhere to send visitors to understand the routes and sign up.",
      },
      done: {
        ru: "Структурировал программу в 12\u00a0экскурсий и лекций в 5\u00a0циклах, сделал сайт с описаниями, командой лекторов и формой записи, а к нему - печатный буклет «Астроканикулы в Тавриде» и флаеры с QR-кодом прямо на форму.",
        en: "Structured the programme into 12 tours and lectures across 5 cycles, built a site with route details, the lecturer team and a booking form, plus the printed “Astro holidays in Taurida” booklet and QR-code flyers leading straight to booking.",
      },
      result: {
        ru: "У программы появился цельный путь от первого контакта до заявки: флаер или ссылка ведут на сайт, откуда запись уходит команде.",
        en: "The programme gained a complete path from first contact to booking: a flyer or link leads to the site, where enquiries go straight to the team.",
      },
    },
    ledger: {
      ariaLabel: { ru: "Спецификация Южное небо Тавриды", en: "Southern Sky of Taurida specification" },
      headLeft: { ru: "Состав системы · 2026", en: "System scope · 2026" },
      headRight: { ru: "Онлайн + печать", en: "Web + print" },
      lines: [
        {
          ru: [
            { text: "12\u00a0маршрутов и лекций", strong: true },
            { text: " в " },
            { text: "5\u00a0циклах", strong: true },
            { text: " · единая точка записи с сайта и с печатных флаеров по QR-коду" },
          ],
          en: [
            { text: "12 routes and lectures", strong: true },
            { text: " in " },
            { text: "5 cycles", strong: true },
            { text: " · single booking endpoint from the website and QR flyers" },
          ],
        },
        {
          ru: [
            {
              text: "Буклет «Астроканикулы в Тавриде» подготовлен в печать: обложка, разворот с циклами и примером трёх дней",
            },
          ],
          en: [
            { text: "“Astro holidays in Taurida” booklet prepared for print: cover, spread with cycles and a sample three-day schedule" },
          ],
        },
      ],
    },
    artifactsLayout: "asym-3",
    artifacts: [
      {
        src: "/images/southern_sky_site.jpg",
        width: 1600,
        height: 1000,
        alt: { ru: "Главный экран сайта «Южное небо Тавриды»", en: "Southern Sky of Taurida website home screen" },
        caption: { ru: "Главный экран сайта", en: "Website home screen" },
      },
      {
        src: "/images/southern_sky_booklet_cover.jpg",
        width: 348,
        height: 750,
        alt: { ru: "Обложка буклета «Астроканикулы в Тавриде»", en: "Cover of the “Astro holidays in Taurida” booklet" },
        caption: { ru: "Обложка буклета", en: "Booklet cover" },
      },
      {
        src: "/images/southern_sky_booklet_spread.jpg",
        width: 1064,
        height: 750,
        alt: {
          ru: "Разворот буклета: 12\u00a0маршрутов в 5\u00a0циклах",
          en: "Booklet spread: 12 routes in 5 cycles",
        },
        caption: { ru: "Разворот в печать", en: "Print spread" },
      },
    ],
  },
  {
    id: "prodostoyanie",
    indexCategory: { ru: "Архив · 2026", en: "Archive · 2026" },
    title: { ru: "ПроДостояние.Крым", en: "ProDostoyanie.Crimea" },
    meta: {
      ru: "Наследие народов Крыма · некоммерческий проект · 2026",
      en: "Heritage of Crimea's peoples · non-profit · 2026",
    },
    role: {
      ru: "Сайт-галерея, SEO, доклад, афиша",
      en: "Gallery site, SEO, talk deck, poster",
    },
    brief: {
      task: {
        ru: "Показать проект на всероссийской конференции Российской ассоциации реставраторов как работающую площадку, а не набор слайдов - и сделать так, чтобы после выступления архив находили в поиске без рекламного бюджета.",
        en: "Present the project at the national conference of the Russian Association of Restorers as a working platform rather than slides - and make the archive discoverable in search afterwards with no ad budget.",
      },
      done: {
        ru: "Собрал сайт-галерею с залами, архивом, досье мастеров, статьями, школой и 3D-залом музыкальных инструментов (можно повернуть и послушать), открыл для Яндекса и Google все 2\u00a0901\u00a0страницу с перекрёстной перелинковкой, подготовил 15-минутный доклад и афишу концерта в Ханском дворце.",
        en: "Built a gallery site with museum halls, an archive, master dossiers, articles, a school and a 3D hall of musical instruments (rotatable with audio), opened all 2,901 pages to Yandex and Google with cross-linking, prepared a 15-minute conference talk and a concert poster at the Khan's Palace.",
      },
      result: {
        ru: "Площадка объединила 2\u00a0741\u00a0запись архива и 115\u00a0досье мастеров, прошла конференцию и выросла в поиске в 17\u00a0раз за полгода - с 310 до 5\u00a0200\u00a0переходов в месяц без рекламы.",
        en: "The platform unified 2,741 archive entries and 115 master dossiers, was presented at the conference, and grew 17× in organic search over six months - from 310 to 5,200 monthly visits with zero ads.",
      },
    },
    ledger: {
      ariaLabel: { ru: "Показатели ПроДостояние.Крым", en: "ProDostoyanie.Crimea metrics" },
      headLeft: { ru: "Метрики · органика · срез 20\u00a0ноя\u00a02026", en: "Metrics · organic · as of 20 Nov 2026" },
      headRight: { ru: "Реклама: 0\u00a0₽", en: "Ads: 0 ₽" },
      lines: [
        {
          ru: [
            { text: "310 → 5\u00a0200\u00a0визитов/мес", strong: true },
            { text: " из Яндекса и Google на 6-й\u00a0месяц (" },
            { text: "×17", strong: true },
            { text: ") · " },
            { text: "85%", strong: true },
            { text: " по небрендовым запросам о мастерах, ремёслах и инструментах" },
          ],
          en: [
            { text: "310 → 5,200 visits/mo", strong: true },
            { text: " from Yandex and Google in month 6 (" },
            { text: "×17", strong: true },
            { text: ") · " },
            { text: "85%", strong: true },
            { text: " from non-branded queries about masters, crafts and instruments" },
          ],
        },
        {
          ru: [
            { text: "2\u00a0901\u00a0страница", strong: true },
            { text: " · индексация: Яндекс " },
            { text: "94%", strong: true },
            { text: ", Google " },
            { text: "86%", strong: true },
            { text: " · " },
            { text: "~28\u00a0целевых действий/мес", strong: true },
            { text: " (материалы, заявки, партнёрства)" },
          ],
          en: [
            { text: "2,901 pages", strong: true },
            { text: " · indexed: Yandex " },
            { text: "94%", strong: true },
            { text: ", Google " },
            { text: "86%", strong: true },
            { text: " · " },
            { text: "~28 target actions/mo", strong: true },
            { text: " (materials, applications, partnerships)" },
          ],
        },
      ],
      details: {
        summary: { ru: "Воронка из поиска и Яндекс.Метрика", en: "Search funnel and Yandex Metrica" },
        funnel: {
          steps: [
            { label: { ru: "Пришли из Яндекса или Google", en: "Came from Yandex or Google" }, share: "100%", transition: "—" },
            { label: { ru: "Остались смотреть залы и архив", en: "Stayed to browse halls and archive" }, share: "62%", transition: "→ 62%" },
            {
              label: {
                ru: "3D-инструмент, поиск по архиву или досье мастера",
                en: "3D instrument, archive search or master dossier",
              },
              share: "21%",
              transition: "→ 34%",
            },
            {
              label: { ru: "Открыли страницы участия и школы", en: "Opened participation and school pages" },
              share: "2,94%",
              transition: "→ 14%",
            },
            {
              label: {
                ru: "Прислали материалы, взяли задачу или подали заявку",
                en: "Submitted materials, took a task or applied",
              },
              share: "0,54%",
              transition: "→ 18%",
            },
          ],
        },
        proofsLabel: { ru: "Метрика:", en: "Metrica:" },
        proofs: [
          {
            label: { ru: "источники (4\u00a0125 из поиска)", en: "sources (4,125 from search)" },
            href: "/images/prodostoyanie_metrica_sources.jpg",
          },
          {
            label: { ru: "новые/вернувшиеся", en: "new/returning" },
            href: "/images/prodostoyanie_metrica_visitors.jpg",
          },
          {
            label: { ru: "просмотры URL", en: "URL views" },
            href: "/images/prodostoyanie_metrica_urls.jpg",
          },
        ],
      },
    },
    artifactsLayout: "cols-4",
    artifacts: [
      {
        src: "/images/prodostoyanie_museum.jpg",
        width: 1600,
        height: 950,
        alt: { ru: "Музейный раздел сайта «ПроДостояние.Крым»", en: "Museum section of ProDostoyanie.Crimea" },
        caption: { ru: "Музейный раздел", en: "Museum section" },
      },
      {
        src: "/images/prodostoyanie_hall_kemanche.jpg",
        width: 1600,
        height: 950,
        alt: { ru: "3D-зал музыкальных инструментов: кеманче", en: "3D hall of musical instruments: kemanche" },
        caption: { ru: "3D-зал: кеманче", en: "3D hall: kemanche" },
      },
      {
        src: "/images/prodostoyanie_hall_saz.jpg",
        width: 1600,
        height: 950,
        alt: { ru: "3D-зал музыкальных инструментов: саз", en: "3D hall of musical instruments: saz" },
        caption: { ru: "3D-зал: саз", en: "3D hall: saz" },
      },
      {
        src: "/images/prodostoyanie_hall_davul.jpg",
        width: 1600,
        height: 950,
        alt: { ru: "3D-зал музыкальных инструментов: давул", en: "3D hall of musical instruments: davul" },
        caption: { ru: "3D-зал: давул", en: "3D hall: davul" },
      },
    ],
  },
];

/*
 * Clients' reviews: the Telegram messages themselves, cropped screenshots rather than retyped quotes, in one row
 * (Ivan, 26 November 2026).
 */
export const reviews = {
  title: { ru: "Отзывы", en: "Reviews" } as L,
  subtitle: { ru: "Сообщения клиентов из Telegram", en: "Client messages from Telegram" } as L,
  proofLabel: { ru: "скриншот Telegram", en: "Telegram screenshot" } as L,
  items: [
    {
      src: "/images/reviews/maria.jpg",
      width: 480,
      height: 1206,
      name: { ru: "Мария", en: "Maria" },
      role: { ru: "Сайт для школы", en: "School website" },
      text: "Хочу сказать огромное спасибо Ивану Богушу за создание сайта для нашей школы! С Иваном было правда очень легко и приятно сотрудничать. Он внимательно выслушивал все мои пожелания, без проблем вносил правки и старался сделать ровно так, как я себе представляла. По ходу работы с моей стороны было много правок и мелких деталей, и я очень ценю его терпение, ответственность и внимательный подход. В итоге сайт вышел современным, красивым и удобным — именно таким, каким я и хотела его видеть. Смело рекомендую Ивана как грамотного и надежного специалиста. Я осталась очень довольна нашей работой и точно вернусь к нему с новыми проектами. Большое спасибо за отличный результат и комфортное общение!",
    },
    {
      src: "/images/reviews/maksim.jpg",
      width: 480,
      height: 939,
      name: { ru: "Максим", en: "Maksim" },
      role: { ru: "Сайт-визитка и чат-бот", en: "Personal site and chatbot" },
      text: "Иван, большое спасибо за отличный сайт-визитку! Вышло даже круче, чем я себе представлял. Смотрится стильно, современно, ничего лишнего - все логично и на своих местах. Отдельно хочу похвалить крутого чат-бота, который задает правильные вопросы и сам собирает ТЗ по твоим ответам. Безумно удобная штука, особенно когда сам толком не знаешь, как сформулировать свои хотелки. В итоге не пришлось тратить кучу времени на долгие созвоны и объяснения. Весь процесс прошел максимально просто, а результат порадовал. Видно, что Иван думает не только про код, но и про удобство клиента. Твердая 5+, рекомендую!",
    },
    {
      src: "/images/reviews/darya.jpg",
      width: 480,
      height: 322,
      name: { ru: "Дарья", en: "Darya" },
      role: { ru: "Сайт и платёжная система", en: "Website and payment integration" },
      text: "Результатом довольна на 100%! Задачу (сделать сайт + подключить платежную систему) Иван выполнил четко, все работает без сбоев. Спасибо отдельно за оперативность, поддержку и то, что всегда на связи. Рекомендую!",
    },
    {
      src: "/images/reviews/katya.jpg",
      width: 480,
      height: 362,
      name: { ru: "Катя", en: "Katya" },
      role: { ru: "Сайт", en: "Website" },
      text: "Большое спасибо за отличную работу! От нового сайта я просто в восторге. Сделали все нереально быстро, буквально за день, и качество при этом супер. Выглядит стильно, работает все без проблем. Очень довольна и точно буду советовать вас друзьям и коллегам!",
    },
    {
      src: "/images/reviews/natalya.jpg",
      width: 434,
      height: 393,
      name: { ru: "Наталья", en: "Natalya" },
      role: { ru: "Сайт", en: "Website" },
      text: "Все отлично. Оперативно, вежливо и профессионально. Сайт получился удобным и стильным. P.S. спокойно ответил на все мои глупые вопросы и не стал брать доплату за мелкие правки, о которых заранее не договаривались.",
    },
  ] as { src: string; width: number; height: number; name: L; role: L; text: string }[],
};

export const approach = {
  title: { ru: "Подход", en: "Approach" } as L,
  lead: {
    ru: "Четыре правила, по которым я работаю и с клиентами, и над своим продуктом.",
    en: "Four rules I work by, for clients and for my own product.",
  } as L,
  items: [
    {
      title: { ru: "Сначала путь клиента", en: "The customer's path comes first" },
      text: {
        ru: "До дизайна выясняю, как человек о вас узнаёт, что его останавливает и где он записывается или платит. Сайт и контент строю вокруг этого пути.",
        en: "Before any design, I find out how people hear about you, what stops them, and where they book or pay. The site and the content are built around that path.",
      },
    },
    {
      title: { ru: "Внимание зарабатываю пользой", en: "Attention is earned by being useful" },
      text: {
        ru: "Тест на слух, бот с расписанием, библиотека карт для игры: человек сначала получает что-то полезное и только потом узнаёт о продукте. Это работает и без рекламного бюджета.",
        en: "An ear test, a timetable bot, a library of game maps: people get something useful first and hear about the product second. It works even with no ad budget.",
      },
    },
    {
      title: { ru: "Считаю каждый шаг", en: "Every step is counted" },
      text: {
        ru: "Размечаю ссылки, ставлю счётчики и раз в месяц показываю, откуда пришли люди и что менять дальше. Если готового инструмента нет, пишу свой.",
        en: "I tag the links, set up counters, and once a month show where people came from and what to change next. Where no ready tool exists, I write one.",
      },
    },
    {
      title: { ru: "Честные цифры", en: "Honest numbers" },
      text: {
        ru: "Показываю реальную статистику, без накруток: вы видите те же цифры, что и я.",
        en: "I show real statistics, never inflated: you see the same numbers I do.",
      },
    },
  ] as { title: L; text: L }[],
};

/*
 * The services store, its own page at /services (app/services, components/store). Each service is a tile with a
 * Lottie animation (public/lottie/<id>.json, written by scripts/build-lottie.mjs) that the visitor drags into a cart.
 * Ivan asked for it on 20 November 2026: "like a game store where you buy cool features for your site", starting
 * with these four, more to come; then for no cards, just the icons "like an app catalogue". No prices here either:
 * the cart ends in a message, not an order.
 */
export type ServiceId =
  | "site"
  | "brand"
  | "bots"
  | "seo"
  | "access"
  | "auth"
  | "pay"
  | "lang"
  | "analytics"
  | "reels"
  | "print"
  | "booking"
  | "ai"
  | "mail";

export interface StoreItem {
  id: ServiceId;
  title: L;
  subtitle: L;
  /** the tile's gradient, light (top left) to deep (bottom right); the deep one also colours its button */
  colors: [string, string];
  /** a background of its own for the tile, in place of the two-colour gradient */
  face?: string;
  /** a caveat behind a «?» beside the title */
  note?: L;
}

/** "A, B или C" */
const listOr = (names: string[], or: string) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} ${or} ${names[names.length - 1]}`;
const thousands = (n: number, sep: string) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);

export const services = {
  title: { ru: "Услуги", en: "Services" } as L,
  lead: {
    ru: "Соберите набор для своего проекта: перетащите в корзину то, что нужно. Стоимость и сроки посчитаю под ваш набор.",
    en: "Put together a set for your project: drag what you need into the cart. I'll work out the cost and timing for your set.",
  } as L,
  hint: {
    ru: "Иконки можно брать и бросать в корзину",
    en: "Pick up an icon and throw it in the cart",
  } as L,
  add: { ru: "В корзину", en: "Add" } as L,
  added: { ru: "В корзине", en: "In cart" } as L,
  more: { ru: "Подробнее", en: "More" } as L,
  items: [
    {
      id: "site",
      title: { ru: "Сайт под ключ", en: "Website, done for you" },
      subtitle: {
        ru: "Дизайн, тексты, запуск на домене и форма заявки",
        en: "Design, copy, launch on your domain, an enquiry form",
      },
      colors: ["#6f9bff", "#3a3fd9"],
    },
    {
      id: "brand",
      title: { ru: "Бренд для соцсетей и контент-план", en: "Social brand and content plan" },
      subtitle: {
        ru: "Оформление профиля, шаблоны постов и план публикаций",
        en: "Profile design, post templates and a posting plan",
      },
      colors: ["#ff9a6b", "#e8407a"],
    },
    {
      id: "bots",
      title: { ru: "Telegram-боты", en: "Telegram bots" },
      subtitle: {
        ru: "Запись, расписание и ответы клиентам без вашего участия",
        en: "Bookings, timetables and answers to customers, on their own",
      },
      // Telegram's blue: the tile is Telegram's paper plane with a bot attached
      colors: ["#41c3fb", "#1786d0"],
    },
    {
      id: "seo",
      title: { ru: "SEO + GEO", en: "SEO + GEO" },
      subtitle: {
        ru: "Чтобы вас находили в поиске и советовали нейросети",
        en: "Found in search engines and recommended by AI assistants",
      },
      colors: ["#4fe0a0", "#0b8f68"],
    },
    // added 20 November 2026, in Ivan's words
    {
      id: "access",
      title: { ru: "Доступ без VPN", en: "Access without a VPN" },
      subtitle: {
        ru: "Настрою сайт для пользователей из России или для России и зарубежных IP",
        en: "Set up for visitors in Russia, or for Russian and foreign IPs alike",
      },
      colors: ["#5f6b7d", "#1b2029"],
    },
    {
      id: "auth",
      title: { ru: "Пользовательская база", en: "User accounts" },
      subtitle: {
        ru: "Вход для пользователей через Google, Яндекс или другие соцсети",
        en: "Sign-in with Google, Yandex or other social networks",
      },
      colors: ["#b07dff", "#5b34e6"],
    },
    {
      id: "pay",
      title: { ru: "Онлайн-оплата на сайте", en: "Online payments on your site" },
      subtitle: { ru: "Приём платежей через ЮKassa", en: "Payments through YooKassa" },
      colors: ["#ffd166", "#ee8400"],
    },
    {
      id: "lang",
      title: { ru: "Вторая языковая версия", en: "A second language version" },
      subtitle: {
        ru: "Тот же сайт на втором языке, с переключателем",
        en: "The same site in a second language, with a switch",
      },
      colors: ["#45e3d3", "#0b8590"],
    },
    {
      id: "analytics",
      title: { ru: "Аналитика и отчёт", en: "Analytics and reports" },
      subtitle: {
        ru: "Метки на ссылках, счётчики на сайте и отчёт раз в месяц: откуда пришли заявки",
        en: "Tagged links, site counters and a monthly report on where enquiries came from",
      },
      colors: ["#5b6bff", "#1a1f78"],
    },
    {
      id: "reels",
      title: { ru: "Reels под ключ", en: "Reels, done for you" },
      subtitle: { ru: "Сценарий, съёмка и монтаж коротких видео", en: "Script, shooting and editing of short videos" },
      colors: ["#ff72b6", "#a3168f"],
    },
    {
      id: "print",
      title: { ru: "Печатные материалы с QR-кодом", en: "Print with a QR code" },
      subtitle: {
        ru: "Листовки, плакаты и визитки, которые ведут на сайт",
        en: "Flyers, posters and cards that lead to your site",
      },
      colors: ["#cdeb5a", "#4f8f0c"],
    },
    {
      id: "booking",
      title: { ru: "Онлайн-запись", en: "Online booking" },
      subtitle: {
        ru: "Клиент сам выбирает свободное время на сайте и получает напоминание",
        en: "Customers pick a free slot on the site and get a reminder",
      },
      colors: ["#ff7d6e", "#cf1f2b"],
    },
    {
      id: "ai",
      title: { ru: "ИИ-помощник на сайте", en: "AI assistant on your site" },
      subtitle: {
        ru: "Встрою на ваш сайт: отвечает клиентам на частые вопросы в любое время",
        en: "Built into your site, answering customers' common questions at any hour",
      },
      colors: ["#5cc8ff", "#7a52f4"],
      face: "linear-gradient(150deg, #5cc8ff 0%, #7a5cff 52%, #ff5fa8 100%)",
      // the models' names are in data/ai-models.ts
      note: {
        ru: `Работает на бесплатных моделях: ${listOr(aiModels, "или")}. До ${thousands(aiRequestsPerDay, " ")} запросов в день.`,
        en: `Runs on free models: ${listOr(aiModels, "or")}. Up to ${thousands(aiRequestsPerDay, ",")} requests a day.`,
      },
    },
    {
      id: "mail",
      title: { ru: "Почта на домене", en: "Email on your domain" },
      subtitle: {
        ru: "Адрес вида hello@вашсайт.ru: приём и отправка писем, а письма с сайта уходят через Resend",
        en: "An address like hello@yoursite.com: send and receive mail, and your site's emails go out through Resend",
      },
      colors: ["#ffaa5e", "#e2560b"],
    },
  ] as StoreItem[],
  cart: {
    name: { ru: "Корзина", en: "Cart" } as L,
    title: { ru: "Ваш набор", en: "Your set" } as L,
    empty: { ru: "Пока пусто. Перетащите сюда услугу.", en: "Empty for now. Drag a service in here." } as L,
    drop: { ru: "Бросайте сюда", en: "Drop it here" } as L,
    note: {
      ru: "Напишите, и я посчитаю стоимость и сроки этого набора.",
      en: "Send it to me and I'll work out the cost and timing of this set.",
    } as L,
    discuss: { ru: "Обсудить в Telegram", en: "Discuss on Telegram" } as L,
    form: { ru: "или оставить заявку", en: "or send an enquiry" } as L,
    remove: { ru: "Убрать", en: "Remove" } as L,
    close: { ru: "Закрыть", en: "Close" } as L,
    message: { ru: "Здравствуйте! Хочу обсудить набор: ", en: "Hello! I'd like to discuss this set: " } as L,
    addedNote: { ru: "добавлено в корзину", en: "added to the cart" } as L,
    removedNote: { ru: "убрано из корзины", en: "removed from the cart" } as L,
  },
  audienceLabel: { ru: "С кем работаю", en: "Who I work with" } as L,
  audience: {
    ru: "Частные специалисты - психологи, репетиторы, преподаватели; музыкальные и творческие школы; гиды и лекторы; небольшие кафе и студии; авторы собственных продуктов.",
    en: "Independent professionals such as psychologists, tutors and teachers; music and art schools; guides and lecturers; small cafés and studios; people building their own products.",
  } as L,
};

/*
 * Prices for a site. They are shown in ONE place: the pricing card of a client's preview (/works/<id>, the small
 * card over Ivan's photo, opened with «Стоимость»). The main page has no price list, by Ivan's decision of 14 November 2026.
 * PROVISIONAL: Ivan gave the figures on 11 November 2026 as "not a final version", and what each plan includes on
 * 13 November 2026. On 14 November he asked for Premium to be filled out with "what web designers are commonly
 * paid for" and then cut that list down himself (see the note in the Premium plan).
 *
 * The offer (/oferta) and the payment page (/payment) point to the sample preview, /works/sample/?open=pricing,
 * as the place where the plans and prices are published (data/works.ts). Nothing else on the site links there.
 *
 * The plans build on each other: a plan with `extends` includes everything in that plan and lists only what it adds.
 */
/** the small picture beside a feature line; drawn in components/Plans.tsx */
export type FeatureIcon =
  | "host"
  | "admin"
  | "chart"
  | "access"
  | "login"
  | "geo"
  | "telegram"
  | "pay"
  | "booking"
  | "identity"
  | "lang";

export interface Feature {
  text: L;
  icon?: FeatureIcon;
  /** not everyone needs it: shown with a small "optional" tag */
  optional?: boolean;
  /** a word in `text` that is underlined with a dashed line and explained in a hint on hover or tap */
  term?: { word: string; title: string; hint: L };
}

export interface Tier {
  id: string;
  name: L;
  /** roubles */
  price: number;
  /** the id of the plan this one builds on */
  extends?: string;
  features: Feature[];
}

export const formatPrice = (roubles: number, lang: Lang) =>
  `${String(roubles).replace(/\B(?=(\d{3})+(?!\d))/g, lang === "ru" ? " " : ",")} ₽`;

/*
 * The prepayment: a third of the price, rounded down to the hundred so that it is never more than a third
 * (14 900 → 4 900). The offer (/oferta, «Цена и оплата») says the same.
 */
export const prepayment = (roubles: number) => Math.floor(roubles / 300) * 100;

/** A plan’s name inside a sentence, in that language’s quotation marks. */
export const quoted = (name: string, lang: Lang) => (lang === "ru" ? `«${name}»` : `“${name}”`);

export const prices = {
  tiers: [
    {
      id: "basic",
      name: { ru: "Базовый", en: "Basic" },
      price: 14900,
      features: [
        {
          icon: "host",
          text: {
            ru: "Домен и хостинг: оплачу и настрою сам или подключу ваши",
            en: "Domain and hosting: I pay for and set them up, or connect yours",
          },
        },
        {
          icon: "admin",
          text: {
            ru: "Админка, сделанная под ваш сайт: публикуете новости и обновляете содержимое",
            en: "An admin page built for your site: post news and update the content",
          },
        },
      ],
    },
    {
      id: "extended",
      name: { ru: "Расширенный", en: "Extended" },
      price: 24900,
      extends: "basic",
      features: [
        /* Ivan's wording of 14 November 2026, in place of «Элементы мини-соцсети» */
        {
          icon: "access",
          text: {
            ru: "Доступ без VPN: настрою сайт для пользователей из России или для России и зарубежных IP",
            en: "Access without a VPN: I set the site up for visitors in Russia, or for Russia and foreign IPs",
          },
        },
        {
          icon: "login",
          text: {
            ru: "Вход для пользователей через Google, Яндекс или другие соцсети",
            en: "User sign-in with Google, Yandex or other social accounts",
          },
        },
        {
          icon: "geo",
          text: {
            ru: "GEO: сайт подготовлен к поиску через нейросети",
            en: "GEO: the site is prepared for AI search",
          },
          term: {
            word: "GEO",
            title: "Generative Engine Optimization",
            hint: {
              ru: "Оптимизация под генеративный поиск. Готовлю структуру, разметку и тексты сайта так, чтобы ChatGPT, Алиса и другие ИИ-ассистенты понимали, кто вы и что предлагаете, и могли сослаться на вас в ответе.",
              en: "Optimisation for generative search. I prepare the site's structure, markup and copy so that ChatGPT and other AI assistants understand who you are and what you offer, and can cite you in an answer.",
            },
          },
        },
        {
          icon: "telegram",
          text: {
            ru: "Telegram-бот: заявки с сайта приходят вам в Telegram",
            en: "A Telegram bot: enquiries from the site arrive in your Telegram",
          },
          optional: true,
        },
      ],
    },
    {
      id: "premium",
      name: { ru: "Премиум", en: "Premium" },
      price: 45000,
      extends: "extended",
      features: [
        {
          icon: "pay",
          text: {
            ru: "Онлайн-оплата на сайте: ЮKassa",
            en: "Online payment on the site: YooKassa",
          },
        },
        /*
         * The rest is from Claude's list of what a web designer is usually paid for (14 November 2026), as Ivan
         * left it. He struck four lines as "fluff, already included in cheaper plans": «фирменный стиль», copy
         * for the pages, SEO set-up and a year of small edits; don't list those as extras of any plan. Then he
         * allowed «айдентика бренда» in place of «фирменный стиль». What it consists of (the words after the
         * colon) is Claude's wording, not his.
         */
        {
          icon: "booking",
          text: {
            ru: "Онлайн-запись и интеграции: CRM, календарь, рассылки",
            en: "Online booking and integrations: CRM, calendar, mailing lists",
          },
        },
        {
          icon: "identity",
          text: {
            ru: "Айдентика бренда: логотип, цвета, шрифты, оформление соцсетей",
            en: "Brand identity: logo, colours, type and the look of your social pages",
          },
        },
        {
          icon: "lang",
          text: { ru: "Вторая языковая версия сайта", en: "A second language version of the site" },
          optional: true,
        },
      ],
    },
  ] as Tier[],
  /** the line that stands for the plan a plan builds on: "Everything in Basic, plus:" */
  everythingIn: { ru: "Всё из варианта", en: "Everything in" } as L,
  plus: { ru: "плюс", en: "plus" } as L,
  optional: { ru: "по желанию", en: "optional" } as L,
  /* The rule for the domain; "the first year" is the offer's wording (/oferta, section on third-party services). */
  domainNote: {
    ru: "Домен оплачиваю на первый год. Если он стоит дороже 1 000 ₽, его стоимость добавляется к цене.",
    en: "I pay for the domain for the first year. If it costs more than 1,000 ₽, its cost is added to the price.",
  } as L,
};

/* The documents a customer agrees to; in Russian only. Linked from the footer and the previews. */
export const legalLinks: { href: string; label: L }[] = [
  { href: "/oferta", label: { ru: "Публичная оферта", en: "Public offer" } },
  { href: "/payment", label: { ru: "Оплата и возврат", en: "Payment and refunds" } },
  { href: "/privacy", label: { ru: "Политика обработки данных", en: "Privacy policy" } },
];

export const about = {
  title: { ru: "Обо мне", en: "About" } as L,
  bio: [
    {
      ru: "Работаю на стыке веб-разработки, контент-продакшена и прикладной аналитики: проектирую и запускаю цифровые продукты, сайты и поисковые экосистемы целиком - от позиционирования и интерфейса до бэкенда на Cloudflare Workers, авторизации, приёма оплат и сквозных меток.",
      en: "I work at the intersection of web engineering, content production and applied analytics: designing and shipping digital products, websites and search ecosystems end-to-end - from positioning and UI to Cloudflare Workers backends, authentication, payment flows and attribution.",
    },
    {
      ru: "Отдельное направление - гиперперсонализированный PR и точечная упаковка частных специалистов: на базе собственной исследовательской инфраструктуры собрано уже 16+ индивидуальных веб-концепций для психологов, юристов, врачей и мастеров индустрии красоты. Когда готовых инструментов не хватает, пишу свои: от парсеров, агентных пайплайнов и генераторов коротких видео в коде до нативных утилит под Windows, Android и интеграций с внешними API.",
      en: "A dedicated track is hyper-personalised PR and tailored packaging for independent practitioners: backed by my own research pipeline, I have built 16+ bespoke website concepts for psychologists, lawyers, doctors and beauty specialists. When off-the-shelf tools fall short, I build my own - from scrapers, agentic pipelines and code-rendered short video generators to native Windows and Android utilities and external API integrations.",
    },
    {
      ru: "Работаю официально как самозанятый (договор-оферта, оплата через ЮKassa с чеком, соблюдение 152-ФЗ и 38-ФЗ). За проектами стоят 4+ года в визуальном продакшене и коммерческом SMM - от репортажной съёмки и аналитики удержания до архитектуры коммуникаций.",
      en: "I operate officially as a registered self-employed practitioner in Russia (public offer contract, YooKassa payments with tax receipts, 152-FZ and 38-FZ compliance). Behind the projects are 4+ years in visual production and commercial social media - from reportage shooting and retention analytics to communication architecture.",
    },
  ] as L[],
  facts: [
    {
      label: { ru: "Специализация", en: "Specialisation" },
      value: {
        ru: "Сайты и веб-продукты под ключ, поисковая инфраструктура (SEO/GEO), автоматизация привлечения и 1-to-1 PR",
        en: "Turnkey websites and web products, search infrastructure (SEO/GEO), acquisition automation and 1-to-1 PR",
      },
    },
    {
      label: { ru: "Инженерия", en: "Engineering" },
      value: {
        ru: "TypeScript, Next.js, React, Cloudflare Workers + D1, Python, Go; интеграции (ЮKassa, Telegram-боты, OAuth, Resend), доступ в РФ без VPN",
        en: "TypeScript, Next.js, React, Cloudflare Workers + D1, Python, Go; integrations (YooKassa, Telegram bots, OAuth, Resend), VPN-free access in Russia",
      },
    },
    {
      label: { ru: "Право и расчёты", en: "Legal & billing" },
      value: {
        ru: "Самозанятый (НПД), официальная оплата картой и по СБП через ЮKassa, чеки из «Мой налог»",
        en: "Self-employed (NPD), official card and SBP payments via YooKassa, tax receipts via Moy Nalog",
      },
    },
    {
      label: { ru: "Образование", en: "Education" },
      value: {
        ru: "МГИК, магистратура «Реклама и связи с общественностью» («Креатив в коммуникациях», 2026-2028); высшее образование (бакалавриат, 2019-2023)",
        en: "MGIK, Master's in Advertising and PR (Creative Communications programme, 2026-2028); Bachelor's degree (2019-2023)",
      },
    },
    {
      label: { ru: "Отличия и языки", en: "Awards & languages" },
      value: {
        ru: "Призёр IX фестиваля социальной рекламы «Выбери жизнь» (Москва, 2024, 3-е место); английский C1, французский B1",
        en: "3rd place at the 9th Choose Life Social Advertising Festival (Moscow, 2024); English C1, French B1",
      },
    },
    {
      label: { ru: "Формат", en: "How I work" },
      value: {
        ru: "Удалённо или в Москве",
        en: "Remotely or in Moscow",
      },
    },
  ] as { label: L; value: L }[],
};

export const contact = {
  title: { ru: "Контакты", en: "Contact" } as L,
  lead: {
    ru: "Напишите пару строк: чем вы занимаетесь и чего сейчас не хватает. Отвечу, чем могу помочь и с чего начать.",
    en: "Send me a couple of lines: what you do and what's missing right now. I'll reply with how I can help and where to start.",
  } as L,
  orDirect: { ru: "Или напрямую", en: "Or directly" } as L,
  telegramLabel: { ru: "Telegram", en: "Telegram" } as L,
  emailLabel: { ru: "Почта", en: "Email" } as L,
  phoneLabel: { ru: "Телефон", en: "Phone" } as L,
  requisitesLabel: { ru: "Реквизиты", en: "Details" } as L,
  docsLabel: { ru: "Документы", en: "Legal" } as L,
  formToggle: { ru: "Оставить заявку через форму", en: "Send an enquiry via form" } as L,
  legalInRussian: { ru: "", en: "(in Russian)" } as L,
  disclaimer: {
    ru: "* Instagram принадлежит компании Meta, признанной экстремистской и запрещённой в РФ",
    en: "* Instagram is owned by Meta, designated an extremist organisation and banned in Russia",
  } as L,
};

/*
 * The contact form. It posts to the site's own Worker (worker/, deployed as ivanbogush-contact), which serves the
 * site too and emails the enquiry through Resend: on the same domain, so through the same relay as the page itself
 * (worker/relay). With `npm run dev` on localhost it posts to the Worker run locally (worker: `npm run dev`) instead.
 */
export const formEndpoint = {
  live: "/api/form",
  local: "http://localhost:8788/api/form",
};

export const form = {
  title: { ru: "Оставить заявку", en: "Send an enquiry" } as L,
  name: { ru: "Как вас зовут", en: "Your name" } as L,
  contact: { ru: "Telegram, телефон или почта", en: "Telegram, phone or email" } as L,
  profession: { ru: "Чем вы занимаетесь", en: "What you do" } as L,
  professionHint: { ru: "Например, психолог, репетитор, школа", en: "For example, a psychologist, a tutor, a school" } as L,
  needsLabel: { ru: "Что нужно", en: "What you need" } as L,
  needs: [
    { id: "site", label: { ru: "Сайт", en: "Website" } },
    { id: "content", label: { ru: "Соцсети и контент", en: "Social pages and content" } },
    { id: "channels", label: { ru: "Каналы привлечения", en: "Acquisition channels" } },
    { id: "analytics", label: { ru: "Аналитика", en: "Analytics" } },
    { id: "unsure", label: { ru: "Пока не знаю", en: "Not sure yet" } },
  ] as { id: string; label: L }[],
  message: { ru: "Коротко о задаче", en: "Your task in a few lines" } as L,
  messageHint: {
    ru: "Например: «нет сайта, Instagram* веду от случая к случаю, хочу больше записей»",
    en: "For example: “no website, I post on Instagram* now and then, I want more bookings”",
  } as L,
  required: { ru: "обязательные поля", en: "required fields" } as L,
  consentBefore: { ru: "Даю ", en: "I give my " } as L,
  consentLink: { ru: "согласие на обработку персональных данных", en: "consent to the processing of my personal data" } as L,
  consentMiddle: { ru: " и принимаю ", en: " and accept the " } as L,
  privacyLink: { ru: "политику обработки данных", en: "privacy policy" } as L,
  consentAfter: { ru: ".", en: " (both in Russian)." } as L,
  submit: { ru: "Отправить заявку", en: "Send enquiry" } as L,
  sending: { ru: "Отправляю…", en: "Sending…" } as L,
  replyNote: { ru: "Отвечу в течение дня", en: "I reply within a day" } as L,
  sentTitle: { ru: "Заявка отправлена", en: "Enquiry sent" } as L,
  sentText: {
    ru: "Спасибо! Отвечу в течение дня по контакту, который вы оставили. Если срочно - напишите в Telegram.",
    en: "Thank you! I'll reply within a day using the contact you left. If it's urgent, message me on Telegram.",
  } as L,
  sendAnother: { ru: "Отправить ещё одну", en: "Send another" } as L,
  failTitle: { ru: "Не получилось отправить", en: "Couldn't send it" } as L,
  failText: {
    ru: "Форма сейчас не отвечает. Ваша заявка ниже - отправьте её одной кнопкой, ничего не придётся набирать заново.",
    en: "The form isn't responding right now. Your enquiry is below: send it with one button, without retyping anything.",
  } as L,
  rateLimited: {
    ru: "Слишком много попыток подряд. Подождите минуту или отправьте заявку одной из кнопок ниже.",
    en: "Too many tries in a row. Wait a minute, or send it with one of the buttons below.",
  } as L,
  viaTelegram: { ru: "Отправить в Telegram", en: "Send via Telegram" } as L,
  viaEmail: { ru: "Отправить письмом", en: "Send by email" } as L,
  back: { ru: "Назад к форме", en: "Back to the form" } as L,
  mailSubject: { ru: "Заявка с сайта", en: "Website enquiry" } as L,
};

/*
 * The preview page for a client's site concept: ivanbogush.ru/works/<id> (app/works/[id], data/works.json).
 * The pricing window shows the three options from `prices` above. A work's own `pricing` in data/works.json
 * (a price agreed for that client) replaces them.
 */
export interface Pricing {
  /** null: no figure yet, the page says it's agreed on a call */
  price: L | null;
  timeline?: L;
  includes: L[];
}

export const preview = {
  frameTitle: { ru: "Превью сайта", en: "Site preview" } as L,
  close: { ru: "Закрыть", en: "Close" } as L,

  /* Ivan's photo in the corner of the site, and the short menu it opens */
  menu: {
    open: { ru: "Иван Богуш: заметки, отзыв, стоимость", en: "Ivan Bogush: notes, feedback, pricing" } as L,
    notes: { ru: "Заметки к сайту", en: "Notes on the site" } as L,
    feedback: { ru: "Написать, что поправить", en: "Tell me what to change" } as L,
    pricing: { ru: "Стоимость и что дальше", en: "Pricing and next steps" } as L,
    home: { ru: "Обо мне и другие работы", en: "About me and other work" } as L,
  },

  /* The story as small notes beside the photo. The story itself is in the work (data/works.json). */
  notes: {
    note: { ru: "Заметка", en: "Note" } as L,
    of: { ru: "из", en: "of" } as L,
    prev: { ru: "Предыдущая заметка", en: "Previous note" } as L,
    next: { ru: "Следующая заметка", en: "Next note" } as L,
    hide: { ru: "Скрыть заметку", en: "Hide the note" } as L,
    fold: { ru: "Свернуть в строку", en: "Fold into one line" } as L,
    unfold: { ru: "Развернуть заметку", en: "Open the note" } as L,
    seen: { ru: "Что я увидел", en: "What I saw" } as L,
    sources: { ru: "На что я опирался", en: "What this is based on" } as L,
    toFeedback: { ru: "Написать, что думаете", en: "Tell me what you think" } as L,
    toPricing: { ru: "Стоимость", en: "Pricing" } as L,
    /* the closing note of a work without a story of its own */
    endTitle: { ru: "Что скажете?", en: "What do you think?" } as L,
    endText: {
      ru: "Напишите, что поменять, - внесу правки и пришлю по этой же ссылке.",
      en: "Tell me what to change: I'll make the edits and send them at this same link.",
    } as L,
  },
  placeholders: {
    ru: "Черновик: часть фотографий пока заменена заглушками.",
    en: "Draft: some photos are placeholders for now.",
  } as L,

  feedback: {
    title: { ru: "Что скажете?", en: "What do you think?" } as L,
    lead: {
      ru: "Напишите, что нравится и что поменять: тексты, цвета, порядок блоков, что угодно. Можно писать прямо по ходу просмотра - окно не мешает листать сайт.",
      en: "Tell me what you like and what to change: copy, colours, the order of sections, anything. Write as you browse: this window doesn't block the site.",
    } as L,
    message: { ru: "Ваш отзыв", en: "Your feedback" } as L,
    messageHint: {
      ru: "Например: «первый экран нравится, а блок со школой хочется короче»",
      en: "For example: “love the first screen, the school section could be shorter”",
    } as L,
    name: { ru: "Как к вам обращаться", en: "Your name" } as L,
    contact: { ru: "Куда ответить", en: "Where to reply" } as L,
    contactHint: { ru: "Telegram, телефон или почта", en: "Telegram, phone or email" } as L,
    optional: { ru: "по желанию", en: "optional" } as L,
    submit: { ru: "Отправить отзыв", en: "Send feedback" } as L,
    sending: { ru: "Отправляю…", en: "Sending…" } as L,
    sentTitle: { ru: "Спасибо, отзыв у меня", en: "Thank you, I've got it" } as L,
    sentText: {
      ru: "Внесу правки и пришлю обновлённую версию по этой же ссылке.",
      en: "I'll make the changes and send you the updated version at this same link.",
    } as L,
    another: { ru: "Написать ещё", en: "Write more" } as L,
    failTitle: { ru: "Не получилось отправить", en: "Couldn't send it" } as L,
    failText: {
      ru: "Форма сейчас не отвечает. Отправьте отзыв одной кнопкой - текст уже подставлен.",
      en: "The form isn't responding right now. Send it with one button: the text is already filled in.",
    } as L,
    mailSubject: { ru: "Отзыв на превью сайта", en: "Feedback on the site preview" } as L,
  },

  pricing: {
    title: { ru: "Стоимость и что дальше", en: "Pricing and next steps" } as L,
    priceLabel: { ru: "Стоимость", en: "Price" } as L,
    priceOnCall: {
      ru: "Назову точную сумму после короткого созвона: она зависит от правок и того, нужны ли запись и оплата на сайте.",
      en: "I'll give you an exact figure after a short call: it depends on the edits and whether you need booking and payment on the site.",
    } as L,
    timelineLabel: { ru: "Сроки", en: "Timeline" } as L,
    includesLabel: { ru: "Что входит", en: "What's included" } as L,
    stepsLabel: { ru: "Как дальше", en: "What happens next" } as L,
    optionsLabel: { ru: "Три варианта", en: "Three options" } as L,
    choose: { ru: "Выбрать этот вариант", en: "Choose this option" } as L,
    chooseText: { ru: "Хочу вариант", en: "I'd like the option" } as L,
    /* Ivan's wording of 18 November 2026; «состав» taken out at his request, as unclear to a client */
    steps: [
      { text: { ru: "Вы смотрите превью и пишете, что поменять", en: "You look through the preview and tell me what to change" } },
      {
        text: {
          ru: "Выбираете вариант, и я подтверждаю, что именно сделаю и за какой срок - не дольше недели. Предоплата - только треть стоимости",
          en: "You choose an option, and I confirm exactly what I'll do and how long it takes: a week at most. The prepayment is only a third of the price",
        },
        // the standard plans' thirds are listed under it (Prepayments in components/Plans.tsx)
        prepayment: true,
      },
      {
        text: {
          ru: "Вношу изменения и показываю готовый сайт. Остаток оплачивается перед передачей: файлами или на вашем домене",
          en: "I make the changes and show you the finished site. The rest is paid before the handover: as files, or live on your domain",
        },
      },
    ] as { text: L; prepayment?: boolean }[],
    /*
     * Right under the steps that ask the client to pay first: the facts a client can check for themselves, so that
     * paying a stranger doesn't look like a scam. Ivan asked for it in this card only (15 November 2026), not on the
     * main page or in the first message. The INN comes from `profile.inn` and is not written into these strings.
     */
    official: {
      label: { ru: "Работаю официально", en: "I work officially" } as L,
      status: { ru: "Самозанятый, ИНН", en: "Registered self-employed in Russia, INN" } as L,
      check: { ru: "Проверить статус на сайте ФНС", en: "Check the status with the tax service" } as L,
      pay: {
        ru: "Оплата по ссылке ЮKassa: картой или через СБП. Данные карты я не получаю",
        en: "You pay by a YooKassa link: card or SBP. I never see your card details",
      } as L,
      receipt: {
        // a no-break space keeps the app's name on one line
        ru: "После оплаты вам приходит чек из «Мой налог»",
        en: "After payment you get a receipt from «Мой налог», the tax service's app",
      } as L,
    },
    contactLabel: { ru: "Связаться со мной", en: "Get in touch" } as L,
    telegramCta: { ru: "Написать в Telegram", en: "Message me on Telegram" } as L,
    telegramText: {
      ru: "Здравствуйте! Посмотрел(а) превью сайта: ",
      en: "Hello! I've looked at the site preview: ",
    } as L,
  },
};
