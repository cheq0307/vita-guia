# Cambios de Vita Guía v2

Esta rama (`codex/vita-guia-v2`) es la versión principal. El commit `689208d` es su estado **antes** de traer las funciones de la versión Laravel (`codex/laravel-production`). Todo lo que viene después de ese commit es el **después**.

Para ver la versión anterior: `git checkout 689208d`.

Para ponerle además la etiqueta `antes-de-laravel` (desde tu PC):

```
git tag -a antes-de-laravel 689208d -m "Antes de traer Laravel"
git push origin antes-de-laravel
```

## Después de `689208d`

### Pendiente
- Editor de productos desde el panel (hoy están fijos en `app/portal-content.ts`).
- Rol profesional, además de administrador y asesor.
- Planes de suscripción: precio, límite de clientes y duración de enlaces.
- Cuentas con correo y contraseña para asesores y profesionales.
- Arranque local con doble clic.
