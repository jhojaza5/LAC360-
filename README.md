# EDUFÍSICA LAC 360° — portada institucional

Esta versión conserva el proyecto web inicial y actualiza la portada con la identidad gráfica LAC 360° suministrada por el docente.

## Archivos
- `index.html`: portada y secciones públicas de referencia.
- `styles.css`: diseño adaptable a celulares, tabletas y computadores.
- `logo-lac360.png`: logo original suministrado para la plataforma.
- `login.html`, `panel.html`, `app.js`: base inicial del acceso privado.
- `supabase_schema.sql`: esquema inicial de base de datos; requiere revisión y pruebas de seguridad antes de usar con estudiantes.

## Importante
Los accesos de grados, periodos y algunos módulos son todavía estructura visual. No todos están conectados a páginas o bases de datos. El inicio de sesión tampoco debe considerarse listo para estudiantes reales hasta configurar Supabase y probar las políticas RLS.

## Publicación
Sube el contenido de esta carpeta a la raíz del repositorio `LAC360-`. Conserva una copia de los archivos anteriores antes de reemplazarlos. Después, activa GitHub Pages desde Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

No publiques claves privadas. La clave `service_role` de Supabase nunca debe incluirse en archivos del sitio.
