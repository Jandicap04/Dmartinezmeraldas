-- Catálogo inicial: un producto borrador por cada imagen.
-- Ejecuta esquema.sql primero. Completa precio y existencias antes de publicar.

insert into public.productos (
  nombre, referencia, categoria, precio, descripcion, unidades, visible
)
values
  ('Aretes Esmeralda Oval', 'DM-ARETES-001', 'aretes', 0, 'Aretes con una piedra verde ovalada en un engaste delicado, ideales para sumar un detalle de color a tu día.', 0, false),
  ('Aretes Halo', 'DM-ARETES-002', 'aretes', 0, 'Aretes de silueta geométrica con una piedra verde al centro y pequeños detalles brillantes alrededor.', 0, false),
  ('Aretes Luna', 'DM-ARETES-003', 'aretes', 0, 'Diseño curvo con una piedra verde central que aporta un toque distintivo y elegante.', 0, false),
  ('Aretes Corazón', 'DM-ARETES-004', 'aretes', 0, 'Aretes en forma de corazón con una piedra verde central y detalles luminosos en el contorno.', 0, false),
  ('Dije Pavo Real', 'DM-DIJE-001', 'dijes', 0, 'Dije con diseño de pavo real, una piedra verde al centro y detalles calados que realzan su forma.', 0, false),
  ('Topitos Flor', 'DM-TOPITOS-001', 'aretes', 0, 'Topitos con diseño floral, piedra verde central y pequeños detalles brillantes.', 0, false),
  ('Conjunto Esmeralda', 'DM-JUEGO-001', 'accesorios', 0, 'Conjunto coordinado de cadena, dije y topitos con detalles verdes y brillantes.', 0, false),
  ('Manilla Tejida', 'DM-MANILLA-001', 'pulseras', 0, 'Manilla tejida en tonos oscuros con cuentas metálicas y un detalle verde central.', 0, false),
  ('Manilla Esmeralda', 'DM-MANILLA-002', 'pulseras', 0, 'Manilla de eslabones con una piedra verde de forma geométrica como protagonista.', 0, false),
  ('Collar Medallón', 'DM-CADENA-001', 'collares', 0, 'Cadena delicada con dije redondo de piedra verde y detalles brillantes, acompañada de topitos a juego.', 0, false)
on conflict (referencia) do nothing;

insert into public.fotos_producto (producto_id, url, orden)
select producto.id, 'https://dmartinezmeralda.vercel.app/catalogo/' || imagen.archivo, 0
from (
  values
    ('DM-ARETES-001', 'aretes-1.webp'),
    ('DM-ARETES-002', 'aretes-2.webp'),
    ('DM-ARETES-003', 'aretes-3.webp'),
    ('DM-ARETES-004', 'aretes-4.webp'),
    ('DM-DIJE-001', 'topitos-1.webp'),
    ('DM-TOPITOS-001', 'topitos-2.webp'),
    ('DM-JUEGO-001', 'topitos-3.webp'),
    ('DM-MANILLA-001', 'Manilla-1.webp'),
    ('DM-MANILLA-002', 'Manilla-2.webp'),
    ('DM-CADENA-001', 'cadena-1.webp')
) as imagen(referencia, archivo)
join public.productos as producto on producto.referencia = imagen.referencia
where not exists (
  select 1
  from public.fotos_producto as existente
  where existente.producto_id = producto.id
);
