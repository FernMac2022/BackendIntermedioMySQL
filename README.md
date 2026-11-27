# Proyecto final — Back end nivel intermedio

## Instalación local (macOS / Windows / Linux)
1. Instala Node.js 22 o posterior y MySQL 8.0.16 o posterior. Inicia MySQL.
2. Abre esta carpeta en VS Code. En una terminal ejecuta `mysql -u root -p < schema.sql` (o abre y ejecuta schema.sql en MySQL Workbench).
3. Copia `.env.example` a `.env` (`cp .env.example .env` en macOS/Linux, `Copy-Item .env.example .env` en PowerShell). Escribe las credenciales MySQL. Usa una cuenta local con permisos de lectura en Libros y lectura/inserción en Registro, o root únicamente para una prueba local.
4. Regístrate en https://ipgeolocation.io/ y copia la clave a `IPGEOLOCATION_API_KEY`. Verifica que el plan permita `/v3/ipgeo` y `/v3/timezone` por coordenadas.
5. Ejecuta `npm install`, `npm run check` y `npm start`.
6. Abre http://localhost:3000. Consulta el catálogo, busca el ID 1, consulta autores, registra la hora y consulta el historial.

## Endpoints
- GET /api/libros: todos los libros con autor.
- GET /api/libros/1: un libro.
- GET /api/autores: todos los autores.
- POST /api/horas: consulta ubicación de la IP pública del servidor local, obtiene hora por coordenadas, almacena y devuelve el registro.
- GET /api/horas: últimos 100 registros.

La ubicación IP es aproximada; si se usa VPN o se aloja el servidor remotamente puede no corresponder a la ubicación del usuario. Ejecutar localmente, como requiere la actividad. No compartas el archivo .env ni captures la clave API. Los 40 autores y 41 libros son datos ficticios de prueba; el autor 1 tiene dos libros. No se eliminan datos al ejecutar el SQL nuevamente.

## Evidencias
Ejecuta `mysql -u root -p < verificar.sql` después de registrar una hora. Obtén capturas reales de los resultados y del código en VS Code. El Word contiene una lista numerada de las capturas a insertar. Se verificó la sintaxis de JavaScript; la integración con MySQL y API no se ha ejecutado en el entorno de generación por falta de servidor y credenciales.
# BackendIntermedioMySQL
