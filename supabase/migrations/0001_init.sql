-- العلا أبرود: الجداول الأساسية
create table if not exists public.app_settings (
  key text primary key,
  value text not null
);
alter table public.app_settings enable row level security;
-- مفيش policies: الجدول ده مقفول على الكل ما عدا الـ trigger (security definer).

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  phone text,
  status text not null default 'جديد',
  answers jsonb not null default '{}'::jsonb,
  counselor_note text,
  created_by uuid references auth.users(id) default auth.uid(),
  created_by_email text default (auth.jwt() ->> 'email'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.students enable row level security;
create policy "counselors read students" on public.students for select to authenticated using (true);
create policy "counselors add students" on public.students for insert to authenticated with check (true);
create policy "counselors edit students" on public.students for update to authenticated using (true) with check (true);
create policy "counselors delete students" on public.students for delete to authenticated using (true);

create table if not exists public.major_requirements (
  major text not null,
  country text not null,
  min_pct numeric(5,2) not null check (min_pct between 0 and 100),
  plan_year text not null default '2026/2027',
  updated_by_email text default (auth.jwt() ->> 'email'),
  updated_at timestamptz not null default now(),
  primary key (major, country)
);
alter table public.major_requirements enable row level security;
create policy "counselors read reqs" on public.major_requirements for select to authenticated using (true);
create policy "counselors add reqs" on public.major_requirements for insert to authenticated with check (true);
create policy "counselors edit reqs" on public.major_requirements for update to authenticated using (true) with check (true);
create policy "counselors delete reqs" on public.major_requirements for delete to authenticated using (true);

create or replace function public.touch_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;
create trigger students_touch before update on public.students for each row execute function public.touch_updated_at();
create trigger reqs_touch before update on public.major_requirements for each row execute function public.touch_updated_at();

-- التسجيل بكود الفريق بس: أي حساب جديد لازم يبعت كود الدعوة الصح، وساعتها بيتأكد تلقائياً.
create or replace function public.check_invite() returns trigger
language plpgsql security definer set search_path = public as $$
declare code text;
begin
  select value into code from public.app_settings where key = 'invite_code';
  if code is null or coalesce(new.raw_user_meta_data ->> 'invite', '') <> code then
    raise exception 'invalid_invite_code';
  end if;
  new.email_confirmed_at := coalesce(new.email_confirmed_at, now());
  return new;
end $$;
create trigger check_invite before insert on auth.users for each row execute function public.check_invite();
revoke execute on function public.check_invite() from public, anon, authenticated;
