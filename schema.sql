create table public.trips (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 title text not null check(length(trim(title)) between 1 and 100),
 place text not null check(length(trim(place)) between 1 and 60),
 note text not null check(length(trim(note)) between 1 and 2000),
 photo text not null default '', favorite boolean not null default false, traveled date not null,
 created_at timestamptz not null default now()
);
alter table public.trips enable row level security;
grant select,insert,update,delete on public.trips to authenticated;
create policy own_trips on public.trips for all to authenticated
using(owner = auth.uid()) with check(owner = auth.uid());
