CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS menu_categories (
  id serial PRIMARY KEY,
  name text NOT NULL,
  sort int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS menu_items (
  id serial PRIMARY KEY,
  category_id int NOT NULL REFERENCES menu_categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  price_uzs int NOT NULL CHECK (price_uzs >= 0),
  popular boolean NOT NULL DEFAULT false,
  available boolean NOT NULL DEFAULT true,
  sort int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS qa (
  id serial PRIMARY KEY,
  question text NOT NULL,
  question_norm text NOT NULL,
  answer text NOT NULL,
  source text NOT NULL CHECK (source IN ('admin','agent')),
  hits int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS qa_norm_idx ON qa (question_norm);

CREATE TABLE IF NOT EXISTS chat_messages (
  id serial PRIMARY KEY,
  session_id text NOT NULL,
  role text NOT NULL CHECK (role IN ('user','assistant')),
  text text NOT NULL,
  qa_id int REFERENCES qa(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS chat_session_idx ON chat_messages (session_id, created_at);

CREATE TABLE IF NOT EXISTS feedback (
  id serial PRIMARY KEY,
  name text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','read')),
  tg_user text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now());
