"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

type Msg = { id: number; role: "user" | "assistant"; text: string };
const suggestions = ["Во сколько вы открыты?", "Сколько стоит капучино?", "Есть ли овсяное молоко?"];

function sessionId(): string {
  const k = "od_session";
  let v = localStorage.getItem(k);
  if (!v) {
    v = crypto.randomUUID();
    localStorage.setItem(k, v);
  }
  return v;
}

export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 0, role: "assistant", text: "Здравствуйте! Я помогу с меню, часами работы и адресом. О чём расскажать?" },
  ]);
  const list = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [msgs, busy, open]);
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function send(text: string) {
    const t = text.trim();
    if (!t || busy) return;
    setInput("");
    setMsgs((m) => [...m, { id: Date.now(), role: "user", text: t }]);
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: t, sessionId: sessionId() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsgs((m) => [...m, { id: Date.now() + 1, role: "assistant", text: data.answer }]);
    } catch {
      setMsgs((m) => [...m, { id: Date.now() + 1, role: "assistant", text: "Не получилось ответить. Позвоните нам: +998 71 200 12 34." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Ассистент кофейни"
            initial={{ opacity: 0, y: 24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            style={{ transformOrigin: "bottom right" }}
            className="flex h-[min(34rem,calc(100svh-6.5rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl bg-milk shadow-[0_20px_60px_-12px_rgb(43_21_8/0.55)]"
          >
            <header className="flex items-center justify-between bg-ink px-5 py-4 text-milk">
              <div>
                <p className="font-display text-base font-bold">Помощник AMBER COFFEE</p>
                <p className="text-xs text-milk/70">Отвечает про меню, часы и адрес</p>
              </div>
              <button
                onClick={() => setOpen(false)}
                aria-label="Закрыть чат"
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-milk/15"
              >
                ✕
              </button>
            </header>

            <div ref={list} data-lenis-prevent className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4" aria-live="polite">
              {msgs.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <p
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-[0.95rem] leading-snug ${m.role === "user" ? "rounded-br-md bg-ink text-milk" : "rounded-bl-md bg-white text-ink shadow-sm"}`}
                  >
                    {m.text}
                  </p>
                </motion.div>
              ))}
              {busy && (
                <div className="flex gap-1.5 px-2" aria-label="Ассистент печатает">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="h-2 w-2 rounded-full bg-turquoise"
                      animate={{ y: [0, -5, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.15 }}
                    />
                  ))}
                </div>
              )}
              {msgs.length === 1 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="rounded-full border border-ink/25 px-3 py-1.5 text-sm hover:bg-saffron/40"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex gap-2 border-t border-ink/10 bg-white p-3"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                placeholder="Напишите вопрос"
                aria-label="Ваш вопрос"
                className="min-w-0 flex-1 rounded-full border border-ink/20 px-4 py-2.5 outline-none focus:border-turquoise"
              />
              <button disabled={busy || !input.trim()} className="rounded-full bg-saffron px-5 font-semibold text-ink disabled:opacity-50">
                Отправить
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Закрыть ассистента" : "Открыть ассистента"}
        aria-expanded={open}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.93 }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", delay: 1.2 }}
        className="relative grid h-16 w-16 place-items-center rounded-full bg-saffron text-ink shadow-[0_10px_30px_-6px_rgb(43_21_8/0.6)]"
      >
        {!open && <span className="absolute inset-0 animate-ping rounded-full bg-saffron/60 [animation-duration:2.6s]" aria-hidden />}
        <svg
          viewBox="0 0 32 32"
          width="30"
          height="30"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          {open ? (
            <path d="M8 8l16 16M24 8L8 24" />
          ) : (
            <>
              <path d="M5 12h18v7a7 7 0 0 1-7 7h-4a7 7 0 0 1-7-7Z" />
              <path d="M23 14h2a3 3 0 0 1 0 6h-2M11 3c-1 2 1 3 0 5M16 3c-1 2 1 3 0 5" />
            </>
          )}
        </svg>
      </motion.button>
    </div>
  );
}
