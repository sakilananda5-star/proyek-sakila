# Hijab Sakila Inventory API

Backend Phase 1: Laravel API, MySQL, Sanctum bearer authentication, Owner/Admin roles, and account endpoints. Inventory modules are intentionally not included.

## Requirements

- PHP 8.2+ with `pdo_mysql`, `mbstring`, `openssl`, and `fileinfo`
- Composer
- MySQL 8+ with an empty database using `utf8mb4`

## Local setup

1. Copy `.env.example` to `.env` and set `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD` for a local MySQL database and a dedicated database user.
2. Install dependencies and generate the application key:

   ```sh
   composer install
   php artisan key:generate
   ```

3. Run migrations:

   ```sh
   php artisan migrate
   ```

4. Create the initial Owner interactively. The password is prompted securely and is never seeded:

   ```sh
   php artisan app:create-owner
   ```

   This command only works while the `users` table is empty.
5. Start the API:

   ```sh
   php artisan serve
   ```

The database health endpoint is `GET /api/v1/health`; it returns `ok` only when MySQL configuration is present and `SELECT 1` succeeds.

## Phase 1 endpoints

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`
- `PATCH /api/v1/users/me`
- `PATCH /api/v1/users/me/password`
- `GET /api/v1/users` (Owner only)

Login returns a Sanctum bearer token once. Send it as `Authorization: Bearer <token>` on protected requests.

## Tests

```sh
php artisan test
```

The test suite uses an isolated in-memory SQLite database. Runtime configuration in `.env.example` targets MySQL.
