import Breadcrumb from "@/components/Breadcrumb";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

/*
 * The 404 page. It used to be Next's default: a blank page with "404" and "This page could not be found", in
 * English, with no way back. Every link that was ever printed, sent or indexed can still be opened, so the page
 * says where the visitor is and offers the ways on: the home page, the services, the sections, Telegram.
 *
 * It is rendered twice: app/(ru)/not-found.tsx for a notFound() inside the Russian pages, and app/(ru)/404/page.tsx
 * for the file the Worker serves on an unknown address (scripts/postbuild.mjs copies it to 404.html).
 */
export default function NotFoundPage() {
  return (
    <div className="page-shell">
      <Header lang="ru" page="legal" />
      <main id="main" className="legal-main">
        <Breadcrumb lang="ru" current="Страница не найдена" />
        <h1>Страница не найдена</h1>
        <p className="legal-intro">
          Такой страницы нет - возможно, её адрес изменился или в ссылке опечатка.
        </p>
        <p className="legal-intro" lang="en">
          This page doesn&apos;t exist. The site&apos;s sections are in Russian.
        </p>

        <ul className="not-found-links">
          <li>
            <a href="/">Главная страница</a>
          </li>
          <li>
            <a href="/services/">Услуги и цены</a>
          </li>
          <li>
            <a href="/#work">Кейсы</a>
          </li>
          <li>
            <a href="/#contact">Контакты</a>
          </li>
          <li>
            <a href="https://t.me/ivan_bogush" target="_blank" rel="noopener noreferrer">
              Написать в Telegram ↗
            </a>
          </li>
        </ul>
      </main>
      <Footer lang="ru" />
    </div>
  );
}
