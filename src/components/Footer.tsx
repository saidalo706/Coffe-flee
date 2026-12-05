import { formatPhone } from "@/lib/format";
import type { SiteContent } from "@/lib/content";

export default function Footer({ content }: { content: SiteContent }) {
  return (
    <footer className="bg-roast text-milk/85">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 text-sm sm:grid-cols-3">
        <div>
          <p className="text-base font-bold text-milk">{content.name}</p>
          <p className="mt-2">{content.address}</p>
          <p>
            {content.hours.days}, {content.hours.from}–{content.hours.to}
          </p>
        </div>
        <nav aria-label="Навигация в подвале">
          <ul className="space-y-2">
            <li>
              <a className="link-draw" href="#menu">
                Меню
              </a>
            </li>
            <li>
              <a className="link-draw" href="#visit">
                Как найти
              </a>
            </li>
            <li>
              <a className="link-draw" href="#faq">
                Частые вопросы
              </a>
            </li>
            <li>
              <a className="link-draw" href="#feedback">
                Написать нам
              </a>
            </li>
          </ul>
        </nav>
        <div>
          {content.phones.map((p) => (
            <p key={p}>
              <a className="link-draw" href={`tel:+${p}`}>
                {formatPhone(p)}
              </a>
            </p>
          ))}
          <p className="mt-2">
            <a className="link-draw" href={`https://instagram.com/${content.instagram}`} rel="noopener noreferrer" target="_blank">
              @{content.instagram}
            </a>
          </p>
        </div>
      </div>
      <p className="border-t border-milk/15 px-5 py-4 text-center text-xs text-milk/70">© 2021 {content.name}. Ташкент.</p>
    </footer>
  );
}
