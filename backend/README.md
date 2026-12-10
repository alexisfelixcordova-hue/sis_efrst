<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Recuperación de contraseña

Para recuperar el acceso, cada cuenta debe tener una dirección de correo que pueda recibir mensajes. Antes de cerrar sesión, el administrador puede actualizar su dirección desde la edición de usuarios.

Configura `FRONTEND_URL` y las variables `MAIL_*` en el `.env` del servidor con la URL pública del frontend y las credenciales SMTP. Después, ejecuta `php artisan migrate --force` para preparar la tabla de tokens. Los enlaces vencen en 60 minutos y solo pueden usarse una vez.

## Asistente virtual

El asistente consulta Gemini. Configura `GEMINI_API_KEY` como variable de entorno en Render; no guardes ni compartas la clave en el repositorio. `GEMINI_MODEL` es opcional y por defecto usa `gemini-flash-lite-latest`. Después de añadir o cambiar variables en Render, reinicia o despliega el servicio para que Laravel vuelva a cargar su configuración.

Las listas se consultan localmente y se limitan al rol: administración institucional, docentes con sus estudiantes asignados y estudiantes con sus propios registros. Gemini recibe conteos dentro de ese alcance, no filas del sistema; los mensajes e historiales también filtran patrones comunes de identificadores, correos y nombres propios. El asistente todavía no crea ni modifica registros.

## Almacenamiento de fotos y evidencias

Las fotos de perfil y evidencias EFSRT nuevas se suben al bucket público `efsrt-archivos` de Supabase; la base de datos conserva la URL pública del objeto. Crea el bucket en Supabase Storage con acceso público y configura `SUPABASE_URL`, `SUPABASE_BUCKET` y `SUPABASE_SERVICE_ROLE_KEY` en el `.env` local y como secretos del servicio Laravel en Render. La clave de servicio solo debe existir en el backend; no la agregues al frontend ni al repositorio.

Las cargas anteriores que apuntan a `/storage/...` siguen siendo rutas locales y no se migran automáticamente.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework.

In addition, [Laracasts](https://laracasts.com) contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

You can also watch bite-sized lessons with real-world projects on [Laravel Learn](https://laravel.com/learn), where you will be guided through building a Laravel application from scratch while learning PHP fundamentals.

## Agentic Development

Laravel's predictable structure and conventions make it ideal for AI coding agents like Claude Code, Cursor, and GitHub Copilot. Install [Laravel Boost](https://laravel.com/docs/ai) to supercharge your AI workflow:

```bash
composer require laravel/boost --dev

php artisan boost:install
```

Boost provides your agent 15+ tools and skills that help agents build Laravel applications while following best practices.

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
