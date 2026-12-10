# Vita Guia

Sistema web independiente para compartir informacion de productos con clientes mediante enlaces temporales.

## Funciones

- El superadministrador crea el equipo, revisa publicaciones y define planes para asesores.
- Cada plan controla costo, clientes con enlace vigente y duracion maxima por enlace.
- Los profesionales suben borradores, figuran como contacto y consultan toda la biblioteca publicada.
- Los asesores consultan la misma biblioteca y generan enlaces dentro del cupo de su suscripcion.
- Los clientes visualizan y preguntan solamente mediante su enlace temporal.
- Una apertura cuenta por sesion; el cliente puede seguir navegando y usar el chat durante esa sesion.
- Cada contenido se clasifica por formato y por tema: Salud, Negocios o Mixto.
- La guia y el asistente pueden filtrarse por tema; Mixto participa tanto en Salud como en Negocios.
- El asistente busca exclusivamente en el contenido publicado en MariaDB.
- PDF, imagenes y videos se guardan en almacenamiento privado; YouTube y otros sitios se registran como enlaces.
- Los PDF se extraen por pagina con Python y pypdf, sin servicios de IA ni consumo de tokens.
- Las imagenes y videos usan una descripcion o transcripcion manual para alimentar la busqueda.
- El chat es extractivo: devuelve fragmentos aprobados con nombre de fuente y pagina.
- Incluye una API REST `/api/v1` compartida por Android e iOS con sesiones Bearer por instalacion.
- No requiere Node.js, Vite, OpenAI ni Cloudflare para funcionar.

## Aplicaciones moviles

El contrato, los ejemplos de Retrofit y las reglas de seguridad estan en `docs/mobile-api-v1.md`. La especificacion OpenAPI esta en `docs/openapi-v1.yaml`. En el emulador Android usa `http://10.0.2.2:8082/api/v1/`; en produccion usa HTTPS.

## Requisitos

- PHP 8.2 o posterior.
- MariaDB 10.5 o posterior.
- Composer.
- Extensiones PHP habituales de Laravel: PDO MySQL, mbstring, OpenSSL, tokenizer, XML, ctype, JSON y fileinfo.
- Python 3 con pypdf para extraer PDF. Configura PDF_EXTRACTOR_PYTHON si el ejecutable no esta en PATH.
- Nginx o Apache.

## Instalacion local con XAMPP

**Forma rapida (Windows, Laragon o XAMPP):** pulsa "Start All" en Laragon (o enciende MySQL en XAMPP) y haz doble clic en `iniciar-local.cmd`. Crea la base, instala dependencias, prepara las tablas y abre http://127.0.0.1:8000.

Forma manual:

1. Crea la base de datos vita_guia_laravel con charset utf8mb4.
2. Copia .env.example como .env y configura MariaDB, APP_URL, ADMIN_EMAIL y ADMIN_PASSWORD.
3. Ejecuta:

    composer install
    php artisan key:generate
    php artisan migrate --seed
    php artisan storage:link
    php artisan serve

Los estilos y el JavaScript ya estan en public/assets; no hay que compilar nada.

### Metodologia documental

1. content_items conserva el texto editorial, autor, formato, tema y estado de aprobacion.
2. content_assets conserva cada PDF, imagen, video o enlace asociado.
3. content_chunks divide texto, transcripciones y paginas en fragmentos consultables.
4. subscription_plans define costo, cupo de clientes activos y vigencia maxima para cada asesor.
5. Solo fragmentos de contenido published y active pueden responder al cliente o al equipo.
6. Ejecuta php artisan content:reindex cuando se cambie manualmente la base.

## Despliegue en el servidor Atom

La configuracion propuesta asume /home/ejidos/vita-guia.

1. Crea una base y un usuario dedicado usando deploy/create_database.sql.example.
2. Sube el proyecto sin .env, vendor, pruebas ni archivos temporales.
3. En el servidor crea .env, define APP_ENV=production, APP_DEBUG=false, la URL, MariaDB y una contrasena de administrador fuerte.
4. Ejecuta una vez:

    composer install --no-dev --prefer-dist --optimize-autoloader
    php artisan key:generate
    php artisan migrate --force
    php artisan db:seed --force
    php artisan storage:link
    php artisan optimize

5. Copia deploy/nginx-vita-guia.conf a Nginx, ajusta dominio y socket de PHP-FPM, prueba con nginx -t y recarga Nginx.
6. Para las siguientes versiones ejecuta bash deploy/deploy.sh.

Para archivos de 100 MB, configura tambien en php.ini:

    upload_max_filesize = 100M
    post_max_size = 110M
    max_execution_time = 120

## Seguridad

- El document root de Nginx debe apuntar solamente a public.
- .env no se versiona y debe ser legible solo por el usuario del servicio.
- En produccion usa un usuario MariaDB dedicado, no root.
- Activa HTTPS antes de compartir enlaces reales. Ngrok sirve para pruebas; para operacion estable usa dominio y certificado propio.
- Los tokens se buscan por SHA-256 y su copia recuperable se cifra con APP_KEY.
- Los videos de testimonios requieren consentimiento de las personas que aparecen en ellos.
- El chat es informativo y no sustituye orientacion medica.

## Pruebas

    php artisan test
