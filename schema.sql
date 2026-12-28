create table workspaces(user_id uuid primary key references auth.users on delete cascade, data jsonb not null, form_key uuid not null unique default gen_random_uuid(), cal_key uuid not null unique default gen_random_uuid());
create table leads_in(id bigint generated always as identity primary key, user_id uuid not null references auth.users on delete cascade, name text, contact text, message text, created_at timestamptz default now());
alter table workspaces enable row level security;
alter table leads_in enable row level security;
create policy own_ws on workspaces for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy own_leads on leads_in for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
