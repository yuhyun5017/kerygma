create table if not exists public.manna (
    id text primary key,
    user_id text not null,
    question text not null,
    answer text not null,
    model text,
    created_at timestamptz default now()
);

notify pgrst, 'reload schema';
