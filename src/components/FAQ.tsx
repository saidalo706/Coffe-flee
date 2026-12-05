export default function FAQ({ items }: { items: { id: number; question: string; answer: string }[] }) {
  if (!items.length) return null;
  return (
    <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-3xl scroll-mt-16 px-5 py-24">
      <h2 id="faq-title" className="text-[clamp(2rem,5vw,3.4rem)]">
        Частые вопросы
      </h2>
      <div className="mt-10 divide-y divide-ink/15 border-y border-ink/15">
        {items.map((q) => (
          <details key={q.id} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold [&::-webkit-details-marker]:hidden">
              {q.question}
              <span aria-hidden className="text-2xl transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="mt-3 max-w-2xl text-ink/80">{q.answer}</p>
          </details>
        ))}
      </div>
      <p className="mt-6 text-ink/70">Не нашли ответ? Спросите ассистента справа внизу или напишите нам ниже.</p>
    </section>
  );
}
