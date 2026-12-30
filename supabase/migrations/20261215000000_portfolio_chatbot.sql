-- F-013 Yuzu chatbot: schema `portfolio` inside the owner's shared personal Supabase project.
-- Applied with the SQL editor or the connector's execute_sql after the owner's go; never with
-- `supabase db push` or apply_migration, so the host project's migration history stays untouched (ADR-0011).
-- Access model: tables are unreachable through the API (RLS on, no policies, no grants); the portfolio
-- server calls the security definer functions below with the publishable key plus PORTFOLIO_DB_TOKEN,
-- and every function checks the token's SHA-256 before doing anything.

begin;

create schema if not exists portfolio;
revoke all on schema portfolio from public;
grant usage on schema portfolio to anon;

create table portfolio.settings (
  id boolean primary key default true check (id),
  token_sha256 text not null check (token_sha256 ~ '^[0-9a-f]{64}$'),
  updated_at timestamptz not null default now()
);

create table portfolio.chat_logs (
  id uuid primary key,
  created_at timestamptz not null default now(),
  conversation_id uuid,
  locale text not null check (locale in ('en', 'id')),
  reply_language text check (reply_language in ('en', 'id')),
  question text not null check (char_length(question) <= 600),
  answer text check (char_length(answer) <= 4000),
  status text not null check (status in ('answered', 'not_found', 'off_topic', 'refused', 'private', 'small_talk', 'fallback', 'error')),
  error_code text check (char_length(error_code) <= 40),
  source_ids text[] not null default '{}',
  retrieved_ids text[] not null default '{}',
  top_score real,
  model text check (char_length(model) <= 80),
  prompt_version text check (char_length(prompt_version) <= 40),
  latency_ms integer check (latency_ms >= 0),
  prompt_tokens integer check (prompt_tokens >= 0),
  completion_tokens integer check (completion_tokens >= 0),
  rating smallint check (rating in (-1, 1)),
  rated_at timestamptz
);
create index chat_logs_created_at_idx on portfolio.chat_logs (created_at);

-- Holds a visitor's name and email, so no column points back to chat_logs: that link would put a name on a chat the
-- visitor was told is stored with personal details masked.
create table portfolio.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message text not null check (char_length(message) between 10 and 2000),
  locale text not null check (locale in ('en', 'id')),
  consent boolean not null check (consent),
  status text not null default 'new' check (status in ('new', 'read', 'replied', 'spam'))
);
create index messages_created_at_idx on portfolio.messages (created_at);
create index messages_status_idx on portfolio.messages (status) where status = 'new';

create table portfolio.rate_limits (
  key text not null check (char_length(key) <= 200),
  window_start timestamptz not null,
  hits integer not null default 0,
  primary key (key, window_start)
);
create index rate_limits_window_start_idx on portfolio.rate_limits (window_start);

alter table portfolio.settings enable row level security;
alter table portfolio.chat_logs enable row level security;
alter table portfolio.messages enable row level security;
alter table portfolio.rate_limits enable row level security;

revoke all on all tables in schema portfolio from public, anon, authenticated;

-- Token check shared by every entry point. Raises instead of returning false so a wrong or missing
-- token can never fall through to a write.
create function portfolio.assert_token(p_token text)
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_hash text;
begin
  select token_sha256 into v_hash from portfolio.settings where id;
  if v_hash is null
     or p_token is null
     or char_length(p_token) < 32
     or encode(extensions.digest(p_token, 'sha256'), 'hex') <> v_hash then
    raise exception 'unauthorized' using errcode = '28000';
  end if;
end;
$$;

create function portfolio.log_chat(p_token text, p_entry jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform portfolio.assert_token(p_token);
  insert into portfolio.chat_logs (
    id, conversation_id, locale, reply_language, question, answer, status, error_code,
    source_ids, retrieved_ids, top_score, model, prompt_version, latency_ms,
    prompt_tokens, completion_tokens
  ) values (
    (p_entry->>'id')::uuid,
    nullif(p_entry->>'conversation_id', '')::uuid,
    p_entry->>'locale',
    p_entry->>'reply_language',
    left(p_entry->>'question', 600),
    left(p_entry->>'answer', 4000),
    p_entry->>'status',
    p_entry->>'error_code',
    coalesce(array(select jsonb_array_elements_text(p_entry->'source_ids')), '{}'),
    coalesce(array(select jsonb_array_elements_text(p_entry->'retrieved_ids')), '{}'),
    (p_entry->>'top_score')::real,
    p_entry->>'model',
    p_entry->>'prompt_version',
    (p_entry->>'latency_ms')::integer,
    (p_entry->>'prompt_tokens')::integer,
    (p_entry->>'completion_tokens')::integer
  )
  on conflict (id) do nothing;
end;
$$;

-- Rating only within 24 hours of the answer, so an old log id cannot be replayed to skew feedback.
create function portfolio.record_feedback(p_token text, p_log_id uuid, p_rating smallint)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  perform portfolio.assert_token(p_token);
  if p_rating not in (-1, 1) then
    raise exception 'invalid rating' using errcode = '22023';
  end if;
  update portfolio.chat_logs
     set rating = p_rating, rated_at = now()
   where id = p_log_id
     and created_at > now() - interval '24 hours';
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;

create function portfolio.submit_message(
  p_token text,
  p_name text,
  p_email text,
  p_message text,
  p_locale text,
  p_consent boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform portfolio.assert_token(p_token);
  insert into portfolio.messages (name, email, message, locale, consent)
  values (p_name, lower(p_email), p_message, p_locale, p_consent)
  returning id into v_id;
  return v_id;
end;
$$;

-- Fixed-window counters for several rules in one round trip. p_rules is a JSON array of
-- {"key": text, "window_seconds": int, "limit": int}, and its order matters: rules are counted one by one and the
-- first one over its limit ends the call, so later rules are not touched. The caller puts the client's own rules
-- before the ones all visitors share; a client that is already blocked can then never use up the shared quota.
-- The result lists the rules that were counted, the blocking one last.
create function portfolio.hit_rate_limits(p_token text, p_rules jsonb)
returns table (key text, hits integer, limit_value integer, retry_after_seconds integer, blocked boolean)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_rule jsonb;
  v_key text;
  v_window integer;
  v_limit integer;
  v_start timestamptz;
  v_hits integer;
begin
  perform portfolio.assert_token(p_token);
  if jsonb_typeof(p_rules) <> 'array' or jsonb_array_length(p_rules) > 6 then
    raise exception 'invalid rules' using errcode = '22023';
  end if;
  for v_rule in select * from jsonb_array_elements(p_rules) loop
    v_key := v_rule->>'key';
    v_window := (v_rule->>'window_seconds')::integer;
    v_limit := (v_rule->>'limit')::integer;
    if v_key is null or v_window not between 1 and 86400 or v_limit < 1 then
      raise exception 'invalid rule' using errcode = '22023';
    end if;
    v_start := to_timestamp(floor(extract(epoch from now()) / v_window) * v_window);
    insert into portfolio.rate_limits as r (key, window_start, hits)
    values (v_key, v_start, 1)
    on conflict on constraint rate_limits_pkey do update set hits = r.hits + 1
    returning r.hits into v_hits;
    key := v_key;
    hits := v_hits;
    limit_value := v_limit;
    retry_after_seconds := greatest(1, ceil(extract(epoch from (v_start + make_interval(secs => v_window) - now())))::integer);
    blocked := v_hits > v_limit;
    return next;
    if v_hits > v_limit then
      return;
    end if;
  end loop;
end;
$$;

create function portfolio.daily_maintenance(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_logs integer;
  v_messages integer;
  v_limits integer;
begin
  perform portfolio.assert_token(p_token);
  delete from portfolio.chat_logs where created_at < now() - interval '90 days';
  get diagnostics v_logs = row_count;
  delete from portfolio.messages where created_at < now() - interval '12 months';
  get diagnostics v_messages = row_count;
  delete from portfolio.rate_limits where window_start < now() - interval '2 days';
  get diagnostics v_limits = row_count;
  return jsonb_build_object('chat_logs', v_logs, 'messages', v_messages, 'rate_limits', v_limits);
end;
$$;

-- Postgres lets PUBLIC execute every new function. A default-privileges revoke limited to this schema cannot take
-- that away (it only undoes grants made per schema), and a global one would change the host project. So each
-- function is revoked by name, and any function added to this schema later needs its own line here.
revoke all on function portfolio.assert_token(text) from public, anon, authenticated;
revoke all on function portfolio.log_chat(text, jsonb) from public, anon, authenticated;
revoke all on function portfolio.record_feedback(text, uuid, smallint) from public, anon, authenticated;
revoke all on function portfolio.submit_message(text, text, text, text, text, boolean) from public, anon, authenticated;
revoke all on function portfolio.hit_rate_limits(text, jsonb) from public, anon, authenticated;
revoke all on function portfolio.daily_maintenance(text) from public, anon, authenticated;

grant execute on function portfolio.log_chat(text, jsonb) to anon;
grant execute on function portfolio.record_feedback(text, uuid, smallint) to anon;
grant execute on function portfolio.submit_message(text, text, text, text, text, boolean) to anon;
grant execute on function portfolio.hit_rate_limits(text, jsonb) to anon;
grant execute on function portfolio.daily_maintenance(text) to anon;

commit;
