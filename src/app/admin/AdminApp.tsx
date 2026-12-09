"use client";
import { useCallback, useEffect, useState } from "react";
import { formatPhone, formatUzs } from "@/lib/format";
import type { MenuCategory, SiteContent } from "@/lib/content";
import type { ChatMessage, Feedback, Qa } from "@/lib/db/types";

type Data = {
  content: SiteContent;
  menu: (MenuCategory & { items: (MenuCategory["items"][number] & { available?: boolean })[] })[];
  qa: Qa[];
  messages: ChatMessage[];
  feedback: Feedback[];
};
type Tab = "content" | "menu" | "qa" | "messages" | "feedback";
const tabs: [Tab, string][] = [
  ["content", "Контент"],
  ["menu", "Меню"],
  ["qa", "Вопросы и ответы"],
  ["messages", "Сообщения чата"],
  ["feedback", "Обратная связь"],
];

const inp = "w-full rounded-lg border border-ink/25 bg-white px-3 py-2 outline-none focus:border-turquoise";
const btn = "rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-milk hover:bg-ink-soft disabled:opacity-50";
const btnGhost = "rounded-lg border border-ink/25 px-3 py-1.5 text-sm font-semibold hover:bg-ink/5";
const btnDanger = "rounded-lg border border-[#a33a1d]/40 px-3 py-1.5 text-sm font-semibold text-[#a33a1d] hover:bg-[#a33a1d]/10";

async function act(body: unknown): Promise<string | null> {
  const r = await fetch("/api/admin/action", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (r.ok) return null;
  const j = await r.json().catch(() => ({}));
  return (j.details as string[])?.join("; ") || "Ошибка сохранения";
}

export default function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [data, setData] = useState<Data | null>(null);
  const [tab, setTab] = useState<Tab>("content");
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/data");
    if (r.status === 401) return setAuthed(false);
    setData(await r.json());
    setAuthed(true);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const run = useCallback(
    async (body: unknown, ok = "Сохранено") => {
      const err = await act(body);
      setToast(err ?? ok);
      setTimeout(() => setToast(""), 2500);
      if (!err) await load();
      return !err;
    },
    [load],
  );

  if (authed === null) return <p className="p-8">Загрузка…</p>;
  if (!authed) return <Login onDone={load} />;
  if (!data) return null;
  const newFb = data.feedback.filter((f) => f.status === "new").length;

  return (
    <div className="min-h-screen bg-milk">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-ink px-5 py-4 text-milk">
        <h1 className="font-display text-lg font-bold">Админка AMBER COFFEE</h1>
        <div className="flex gap-3">
          <a href="/" target="_blank" className={`${btnGhost} border-milk/40`}>
            Открыть сайт
          </a>
          <button
            className={`${btnGhost} border-milk/40`}
            onClick={async () => {
              await fetch("/api/admin/logout", { method: "POST" });
              setAuthed(false);
            }}
          >
            Выйти
          </button>
        </div>
      </header>
      <nav className="flex flex-wrap gap-2 border-b border-ink/10 bg-white px-5 py-3" aria-label="Разделы">
        {tabs.map(([k, l]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            aria-current={tab === k}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? "bg-saffron text-ink" : "hover:bg-ink/5"}`}
          >
            {l}
            {k === "feedback" && newFb > 0 ? ` (${newFb})` : ""}
          </button>
        ))}
      </nav>
      <main className="mx-auto max-w-4xl p-5">
        {tab === "content" && <ContentTab c={data.content} run={run} />}
        {tab === "menu" && <MenuTab menu={data.menu} run={run} />}
        {tab === "qa" && <QaTab qa={data.qa} run={run} />}
        {tab === "messages" && <MessagesTab list={data.messages} run={run} />}
        {tab === "feedback" && <FeedbackTab list={data.feedback} run={run} />}
      </main>
      {toast && (
        <p
          role="status"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-milk shadow-lg"
        >
          {toast}
        </p>
      )}
    </div>
  );
}

type Run = (b: unknown, ok?: string) => Promise<boolean>;

function Login({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  return (
    <main className="grid min-h-screen place-items-center bg-ink p-5">
      <form
        className="w-full max-w-sm rounded-3xl bg-milk p-8"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await fetch("/api/admin/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password: pw }),
          });
          if (r.ok) onDone();
          else setErr(r.status === 429 ? "Слишком много попыток. Подождите 15 минут." : "Неверный пароль");
        }}
      >
        <h1 className="font-display text-2xl font-bold">Вход в админку</h1>
        <label className="mt-6 block font-semibold">
          Пароль
          <input type="password" className={`${inp} mt-1.5`} value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
        </label>
        {err && (
          <p role="alert" className="mt-3 font-semibold text-[#a33a1d]">
            {err}
          </p>
        )}
        <button className={`${btn} mt-6 w-full py-3`}>Войти</button>
      </form>
    </main>
  );
}

function ContentTab({ c, run }: { c: SiteContent; run: Run }) {
  const [f, setF] = useState({
    name: c.name,
    heroTitle: c.heroTitle,
    heroText: c.heroText,
    story: c.story.join("\n\n"),
    address: c.address,
    phones: c.phones.map(formatPhone).join("\n"),
    days: c.hours.days,
    from: c.hours.from,
    to: c.hours.to,
    instagram: c.instagram,
  });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        run({
          type: "setContent",
          content: {
            name: f.name,
            heroTitle: f.heroTitle,
            heroText: f.heroText,
            story: f.story
              .split(/\n\s*\n/)
              .map((s) => s.trim())
              .filter(Boolean),
            address: f.address,
            phones: f.phones
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
            hours: { days: f.days, from: f.from, to: f.to },
            instagram: f.instagram,
          },
        });
      }}
    >
      <h2 className="font-display text-2xl font-bold">Контент сайта</h2>
      <label>
        Название
        <input className={inp} value={f.name} onChange={set("name")} />
      </label>
      <label>
        Заголовок на главной
        <input className={inp} value={f.heroTitle} onChange={set("heroTitle")} />
      </label>
      <label>
        Подзаголовок
        <textarea className={inp} rows={3} value={f.heroText} onChange={set("heroText")} />
      </label>
      <label>
        История (абзацы через пустую строку)
        <textarea className={inp} rows={8} value={f.story} onChange={set("story")} />
      </label>
      <label>
        Адрес
        <input className={inp} value={f.address} onChange={set("address")} />
      </label>
      <label>
        Телефоны (по одному в строке)
        <textarea className={inp} rows={2} value={f.phones} onChange={set("phones")} />
      </label>
      <div className="grid grid-cols-3 gap-3">
        <label>
          Дни
          <input className={inp} value={f.days} onChange={set("days")} />
        </label>
        <label>
          Открытие
          <input className={inp} value={f.from} onChange={set("from")} placeholder="08:00" />
        </label>
        <label>
          Закрытие
          <input className={inp} value={f.to} onChange={set("to")} placeholder="23:00" />
        </label>
      </div>
      <label>
        Instagram (без @)
        <input className={inp} value={f.instagram} onChange={set("instagram")} />
      </label>
      <button className={`${btn} justify-self-start`}>Сохранить</button>
    </form>
  );
}

function MenuTab({ menu, run }: { menu: Data["menu"]; run: Run }) {
  const [newCat, setNewCat] = useState("");
  return (
    <div className="space-y-8">
      <h2 className="font-display text-2xl font-bold">Меню</h2>
      {menu.map((cat) => (
        <CategoryBox key={cat.id} cat={cat} run={run} />
      ))}
      <form
        className="flex gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await run({ type: "saveCategory", name: newCat })) setNewCat("");
        }}
      >
        <input
          className={inp}
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          placeholder="Новая категория"
          aria-label="Новая категория"
        />
        <button className={btn}>Добавить категорию</button>
      </form>
    </div>
  );
}

function CategoryBox({ cat, run }: { cat: Data["menu"][number]; run: Run }) {
  const [name, setName] = useState(cat.name);
  const [n, setN] = useState({ name: "", description: "", price: "" });
  return (
    <section className="rounded-2xl border border-ink/15 bg-white p-4">
      <div className="flex gap-2">
        <input className={`${inp} font-semibold`} value={name} onChange={(e) => setName(e.target.value)} aria-label="Название категории" />
        <button className={btnGhost} onClick={() => run({ type: "saveCategory", id: cat.id, name })}>
          Сохранить
        </button>
        <button
          className={btnDanger}
          onClick={() => confirm(`Удалить «${cat.name}» вместе с позициями?`) && run({ type: "deleteCategory", id: cat.id }, "Удалено")}
        >
          Удалить
        </button>
      </div>
      <ul className="mt-4 space-y-3">
        {cat.items.map((it) => (
          <ItemRow key={it.id} item={it} catId={cat.id} run={run} />
        ))}
      </ul>
      <form
        className="mt-4 grid gap-2 border-t border-ink/10 pt-4 sm:grid-cols-[1fr_1.4fr_9rem_auto]"
        onSubmit={async (e) => {
          e.preventDefault();
          if (
            await run({
              type: "saveItem",
              categoryId: cat.id,
              name: n.name,
              description: n.description,
              priceUzs: Number(n.price.replace(/\D/g, "")),
            })
          )
            setN({ name: "", description: "", price: "" });
        }}
      >
        <input
          className={inp}
          placeholder="Название"
          aria-label="Название позиции"
          value={n.name}
          onChange={(e) => setN({ ...n, name: e.target.value })}
        />
        <input
          className={inp}
          placeholder="Описание"
          aria-label="Описание"
          value={n.description}
          onChange={(e) => setN({ ...n, description: e.target.value })}
        />
        <input
          className={inp}
          placeholder="Цена, сум"
          aria-label="Цена в сумах"
          inputMode="numeric"
          value={n.price}
          onChange={(e) => setN({ ...n, price: e.target.value })}
        />
        <button className={btn}>Добавить</button>
      </form>
    </section>
  );
}

function ItemRow({ item, catId, run }: { item: Data["menu"][number]["items"][number]; catId: number; run: Run }) {
  const [f, setF] = useState({
    name: item.name,
    description: item.description,
    price: String(item.priceUzs),
    popular: !!item.popular,
    available: item.available !== false,
  });
  return (
    <li className="grid items-center gap-2 sm:grid-cols-[1fr_1.4fr_9rem_auto]">
      <input className={inp} aria-label={`Название: ${item.name}`} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <input
        className={inp}
        aria-label={`Описание: ${item.name}`}
        value={f.description}
        onChange={(e) => setF({ ...f, description: e.target.value })}
      />
      <input
        className={inp}
        aria-label={`Цена: ${item.name}`}
        inputMode="numeric"
        value={f.price}
        onChange={(e) => setF({ ...f, price: e.target.value })}
      />
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1 text-xs">
          <input type="checkbox" checked={f.popular} onChange={(e) => setF({ ...f, popular: e.target.checked })} />
          хит
        </label>
        <label className="flex items-center gap-1 text-xs">
          <input type="checkbox" checked={f.available} onChange={(e) => setF({ ...f, available: e.target.checked })} />в меню
        </label>
        <button
          className={btnGhost}
          onClick={() =>
            run({
              type: "saveItem",
              id: item.id,
              categoryId: catId,
              name: f.name,
              description: f.description,
              priceUzs: Number(f.price.replace(/\D/g, "")),
              popular: f.popular,
              available: f.available,
            })
          }
        >
          Сохранить
        </button>
        <button
          className={btnDanger}
          aria-label={`Удалить ${item.name}`}
          onClick={() => confirm(`Удалить «${item.name}»?`) && run({ type: "deleteItem", id: item.id }, "Удалено")}
        >
          ✕
        </button>
        <span className="text-xs text-ink/60">{formatUzs(Number(f.price.replace(/\D/g, "")) || 0)}</span>
      </div>
    </li>
  );
}

function QaTab({ qa, run }: { qa: Qa[]; run: Run }) {
  const [q, setQ] = useState(""),
    [a, setA] = useState(""),
    [k, setK] = useState("");
  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Вопросы и ответы</h2>
      <p className="text-ink/70">
        Ассистент сначала ищет ответ здесь. Если не нашёл, отвечает ИИ и сохраняет пару с пометкой «агент». Проверьте такие ответы и
        поправьте. Ключевые слова и теги помогают найти ответ, когда вопрос задан иначе: перечислите их через запятую, например «wi-fi,
        вайфай, интернет».
      </p>
      <form
        className="grid gap-2 rounded-2xl border border-ink/15 bg-white p-4"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await run({ type: "saveQa", question: q, answer: a, keywords: splitKeywords(k) })) {
            setQ("");
            setA("");
            setK("");
          }
        }}
      >
        <input className={inp} placeholder="Вопрос" aria-label="Новый вопрос" value={q} onChange={(e) => setQ(e.target.value)} />
        <textarea className={inp} rows={2} placeholder="Ответ" aria-label="Новый ответ" value={a} onChange={(e) => setA(e.target.value)} />
        <input
          className={inp}
          placeholder="Ключевые слова через запятую (необязательно)"
          aria-label="Новые ключевые слова"
          value={k}
          onChange={(e) => setK(e.target.value)}
        />
        <button className={`${btn} justify-self-start`}>Добавить пару</button>
      </form>
      <ul className="space-y-3">
        {qa.map((x) => (
          <QaRow key={x.id} x={x} run={run} />
        ))}
      </ul>
    </div>
  );
}
const splitKeywords = (s: string) =>
  s
    .split(/[,;]/)
    .map((t) => t.trim())
    .filter(Boolean);

function QaRow({ x, run }: { x: Qa; run: Run }) {
  const [q, setQ] = useState(x.question),
    [a, setA] = useState(x.answer),
    [k, setK] = useState((x.keywords ?? []).join(", "));
  return (
    <li className="grid gap-2 rounded-2xl border border-ink/15 bg-white p-4">
      <div className="flex items-center justify-between text-xs text-ink/60">
        <span className={`rounded-full px-2.5 py-0.5 font-semibold ${x.source === "agent" ? "bg-saffron/40" : "bg-turquoise/20"}`}>
          {x.source === "agent" ? "ответил агент" : "из админки"}
        </span>
        <span>показано: {x.hits}</span>
      </div>
      <input className={inp} aria-label="Вопрос" value={q} onChange={(e) => setQ(e.target.value)} />
      <textarea className={inp} rows={2} aria-label="Ответ" value={a} onChange={(e) => setA(e.target.value)} />
      <input
        className={inp}
        placeholder="Ключевые слова через запятую"
        aria-label="Ключевые слова"
        value={k}
        onChange={(e) => setK(e.target.value)}
      />
      <div className="flex gap-2">
        <button className={btnGhost} onClick={() => run({ type: "saveQa", id: x.id, question: q, answer: a, keywords: splitKeywords(k) })}>
          Сохранить
        </button>
        <button className={btnDanger} onClick={() => confirm("Удалить пару?") && run({ type: "deleteQa", id: x.id }, "Удалено")}>
          Удалить
        </button>
      </div>
    </li>
  );
}

function MessagesTab({ list, run }: { list: ChatMessage[]; run: Run }) {
  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-bold">Сообщения чата</h2>
      {list.length === 0 && <p className="text-ink/70">Пока никто не писал ассистенту.</p>}
      <ul className="space-y-3">
        {list.map((m) => (
          <MsgRow key={m.id} m={m} run={run} />
        ))}
      </ul>
    </div>
  );
}
function MsgRow({ m, run }: { m: ChatMessage; run: Run }) {
  const [t, setT] = useState(m.text);
  return (
    <li
      className={`grid gap-2 rounded-2xl border p-4 ${m.role === "user" ? "border-ink/15 bg-white" : "border-turquoise/30 bg-turquoise/10"}`}
    >
      <div className="flex justify-between text-xs text-ink/60">
        <span className="font-semibold">
          {m.role === "user" ? "Гость" : "Ассистент"} · {m.sessionId.slice(0, 6)}
        </span>
        <time>{new Date(m.createdAt).toLocaleString("ru-RU", { timeZone: "Asia/Tashkent" })}</time>
      </div>
      <textarea className={inp} rows={2} aria-label="Текст сообщения" value={t} onChange={(e) => setT(e.target.value)} />
      <div className="flex gap-2">
        <button className={btnGhost} disabled={t === m.text} onClick={() => run({ type: "updateMessage", id: m.id, text: t })}>
          Сохранить
        </button>
        <button className={btnDanger} onClick={() => confirm("Удалить сообщение?") && run({ type: "deleteMessage", id: m.id }, "Удалено")}>
          Удалить
        </button>
      </div>
    </li>
  );
}

function FeedbackTab({ list, run }: { list: Feedback[]; run: Run }) {
  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-bold">Обратная связь</h2>
      {list.length === 0 && <p className="text-ink/70">Сообщений с формы пока нет.</p>}
      <ul className="space-y-3">
        {list.map((f) => (
          <li key={f.id} className={`rounded-2xl border bg-white p-4 ${f.status === "new" ? "border-saffron" : "border-ink/15"}`}>
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <span className="font-semibold">
                {f.name || "Без имени"}
                {f.phone && ` · ${formatPhone(f.phone)}`}
                {f.tgUser && ` · ${f.tgUser}`}
              </span>
              <time className="text-ink/60">{new Date(f.createdAt).toLocaleString("ru-RU", { timeZone: "Asia/Tashkent" })}</time>
            </div>
            <p className="mt-2 whitespace-pre-wrap">{f.message}</p>
            <div className="mt-3 flex gap-2">
              <button
                className={btnGhost}
                onClick={() => run({ type: "setFeedbackStatus", id: f.id, status: f.status === "new" ? "read" : "new" })}
              >
                {f.status === "new" ? "Отметить прочитанным" : "Вернуть в новые"}
              </button>
              <button
                className={btnDanger}
                onClick={() => confirm("Удалить сообщение?") && run({ type: "deleteFeedback", id: f.id }, "Удалено")}
              >
                Удалить
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
