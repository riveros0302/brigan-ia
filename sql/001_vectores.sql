-- Base vectorial del asistente. Pegar en el SQL Editor del proyecto Supabase
-- brigan-asistente-ia (NO en la base de Brigan).

create extension if not exists vector;

create table documentos (
  id          bigserial primary key,
  origen      text not null check (origen in ('producto', 'faq')),
  referencia  text not null,
  contenido   text not null,
  embedding   vector(768) not null,
  actualizado timestamptz not null default now()
);

create index on documentos using hnsw (embedding vector_cosine_ops);

-- Con RLS activo y sin políticas, nadie entra con la clave pública.
-- Solo el servidor del asistente, con la secret key.
alter table documentos enable row level security;

create or replace function buscar_documentos(consulta vector(768), cantidad int default 5)
returns table (origen text, referencia text, contenido text, similitud float)
language sql stable
set search_path = public, extensions
as $$
  select origen, referencia, contenido, 1 - (embedding <=> consulta) as similitud
  from documentos
  order by embedding <=> consulta
  limit cantidad;
$$;

-- La función solo debe poder ejecutarla el servidor.
revoke execute on function buscar_documentos(vector, int) from public, anon, authenticated;