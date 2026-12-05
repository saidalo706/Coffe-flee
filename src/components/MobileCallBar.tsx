import { formatPhone } from "@/lib/format";

/** Кнопка «Позвонить» внизу слева на телефонах. Ассистент остаётся справа. */
export default function MobileCallBar({ phone }: { phone: string }) {
  return (
    <a
      href={`tel:+${phone}`}
      className="btn fixed bottom-4 left-4 z-40 flex h-14 items-center gap-2 bg-ink px-5 text-sm font-semibold text-milk shadow-lg sm:hidden"
      aria-label={`Позвонить ${formatPhone(phone)}`}
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
      </svg>
      Позвонить
    </a>
  );
}
