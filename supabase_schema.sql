-- LAC 360°: esquema inicial. Ejecutar en Supabase SQL Editor.
-- IMPORTANTE: no publiques nunca la service_role key en GitHub ni en el navegador.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  grade text,
  role text not null default 'student' check (role in ('student','teacher')),
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.allowed_grades (
  grade text primary key,
  enabled boolean not null default true
);

create table if not exists public.assessments (
  id bigint generated always as identity primary key,
  title text not null,
  grade text not null,
  instructions text,
  is_published boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.results (
  id bigint generated always as identity primary key,
  assessment_id bigint not null references public.assessments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  score numeric(5,2),
  answers jsonb,
  submitted_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.allowed_grades enable row level security;
alter table public.assessments enable row level security;
alter table public.results enable row level security;

-- Estudiante: solo puede leer su propio perfil.
create policy "student reads own profile" on public.profiles
for select to authenticated using (id = auth.uid());

-- Docente: puede administrar perfiles desde un panel protegido.
-- Para el MVP, las altas/cambios de cuentas se realizan desde Supabase Dashboard.
create policy "teacher reads profiles" on public.profiles
for select to authenticated using (
  exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'teacher')
);

-- Los grados habilitados son visibles para usuarios autenticados.
create policy "authenticated reads allowed grades" on public.allowed_grades
for select to authenticated using (true);

-- Estudiantes solo ven evaluaciones publicadas para su propio grado.
create policy "student reads published grade assessments" on public.assessments
for select to authenticated using (
  is_published = true and grade = (
    select p.grade from public.profiles p where p.id = auth.uid() and p.enabled = true
  )
);

-- Estudiante solo consulta e inserta sus propios resultados.
create policy "student reads own results" on public.results
for select to authenticated using (student_id = auth.uid());

create policy "student inserts own results" on public.results
for insert to authenticated with check (student_id = auth.uid());

-- Recomendación: crear el primer docente desde Authentication > Users y luego
-- insertar su perfil manualmente en public.profiles con role='teacher'.
-- Crear usuarios de estudiantes desde Authentication > Users (desactivar
-- registro público). Insertar para cada uno id, nombre, grado y role='student'.
