# What changed, and why

The site is the same design with the same words. What changed is how it is built, what a search engine gets from
it, and how it behaves on a phone. The audit named six areas — technical, on-page, internal linking, JSON-LD,
mobile UX, performance — and this is what was done in each.

The audit file itself (`ivanbogush-seo-audit.txt`) was not in the upload, so the checklist was rebuilt from those six
areas and from the code. Every finding below was checked against the built HTML, not assumed.

---

## 1. Technical

**The English version was not a page.** `/` and `/?lang=en` served the same HTML, and a script swapped the words
after load. A crawler saw Russian at both addresses, the English text was never in any HTML, and the two addresses
looked like duplicates. Now the English pages are real pages at `/en/` and `/en/services/`, built at the same time
as the Russian ones, each with `<html lang="en">`, its own title, description and canonical, and an `hreflang` pair
so a search engine connects them instead of treating them as copies.

**Every page needed its own metadata.** There was one metadata object for the whole site, no canonical URLs, no
Twitter card on the home page, and no Open Graph on the legal pages. Now `lib/seo.ts` builds one metadata object per
page — title, description, canonical, hreflang where the page exists in both languages, Open Graph and Twitter —
and every route declares its own.

**The site had no sitemap, no manifest, no icon.** `robots.txt` existed but never named a sitemap. Now there is
`sitemap.xml` (with hreflang alternates), a web app manifest, and a full icon set: SVG favicon, 16/32 px PNG,
an Apple touch icon and 192/512 px icons for the home screen.

**The 404 was Next's default**: a blank page saying "This page could not be found", in English, with no link back.
It is now a page with the site's header and footer, a line in Russian and English, and links to the home page, the
services, the cases, the contacts and Telegram. The Worker serves it for any unknown address.

**Two bugs in the build.** `components/WorkPreview.tsx` declared `const idden, setHidden] = useState(…)` — a
missing bracket that left the preview page reading an undeclared variable as soon as a note was closed. And
`.github/workflows/deploy.yml` said `branches: ain]`, so a push to `main` deployed nothing.

**Headers.** Every answer now carries `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`,
`X-Frame-Options` and HSTS. Pictures, icons and Lottie files get a week of cache, hashed Next files a year.

**Caching and routing.** `public/_headers` covers images, icons and the Lottie files; the Worker answers
`?lang=en` with a 301 to `/en/` so old links in messages and indexes still land somewhere (tested).

## 2. On-page

- **Titles.** The home page now says what it is: «Иван Богуш — сайты, контент и привлечение клиентов» (50
  characters), with the English equivalent at `/en/`. Inner pages keep the «… · Иван Богуш» suffix.
- **Descriptions.** The home page had one; the legal pages had none or a bare one. Every indexable page now has a
  description of 130–260 characters that says what the page is for.
- **`/privacy` was `noindex`.** A payment provider and a customer both look for that document, and it is public by
  law, so it is indexed now. `/consent` stays `noindex`: it is the same text a visitor agrees to in the form.
- **Previews** (`/works/*`) keep `noindex, nofollow`, but now also have a canonical and an absolute Open Graph
  image, so a link sent in Telegram unfurls with the client's own first screen.
- **Headings** were checked on every page: one `h1` per indexable page, `h2` for sections, no skips.
- **Alt text** was already specific and stays; the images themselves now load as WebP (below).

## 3. Internal linking

The services page existed but nothing linked to it except the contact block, and the legal documents were reachable
only from there. Now:

- the header has **Услуги** next to the sections, on every page;
- the footer has the five sections, the contacts, all four legal documents and the language switch;
- the legal pages carry a breadcrumb (Главная → Оферта) and the full footer, so a visitor who lands on the offer from
  a search can get back to the site;
- a line after the cases leads from the results to the services («Нужен сайт, который приводит клиентов…»);
- the 404 page links to the main sections.

All 26 internal addresses in the built site were checked against the files: none is broken.

## 4. JSON-LD

There was none. Now, in `lib/jsonld.ts`:

- **home** — `Person` (Иван Богуш, what he does, Moscow, Telegram, email, phone) + `ProfessionalService`
  (area served, prices in rubles, contact point, offer catalog with the three published site prices) + `WebSite`;
- **/services** — `ProfessionalService` and an `ItemList` of every service on the page, each with the business as
  its provider;
- **legal pages** — `WebPage` and `BreadcrumbList`.

Deliberately left out: `Review` / `AggregateRating`. The clients' reviews are screenshots of Telegram messages, so
the text is not on the page to quote, and a rating the business writes about itself is against Google's guidelines.
The markup is rendered by `components/JsonLd.tsx` and escapes `<`, so no value can break out of the script tag.

## 5. Mobile

- **The header** wrapped its language switch onto a line of its own, alone. On a phone the brand and the switch now
  share the first row and the sections sit under them, with 44 px tap targets instead of 13 px text.
- **Inputs were 14 px.** iOS Safari zooms the page on the first keystroke in an input below 16 px; they are 16 px
  on a phone now.
- **The cart** (a floating button) was 84 px and covered the tiles it passed over; it is 66 px on a phone, and the
  page keeps its last rows clear of it.
- **The store's buttons** sat at different heights when a title ran to two lines; they now line up.
- No page overflows horizontally at 390 px or 1280 px (checked on every page).

## 6. Performance

Measured on the home page at a 390 px viewport, uncompressed, from a local server:

| | before | after |
| --- | --- | --- |
| everything the page loads | 1.62 MB | 0.73 MB |
| pictures | 1.16 MB of JPEG | 0.26 MB of WebP |
| JavaScript | 386 kB | 332 kB |

- **Pictures**: every image in `public/images` has WebP copies at up to three widths, made by
  `scripts/optimize-images.py`; `components/Picture.tsx` picks one with `srcset` and `sizes`, and keeps the JPEG as
  the fallback. A phone now downloads a 800 px file instead of a 1800 px one.
- **Lottie**: fourteen service tiles each fetched their player and their JSON on page load. They now wait until the
  tile is near the screen: 185 kB of JSON became 52 kB on first load.
- **JavaScript**: the home page was one client component, so every section was rendered by script on every visit.
  It is a server component now; only the contact block and the store are client components.
- A dependency that was installed and never imported (`@fontsource-variable/inter`) is gone.

## 7. Architecture, in one paragraph

Still Next.js 14 with `output: "export"`, still served by the same Cloudflare Worker — no migration was needed,
because the problems were in how the app was split, not in the framework. What changed is the split: two root
layouts, one per language (`app/(ru)/layout.tsx`, `app/(en)/layout.tsx`), so `<html lang>` and the title suffix are
right in the static HTML; the pages moved into those groups; and the language switch became a link instead of a
hook. `app/layout.tsx` and `lib/useLang.ts` are gone.

## Files

New: `lib/seo.ts`, `lib/jsonld.ts`, `components/JsonLd.tsx`, `components/Picture.tsx`,
`components/Breadcrumb.tsx`, `components/Footer.tsx`, `components/NotFoundPage.tsx`, `app/(en)/**`,
`app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts`, `app/(ru)/not-found.tsx`,
`app/(ru)/page-not-found/page.tsx`, `scripts/optimize-images.py`, `scripts/make-icons.py`,
`scripts/postbuild.mjs`, `scripts/seo-check.mjs`, `scripts/linkcheck.mjs`, `data/images.json`, the WebP copies and
the icons in `public/`.

Changed: `app/(ru)/page.tsx`, the legal pages, the works pages, `components/Header.tsx`, `components/LegalPage.tsx`,
`components/store/ServicesPage.tsx`, `components/store/StoreCard.tsx`, `components/store/store.css`,
`components/CaseItem.tsx`, `components/Reviews.tsx`, `components/About.tsx`, `components/Contact.tsx`,
`app/globals.css`, `public/_headers`, `worker/src/index.ts`, `worker/package.json`, `package.json`.

Removed: `app/layout.tsx`, `lib/useLang.ts`, `public/robots.txt` (now generated), `@fontsource-variable/inter`.

## How to check it

```bash
npm ci && npm run build     # out/, with the 404 in place
node scripts/seo-check.mjs  # title, description, canonical, hreflang, h1, JSON-LD per page
node scripts/linkcheck.mjs  # every internal address resolves
cd worker && npm test       # 31 tests, including the ?lang=en redirect
```

## After deploying

1. Open `https://ivanbogush.ru/sitemap.xml` and `https://ivanbogush.ru/robots.txt`; submit the sitemap in Yandex
   Webmaster and Google Search Console.
2. Check that `https://ivanbogush.ru/?lang=en` answers 301 to `/en/`, and that `/en/` shows English in the HTML
   (view source, not the rendered page).
3. In Search Console, request indexing for `/`, `/en/`, `/services/` and `/en/services/`; the hreflang report will
   need a few days to pick up the pair.
4. Watch Core Web Vitals for a week: the pictures should move LCP down, and the home page's JavaScript is smaller.

## What was left alone

- The copy, the cases and their numbers: nothing in `data/content.ts` was rewritten.
- The previews in `public/previews/`: they are the clients' own builds, served as they are.
- The reviews' markup (see §4) and the `?lang=en` parameter on `/works/*`, which the preview pages still read
  because there is no English version of a private preview.
