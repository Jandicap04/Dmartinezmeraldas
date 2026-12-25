-- Esquema inicial para D’Martínez Esmeraldas.
-- Ejecuta este archivo en el SQL Editor de tu proyecto Supabase.

-- El trigger existente de Auth crea una fila de perfil al registrar usuarios.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text
);

alter table public.profiles enable row level security;

create table if not exists public.administradores (
  usuario_id uuid primary key references auth.users (id) on delete cascade,
  creado_en timestamptz not null default now()
);

create or replace function public.es_administrador()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.administradores
    where usuario_id = (select auth.uid())
  );
$$;

revoke all on function public.es_administrador() from public;
grant execute on function public.es_administrador() to anon, authenticated;

create table if not exists public.productos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 1 and 100),
  referencia text not null unique check (char_length(referencia) between 1 and 32),
  categoria text not null check (categoria in ('anillos', 'collares', 'aretes', 'pulseras', 'dijes', 'accesorios')),
  precio numeric(12, 0) not null default 0 check (precio >= 0),
  descripcion text not null default '',
  material text not null default '',
  peso_esmeralda numeric(8, 2) not null default 0 check (peso_esmeralda >= 0),
  talla text not null default '',
  unidades integer not null default 0 check (unidades >= 0),
  destacado boolean not null default false,
  visible boolean not null default true,
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

create table if not exists public.fotos_producto (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid not null references public.productos (id) on delete cascade,
  url text not null,
  orden integer not null default 0 check (orden >= 0),
  creado_en timestamptz not null default now()
);

create index if not exists productos_catalogo_idx on public.productos (visible, categoria, creado_en desc);
create index if not exists productos_destacados_idx on public.productos (destacado) where destacado = true;
create index if not exists fotos_producto_orden_idx on public.fotos_producto (producto_id, orden);

create table if not exists public.configuracion_tienda (
  id smallint primary key default 1 check (id = 1),
  titulo_portada text not null default 'Una joya única, como tu historia.',
  descripcion_portada text not null default 'Esmeraldas colombianas y diseño atemporal. Piezas especiales para celebrar eso que te hace irrepetible.',
  tema text not null default 'claro' check (tema in ('claro', 'oscuro')),
  color_primario text not null default '#245744' check (color_primario ~ '^#[0-9A-Fa-f]{6}$'),
  color_fondo text not null default '#f8f7f2' check (color_fondo ~ '^#[0-9A-Fa-f]{6}$'),
  color_texto text not null default '#252a26' check (color_texto ~ '^#[0-9A-Fa-f]{6}$'),
  whatsapp text not null default '',
  telefono text not null default '',
  correo text not null default '',
  instagram text not null default '',
  facebook text not null default '',
  actualizado_en timestamptz not null default now()
);

insert into public.configuracion_tienda (id)
values (1)
on conflict (id) do nothing;

create or replace function public.actualizar_fecha_modificacion()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.actualizado_en = now();
  return new;
end;
$$;

drop trigger if exists productos_actualizar_fecha on public.productos;
create trigger productos_actualizar_fecha
before update on public.productos
for each row execute function public.actualizar_fecha_modificacion();

drop trigger if exists configuracion_actualizar_fecha on public.configuracion_tienda;
create trigger configuracion_actualizar_fecha
before update on public.configuracion_tienda
for each row execute function public.actualizar_fecha_modificacion();

alter table public.administradores enable row level security;
alter table public.productos enable row level security;
alter table public.fotos_producto enable row level security;
alter table public.configuracion_tienda enable row level security;

drop policy if exists "Cada administrador consulta su acceso" on public.administradores;
create policy "Cada administrador consulta su acceso"
on public.administradores for select to authenticated
using (usuario_id = (select auth.uid()));

drop policy if exists "Lectura pública de productos visibles" on public.productos;
create policy "Lectura pública de productos visibles"
on public.productos for select to anon, authenticated
using (visible or (select public.es_administrador()));

drop policy if exists "Administradores gestionan productos" on public.productos;
create policy "Administradores gestionan productos"
on public.productos for all to authenticated
using ((select public.es_administrador()))
with check ((select public.es_administrador()));

drop policy if exists "Lectura pública de fotos visibles" on public.fotos_producto;
create policy "Lectura pública de fotos visibles"
on public.fotos_producto for select to anon, authenticated
using (
  exists (
    select 1 from public.productos
    where productos.id = fotos_producto.producto_id
      and (productos.visible or (select public.es_administrador()))
  )
);

drop policy if exists "Administradores gestionan fotos" on public.fotos_producto;
create policy "Administradores gestionan fotos"
on public.fotos_producto for all to authenticated
using ((select public.es_administrador()))
with check ((select public.es_administrador()));

drop policy if exists "Lectura pública de datos de tienda" on public.configuracion_tienda;
create policy "Lectura pública de datos de tienda"
on public.configuracion_tienda for select to anon, authenticated
using (id = 1);

drop policy if exists "Administradores actualizan datos de tienda" on public.configuracion_tienda;
create policy "Administradores actualizan datos de tienda"
on public.configuracion_tienda for all to authenticated
using ((select public.es_administrador()))
with check ((select public.es_administrador()));

grant select on public.productos, public.fotos_producto, public.configuracion_tienda to anon, authenticated;
grant insert, update, delete on public.productos, public.fotos_producto, public.configuracion_tienda to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('productos', 'productos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Lectura pública de imágenes de productos" on storage.objects;
create policy "Lectura pública de imágenes de productos"
on storage.objects for select to anon, authenticated
using (bucket_id = 'productos');

drop policy if exists "Administradores suben imágenes de productos" on storage.objects;
create policy "Administradores suben imágenes de productos"
on storage.objects for insert to authenticated
with check (bucket_id = 'productos' and (select public.es_administrador()));

drop policy if exists "Administradores actualizan imágenes de productos" on storage.objects;
create policy "Administradores actualizan imágenes de productos"
on storage.objects for update to authenticated
using (bucket_id = 'productos' and (select public.es_administrador()))
with check (bucket_id = 'productos' and (select public.es_administrador()));

drop policy if exists "Administradores eliminan imágenes de productos" on storage.objects;
create policy "Administradores eliminan imágenes de productos"
on storage.objects for delete to authenticated
using (bucket_id = 'productos' and (select public.es_administrador()));

-- Después de crear el usuario desde Authentication > Users, concede acceso
-- reemplazando el correo de ejemplo y ejecutando por separado:
-- insert into public.administradores (usuario_id)
-- select id from auth.users where email = 'admin@tudominio.com'
-- on conflict (usuario_id) do nothing;
