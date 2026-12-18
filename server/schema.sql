-- PostgreSQL 13+
create table players (
  id uuid primary key default gen_random_uuid(),
  auth_subject text not null unique,          -- id do provedor de login
  nickname text not null unique check (char_length(nickname) between 3 and 20),
  ranking_opt_in_at timestamptz,
  terms_version text not null,
  shadow_banned boolean not null default false,
  created_at timestamptz not null default now()
);
create table events (
  id bigint generated always as identity primary key,
  player_id uuid not null references players(id) on delete cascade,
  client_event_id uuid not null,              -- evita reenvio duplicado
  type text not null check (type in ('task_created','task_completed','pomodoro_started','pomodoro_finished')),
  task_id text,
  title_hash text,                            -- HMAC do título normalizado; o texto não é guardado
  difficulty text check (difficulty in ('facil','media','dificil','epica')),
  at timestamptz not null default now(),      -- sempre o relógio do servidor
  unique (player_id, client_event_id)
);
create index on events (player_id, at);
create function no_update() returns trigger language plpgsql as
$$ begin raise exception 'o log não pode ser alterado'; end $$;
create trigger events_no_update before update on events for each row execute function no_update();
