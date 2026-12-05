"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { formatPhone, isValidUzPhone } from "@/lib/format";
import { getInitData } from "./TelegramInit";

export default function Feedback() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (message.trim().length < 3) return setError("Напишите хотя бы пару слов.");
    if (phone && !isValidUzPhone(phone)) return setError("Номер должен быть в формате +998 90 123 45 67.");
    setError("");
    setState("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, message, website: trap, initData: getInitData() || undefined }),
      });
      if (!res.ok) throw new Error();
      setState("done");
      setName("");
      setPhone("");
      setMessage("");
    } catch {
      setState("error");
      setError("Не получилось отправить. Позвоните нам или попробуйте ещё раз.");
    }
  }

  const field =
    "mt-1.5 w-full rounded-none border border-ink/25 bg-white px-4 py-3 outline-none transition-shadow focus:border-turquoise focus:shadow-[0_0_0_3px_rgb(43_163_160/0.3)]";

  return (
    <section id="feedback" aria-labelledby="feedback-title" className="mx-auto max-w-3xl scroll-mt-16 px-5 py-24">
      <h2 id="feedback-title" className="text-[clamp(2rem,5vw,3.4rem)] font-bold">
        Расскажите, как всё прошло
      </h2>
      <p className="mt-3 text-ink/75">Отзыв, идея или вопрос. Сообщение сразу попадает к управляющему.</p>
      <AnimatePresence mode="wait">
        {state === "done" ? (
          <motion.p
            key="ok"
            role="status"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-10 bg-turquoise/15 p-6 text-lg font-semibold"
          >
            Спасибо, сообщение отправлено. Если оставили номер, мы перезвоним.
          </motion.p>
        ) : (
          <motion.form key="form" onSubmit={submit} className="mt-10 grid gap-5" noValidate exit={{ opacity: 0 }}>
            <label className="block font-semibold">
              Имя
              <input className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
            </label>
            <label className="block font-semibold">
              Телефон
              <input
                className={field}
                value={phone}
                inputMode="tel"
                autoComplete="tel"
                placeholder="+998 90 123 45 67"
                onChange={(e) => setPhone(e.target.value ? formatPhone(e.target.value) : "")}
              />
            </label>
            <label className="block font-semibold">
              Сообщение
              <textarea className={field} rows={5} value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} required />
            </label>
            <input
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
              value={trap}
              onChange={(e) => setTrap(e.target.value)}
              name="website"
            />
            {error && (
              <p role="alert" className="font-semibold text-[#a33a1d]">
                {error}
              </p>
            )}
            <motion.button
              whileTap={{ scale: 0.97 }}
              disabled={state === "sending"}
              className="justify-self-start btn bg-ink px-8 py-3.5 font-semibold text-milk transition-colors hover:bg-ink-soft disabled:opacity-60"
            >
              {state === "sending" ? "Отправляем…" : "Отправить сообщение"}
            </motion.button>
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );
}
