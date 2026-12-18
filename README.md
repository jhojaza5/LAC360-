# LAC 360° — proyecto inicial

## Qué incluye
- Portal público adaptable a celular.
- Página de inicio de sesión de estudiantes.
- Panel inicial del estudiante.
- Archivo SQL para preparar Supabase con perfiles, grados autorizados, evaluaciones y resultados.
- Diseño visual inicial LAC 360° en azul profundo, verde menta y naranja.

## Publicar en GitHub Pages
1. Crea un repositorio público llamado `lac360`.
2. Sube todos los archivos de esta carpeta a la raíz del repositorio.
3. En GitHub abre Settings → Pages.
4. En Build and deployment selecciona Deploy from a branch, `main` y `/ (root)`.
5. Guarda y espera la URL publicada.

## Activar cuentas privadas (Supabase)
1. Crea un proyecto en Supabase.
2. En SQL Editor ejecuta `supabase_schema.sql`.
3. En Authentication desactiva el registro público (Sign ups).
4. Crea manualmente los usuarios desde Authentication → Users.
5. Inserta su perfil correspondiente en `public.profiles`, con su grado y role `student`.
6. Copia Project URL y anon/public key en `app.js`.

## Seguridad importante
- Nunca pongas la `service_role` key en `app.js` ni en GitHub.
- La anon/public key puede estar en el frontend cuando Row Level Security (RLS) está correctamente configurado.
- Antes de usar con estudiantes reales, hay que completar y probar las políticas RLS, especialmente el acceso docente y la edición de evaluaciones.
- El panel que se entrega es una base inicial: aún no incluye creación de evaluaciones ni calificación automática.
