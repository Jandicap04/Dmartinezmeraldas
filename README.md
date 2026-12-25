# D’Martínez Esmeraldas

Tienda en React + Vite con catálogo, búsqueda, categorías, fichas de producto, consultas por WhatsApp, panel privado y un simulador local de secuencias Retro Sync. Supabase es opcional para ver la colección de muestra; para publicar cambios y usar el panel hay que configurar el proyecto.

## Empezar

1. Instala Node.js 20.19+ o 22.12+.
2. Instala dependencias con `npm install`.
3. Copia `.env.example` como `.env` y agrega la URL y la clave publicable de tu proyecto Supabase:

   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=tu-clave-publicable
   ```

   La clave publicable (antes llamada `anon`) puede estar en el frontend; nunca pongas una clave `service_role` en variables `VITE_` ni la publiques.

4. En Supabase, abre **SQL Editor** y ejecuta [`supabase/esquema.sql`](./supabase/esquema.sql). Después ejecuta [`supabase/catalogo_inicial.sql`](./supabase/catalogo_inicial.sql) para cargar diez productos visibles, uno por imagen. Completa precio y existencias desde el administrador; mientras el precio esté en cero, la tienda muestra «Consultar precio» y permite preguntar por WhatsApp. Luego crea tu usuario desde **Authentication → Users**.
5. Autoriza ese usuario como administrador ejecutando en SQL Editor, con su correo real:

   ```sql
   insert into public.administradores (usuario_id)
   select id from auth.users where email = 'admin@tudominio.com'
   on conflict (usuario_id) do nothing;
   ```

   Desactiva el registro público de usuarios en Authentication. Solo los usuarios añadidos manualmente a `administradores` pueden modificar el catálogo o la configuración.

6. Arranca la aplicación con `npm run dev` y abre la dirección que muestra Vite. Entra al panel desde **Acceso administrador** o visita `/admin`. El icono ✳ de la cabecera abre `/retro-sync.html`, donde puedes simular un giro, detenerlo y comparar cada resultado real (0–36) con el sector generado. Los resultados se guardan localmente en ese dispositivo.

## Compilar

`npm run build` crea la tienda y `retro-sync.html` en `dist/`. El alojamiento debe servir `index.html` como fallback para rutas de la aplicación, incluida `/admin`, y conservar la página estática `/retro-sync.html`.

## Tablas y seguridad

El esquema define `profiles` para el trigger de creación de usuarios ya presente en Supabase (con RLS y sin acceso público), además de `productos`, `fotos_producto`, `configuracion_tienda` y `administradores`. Las políticas permiten lectura pública solo de productos visibles y escritura exclusiva de administradores. También crea el bucket público `productos`, limitado a imágenes JPG, PNG y WebP de hasta 5 MB. El SQL está en español y puede ejecutarse más de una vez.
