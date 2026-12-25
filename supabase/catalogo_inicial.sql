-- Catálogo inicial de borradores. Ejecuta esquema.sql primero.
-- Los productos quedan ocultos hasta completar precio, existencias y publicación.

insert into public.productos (
  nombre, referencia, categoria, precio, descripcion, unidades, visible
)
values
  ('Aretes', 'DM-ARETES-001', 'aretes', 0, 'Aretes de diseño elegante y versátil, pensados para aportar un detalle especial tanto a tus días cotidianos como a ocasiones únicas.', 0, false),
  ('Topitos', 'DM-TOPITOS-001', 'aretes', 0, 'Topitos delicados y fáciles de combinar, ideales para llevar un toque sutil de brillo todos los días.', 0, false),
  ('Manilla', 'DM-MANILLA-001', 'pulseras', 0, 'Manilla de estilo delicado que complementa tu look y luce especial sola o acompañada de otras piezas.', 0, false),
  ('Cadena', 'DM-CADENA-001', 'collares', 0, 'Cadena versátil y atemporal, perfecta para lucir por sí sola o acompañar tu dije favorito.', 0, false)
on conflict (referencia) do nothing;

insert into public.fotos_producto (producto_id, url, orden)
select producto.id, imagen.url, imagen.orden
from (
  values
    ('DM-ARETES-001', 'https://dmartinezmeralda.vercel.app/catalogo/aretes-1.webp', 0),
    ('DM-ARETES-001', 'https://dmartinezmeralda.vercel.app/catalogo/aretes-2.webp', 1),
    ('DM-ARETES-001', 'https://dmartinezmeralda.vercel.app/catalogo/aretes-3.webp', 2),
    ('DM-ARETES-001', 'https://dmartinezmeralda.vercel.app/catalogo/aretes-4.webp', 3),
    ('DM-TOPITOS-001', 'https://dmartinezmeralda.vercel.app/catalogo/topitos-1.webp', 0),
    ('DM-TOPITOS-001', 'https://dmartinezmeralda.vercel.app/catalogo/topitos-2.webp', 1),
    ('DM-TOPITOS-001', 'https://dmartinezmeralda.vercel.app/catalogo/topitos-3.webp', 2),
    ('DM-MANILLA-001', 'https://dmartinezmeralda.vercel.app/catalogo/Manilla-1.webp', 0),
    ('DM-MANILLA-001', 'https://dmartinezmeralda.vercel.app/catalogo/Manilla-2.webp', 1),
    ('DM-CADENA-001', 'https://dmartinezmeralda.vercel.app/catalogo/cadena-1.webp', 0)
) as imagen(referencia, url, orden)
join public.productos as producto on producto.referencia = imagen.referencia
where not exists (
  select 1
  from public.fotos_producto as existente
  where existente.producto_id = producto.id
    and existente.url = imagen.url
);
