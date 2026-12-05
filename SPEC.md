# SPEC — техническая спецификация

## Стек
Next.js (App Router, TypeScript) · Tailwind CSS · GSAP (ScrollTrigger, hero-таймлайн) · motion (интерактив: чат, табы, модалки) · Neon Postgres (`@neondatabase/serverless`, `neonctl`) · Gemini / Groq через REST · Telegram Bot API · Playwright · ESLint · Prettier.

## Дизайн-система (frontend-design)
- Палитра (v2, «янтарь»): Умбр #2B1508, Янтарь #F4A21B, Мёд #FFD27A, Пар #EAF0EF, Глазурь #0F6B6B.
- Шрифты: Geologica 800 (заголовки), Onest (текст) — оба с кириллицей.
- Одна «громкая» точка: видео в арке (форма портала), отрендеренное в Remotion: стакан наполняется янтарным кофе. Остальное спокойно.
- Видео: `video/` (Remotion, композиция AmberPour 1080x1350, 30 fps, 6 с) → `public/video/amber-pour.mp4` + постер. Рендер: `cd video && npx remotion render AmberPour out/amber-pour.mp4 --crf=28`. Навык: `.claude/skills/remotion-best-practices`.
- Плавный скролл Lenis (выключен при reduced motion), синхронизирован с ScrollTrigger.
- Без шаблонов: нет кремово-терракотовой схемы, нет eyebrow в КАПСЕ над каждым заголовком, нет одинаковых карточек с тенью.
- Тексты проверяются навыком `unslop`.

## Структура
```
src/app/(site)/page.tsx          сайт
src/app/admin/...                админка
src/app/api/chat/route.ts        ассистент
src/app/api/feedback/route.ts    обратная связь
src/app/api/admin/*              CRUD (под сессией)
src/lib/db.ts                    Neon + dev-фолбэк (JSON)
src/lib/format.ts                сумы, телефоны
src/lib/ai.ts                    Gemini/Groq
src/lib/telegram.ts              бот + initData
db/migrations/*.sql              схема
scripts/migrate.ts               применение миграций
```

## Схема БД
- `settings(key pk, value jsonb)` — тексты hero, история, контакты, часы.
- `menu_categories(id, name, sort)`
- `menu_items(id, category_id fk, name, description, price_uzs int, image, available bool, sort)`
- `qa(id, question, question_norm, answer, source 'admin'|'agent', hits int, created_at, updated_at)` + индекс pg_trgm.
- `chat_messages(id, session_id, role 'user'|'assistant', text, qa_id, created_at)`
- `feedback(id, name, phone, message, status 'new'|'read', tg_user, created_at)`

## Логика ассистента (`POST /api/chat`)
1. Нормализация вопроса (нижний регистр, без пунктуации).
2. Поиск в `qa`: точное совпадение, затем `similarity() ≥ 0.45` (pg_trgm). Найдено → вернуть ответ, `hits++`.
3. Иначе → LLM. Системный промпт: роль, правила, актуальные меню/часы/контакты из БД. Ответ только о кофейне; при незнании — предложить позвонить.
4. Ответ вернуть пользователю и записать `qa(source='agent')`.
5. Оба сообщения пишутся в `chat_messages`.
6. Провайдер: `AI_PROVIDER=gemini|groq`, при ошибке — фолбэк на другой.

## Админка
Вход: `ADMIN_PASSWORD`, подписанная HMAC cookie (httpOnly, sameSite=lax, 7 дней). Разделы: Контент, Меню, Вопросы и ответы, Сообщения (правка/удаление), Обратная связь.

## Форматы
- Цена: `Intl.NumberFormat('ru-RU')` + «сум» → `28 000 сум`.
- Телефон: хранится как цифры `998901234567`, показывается `+998 90 123 45 67`, ввод маска.

## Telegram
- Бот: `/start` с кнопкой WebApp (`NEXT_PUBLIC_SITE_URL`).
- Mini App: `telegram-web-app.js`, `Telegram.WebApp.ready()/expand()`, тема из `themeParams`, safe-area, проверка `initData` HMAC на сервере.
- Форма обратной связи → БД → `sendMessage` в `TELEGRAM_ADMIN_CHAT_ID`.
- Webhook: `/api/telegram/webhook`.

## Окружение (`.env.example`)
`DATABASE_URL, ADMIN_PASSWORD, SESSION_SECRET, AI_PROVIDER, GEMINI_API_KEY, GEMINI_MODEL, GROQ_API_KEY, GROQ_MODEL, TELEGRAM_BOT_TOKEN, TELEGRAM_ADMIN_CHAT_ID, TELEGRAM_WEBHOOK_SECRET, NEXT_PUBLIC_SITE_URL`

## Работа с Neon
`neonctl auth` → `neonctl projects create` → `neonctl connection-string` → `npm run db:migrate`. Ветки для тестов через `neonctl branches create`.

## Тестирование
Playwright e2e: сайт, чат (ответ из базы и от агента с моком LLM), админка (вход, правка цены, удаление сообщения), форма обратной связи, мобильный вьюпорт. Плюс lint, typecheck, build.

## Hero и анимации (v3)
- Hero: видео `public/video/hero.mp4` (1080x1920, исходник скачан yt-dlp в `media/`, не в git) на весь экран, закреплено через CSS sticky (трек 230svh), при скролле GSAP ScrollTrigger scrub: zoom 1→1.45, затемнение, уход заголовка. При reduced motion: без закрепления, видео на паузе, постер.
- Шейдерный градиент (WebGL, половинное разрешение) в блоке «О нас»; под ним всегда статический CSS-градиент. Фолбэк: reduced motion, ≤2 ядер CPU, deviceMemory ≤2, saveData, нет WebGL, потеря контекста.
- Переходы между страницами: RouteCurtain (янтарная шторка, перехват внутренних ссылок). Отдельная страница `/menu` с JSON-LD Menu.
- Ролик в «О нас»: Remotion AmberPour (210 кадров, 30 fps): эспрессо-машина, струя, всплеск, крема, пар, название.
