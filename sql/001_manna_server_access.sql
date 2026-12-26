-- Existing application table. Does not delete or modify existing records.
begin;
create table if not exists public.manna (
    id text primary key,
    user_id text not null,
    question text not null,
    answer text not null,
    model text,
    created_at timestamptz default now()
);
create index if not exists manna_user_created_at_idx
    on public.manna (user_id, created_at desc);
alter table public.manna enable row level security;
revoke all on table public.manna from public, anon, authenticated;
grant select, insert, update, delete on table public.manna to service_role;
notify pgrst, 'reload schema';
commit;
