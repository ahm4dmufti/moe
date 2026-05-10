# Mufti Gallery — Project Explanation

A study guide for walking through what was built, how it fits together, and why.

---

## Project Overview

Mufti Gallery is a web application for managing and browsing an antique gallery's inventory. The public side lets anyone browse featured and recently added pieces without logging in. The private side gives authenticated staff a full product management system — creating, editing, and deleting items — organized inside a team-based workspace where members can have different roles.

The tech stack is Laravel (the backend framework, version 13) serving data and handling all business logic, React 19 with TypeScript on the frontend for the UI, and Inertia.js acting as the bridge between them — so there is no separate API, no JSON endpoints, and no client-side routing library. MySQL (via XAMPP locally) is the database. Vite handles the frontend build.

---

## Database Connection

The connection details live in the `.env` file at the project root: `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD`. Laravel's `config/database.php` reads these variables and makes the `mysql` connection available to the rest of the app. Because this runs on XAMPP locally, `DB_HOST` is `127.0.0.1`, the user is `root`, and the password is empty — the XAMPP defaults.

Eloquent, Laravel's ORM, uses that connection automatically whenever a model interacts with the database. There is no manual SQL anywhere in this project — all queries go through model classes or the query builder.

---

## Migrations

Migrations are version-controlled schema files in `database/migrations/`. Running `php artisan migrate` executes them in order and builds the database schema. Running `php artisan migrate:fresh --seed` drops everything and rebuilds from scratch, then runs the seeders.

The tables in this project and what they store:

- `users` — name, email, hashed password, email verification timestamp, remember token, and an `appearance` column for the user's saved theme preference.
- `password_reset_tokens` — temporary tokens for the "forgot password" flow.
- `sessions` — active session data (the app uses the database session driver, not files).
- `cache` and `jobs` — Laravel defaults for database-backed caching and the queue.
- Two-factor columns added to `users` — `two_factor_secret`, `two_factor_recovery_codes`, `two_factor_confirmed_at` — added by a separate migration so they stay organized.
- `current_team_id` on `users` — a foreign key tracking which team the user is currently "working inside". Added in its own migration.
- `teams` — name, slug (unique URL-safe identifier), `is_personal` flag (marks the auto-created personal team), soft-delete timestamps.
- `team_members` — pivot table linking users to teams, storing the `role` for each membership. Has a unique constraint on `(team_id, user_id)`.
- `team_invitations` — pending invites: the team, the invited email, the role being offered, a 64-character random `code`, an expiry timestamp, and an `accepted_at` timestamp.
- `products` — name, category (one of five enum values), description, price (decimal), image path, and an `available` boolean flag.

---

## Models (Eloquent)

Each model maps to a database table and defines relationships and business logic.

- `User` — the authenticated user. Uses the `HasTeams` concern (a custom trait) to expose team relationships, and `TwoFactorAuthenticatable` from Fortify for 2FA support.
- `Team` — a workspace that users belong to. Uses soft deletes so deleted teams can be recovered. Has a `GeneratesUniqueTeamSlugs` trait that auto-generates and deduplicates slugs when a team is created or renamed.
- `Membership` — a pivot model for the `team_members` table. Exists as its own class (rather than a plain pivot) so the `role` column can be cast to the `TeamRole` enum.
- `TeamInvitation` — a pending invite. Auto-generates its `code` on creation. Its route key is `code` rather than `id`, which is why invitation URLs contain the code directly.
- `Product` — a standalone model with no team relationship. Its `category` column is cast to the `ProductCategory` enum, and `price` is cast to decimal.

Key relationships: a `User` belongs to many `Teams` through `team_members` (with a `role` pivot). A `Team` has many `Users` through the same table, and has many `TeamInvitations`. `Product` has no relationships — it is gallery-wide inventory, not scoped to a team.

---

## Routes

All web routes are registered in `routes/web.php` and a separate `routes/settings.php` (included at the end of `web.php`). There is no API route file — everything is web routes served through Inertia.

**Public (no login required):**
- `GET /` — the welcome/landing page.
- `GET /products` — the public gallery: featured items (top 3 by price) and recent arrivals (5 newest).

**Authenticated — product management:**
- `GET /products/all` — the full inventory table with search and sortable columns.
- `GET /products/create`, `POST /products` — create a new product.
- `GET /products/{product}/edit`, `PUT /products/{product}` — edit an existing product.
- `DELETE /products/{product}` — delete a product.

**Authenticated — team dashboard:**
- `GET /{current_team}/dashboard` — the team dashboard. The `{current_team}` segment is bound to a `Team` model using the team's `slug` as the route key (slug-based route model binding).

**Settings (all require auth):**
- Profile: `GET/PATCH /settings/profile`, `DELETE /settings/profile`.
- Security: `GET /settings/security`, `PUT /settings/password`.
- Appearance: `GET /settings/appearance`, `PUT /settings/appearance`.
- Teams: `GET /settings/teams`, `POST /settings/teams`, and then per-team routes under `GET|PATCH|DELETE /settings/teams/{team}`.
- Members: `PATCH /settings/teams/{team}/members/{user}`, `DELETE /settings/teams/{team}/members/{user}`.
- Invitations: `POST /settings/teams/{team}/invitations`, `DELETE /settings/teams/{team}/invitations/{invitation}`, `GET /invitations/{invitation}/accept`.

Fortify registers its own routes automatically (login, register, password reset, email verification, 2FA).

---

## Controllers

Controllers live in `app/Http/Controllers/` and are grouped by responsibility.

- `ProductController` — handles all product operations: the public gallery page, the authenticated inventory list (with search/sort/pagination), and the full create/edit/delete cycle including image file handling.
- `DashboardController` — a single-action controller (invokable) that passes team stats (member count) and product stats (total, available count, total value) to the dashboard page.
- `TeamController` — creates new teams, shows the team edit page (with members and pending invitations), renames a team (inside a database transaction with a row lock to prevent slug conflicts), switches the user's active team, and soft-deletes a team.
- `TeamMemberController` — updates a member's role or removes them from a team.
- `TeamInvitationController` — sends invitations (generating a code and sending a notification email), cancels pending invitations, and handles acceptance (creating the membership and switching the user's active team).
- `ProfileController` — shows and updates the user's name and email, and handles account deletion.
- `SecurityController` — shows the security settings page and handles password changes.
- `AppearanceController` — saves the user's theme preference (`light`, `dark`, or `system`) to their database record and refreshes the cookie.
- **Fortify's controllers** — Laravel Fortify provides its own controller classes for login, registration, password reset, email verification, 2FA setup/confirmation/disabling, and recovery code regeneration. These are configured in `app/Providers/FortifyServiceProvider.php`.

---

## Views (Inertia + React Pages)

This project does not use traditional Blade templates for the UI. There is one Blade file — `resources/views/app.blade.php` — which is the shell: it sets the `<html>` tag (including the dark mode class), loads the Vite assets, and renders the `<x-inertia::app />` component. Everything inside that shell is React.

When a controller wants to show a page, it calls `Inertia::render('page-name', ['key' => $value])`. Inertia passes the data as props to the corresponding React component in `resources/js/pages/`. There is no separate API call — the data arrives with the initial page load.

The main pages:
- `welcome` — the public landing page with the gallery hero and call-to-action.
- `products/index` — the public browsing page with featured and recent product cards.
- `products/all` — the authenticated inventory table with search, sort, and pagination.
- `products/create` and `products/edit` — the product form, shared as a `form.tsx` component used by both.
- `dashboard` — the team dashboard with member count and product statistics cards.
- `teams/index` — lists the user's teams with options to create or manage.
- `teams/edit` — the team management page: rename, manage members and their roles, send/cancel invitations.
- `settings/profile`, `settings/security`, `settings/appearance` — account settings pages.
- Auth pages (`auth/login`, `auth/register`, `auth/forgot-password`, `auth/reset-password`, `auth/verify-email`, `auth/two-factor-challenge`, `auth/confirm-password`) — all rendered by Fortify-configured views.

**Layout components** in `resources/js/layouts/` wrap the pages:
- `AppLayout` — the main authenticated shell with the collapsible sidebar, team switcher, and user menu.
- `SettingsLayout` — a sub-navigation bar (Profile / Security / Appearance / Teams) that wraps all settings and teams pages.
- `AuthLayout` — a minimal centered layout for login, register, and the other auth pages.
- The welcome and public products pages use no layout — they render their own full-page structure.

The layout each page uses is determined in `resources/js/app.tsx` by matching the page's component name.

---

## Authentication

Authentication is handled by **Laravel Fortify**, a headless backend authentication package. It provides the logic for:

- Registration (creating a new user and hashing the password).
- Login (validating credentials, issuing a session).
- Password reset via an emailed token.
- Email verification.
- Password confirmation for sensitive actions.
- Two-factor authentication (TOTP): the user scans a QR code in an authenticator app, confirms the setup, and then gets recovery codes. The `two_factor_secret` is encrypted in the database.

When a user registers, `CreateNewUser.php` (in `app/Actions/Fortify/`) runs. After creating the user, it calls `CreateTeam` to automatically set up a personal team named after the user. That team becomes the user's `current_team_id` immediately.

Session flash messages (success/error toasts) are triggered with `Inertia::flash()` in controllers, which fires a frontend event caught by the `useFlashToast` hook inside the `Toaster` component — displaying the message via Sonner in the top-right corner.

---

## Authorization (Roles)

Every team membership has a role stored in the `team_members` pivot table. The roles are defined in the `TeamRole` PHP enum: `Owner`, `Admin`, and `Member`.

What each role can do:

| Action | Owner | Admin | Member |
|---|---|---|---|
| View team content | Yes | Yes | Yes |
| Rename team | Yes | Yes | No |
| Add / invite members | Yes | Yes | No |
| Update member roles | Yes | Yes | No |
| Remove members | Yes | Yes | No |
| Delete team | Yes | No | No |

Two hard rules enforced in policy and controller logic: an owner cannot be removed from their own team, and a personal team (the one auto-created on registration) cannot be deleted.

These rules live in `app/Policies/TeamPolicy.php`. Controllers call `Gate::authorize('action', $team)` which checks the policy against the authenticated user's role. On the frontend, permissions are passed as a `permissions` prop to the team edit page and used to show or hide buttons — but the real enforcement is always server-side.

---

## Seeders

Seeders live in `database/seeders/`. Running `php artisan db:seed` executes `DatabaseSeeder.php`, which is the entry point.

`DatabaseSeeder` creates one admin user (`admin@muftigallery.com` / `password`) using the `UserFactory`. The factory automatically creates a personal team for the user and assigns them as owner. `DatabaseSeeder` then calls `ProductSeeder`.

`ProductSeeder` inserts 10 sample antique products across all five categories — paintings, antique pieces, vases, handcrafts, and an old electronic — with prices ranging from $980 (a 1950s Zenith radio) to $34,000 (a 19th-century Italian marble bust). These give the app realistic data to browse and demonstrate on first run.

To reset and reseed from scratch: `php artisan migrate:fresh --seed`.

---

## Frontend Build (Vite)

Vite is the build tool configured in `vite.config.ts`. It processes two entry points: `resources/css/app.css` (Tailwind styles) and `resources/js/app.tsx` (the React application). In development, `npm run dev` starts a Vite dev server with hot module replacement. For production, `npm run build` compiles and hashes all assets into `public/build/`.

The frontend stack:
- **React 19 + TypeScript** — all UI components are typed. Strict mode is on.
- **Tailwind CSS v4** — utility-first styling with dark mode via the `class` strategy. The dark class is set on `<html>` by the Blade template (reading from a cookie or the user's saved preference) and toggled client-side by `useAppearance`.
- **Radix UI** — unstyled, accessible component primitives (dialogs, dropdowns, selects, etc.) wrapped with Tailwind classes in `resources/js/components/ui/`.
- **Lucide React** — icon library used throughout the UI.
- **Sonner** — toast notification library. Toasts appear top-right, triggered by server flash messages.
- **Laravel Wayfinder** — generates typed TypeScript helpers for every registered route, so instead of hardcoding URL strings, the code can call `dashboard(team.slug)` and get a typed URL back.

---

## How a Request Flows (End-to-End Example)

Here is what happens when a logged-in user fills out the "Create Product" form and clicks submit.

**1. The user opens the form.**
They navigate to `/products/create`. The route hits `ProductController@create`, which calls `Inertia::render('products/create', ['categories' => ProductCategory::options()])`. Inertia sends back the React page component with the category list as a prop. The React page renders the `ProductForm` component.

**2. Real-time validation (Precognition).**
The form is built with `useForm` from `laravel-precognition-react-inertia`. As the user fills in a field and moves away from it, the hook fires a `HEAD` request to `POST /products` with just that field's value. On the server, the `HandlePrecognitiveRequests` middleware intercepts it, runs only the validation from `StoreProductRequest`, and returns any validation errors as JSON — without actually saving anything. The form displays errors inline as the user types, not just on submit.

**3. The user submits.**
Clicking "Create Product" fires a full `POST /products` request (as a standard Inertia form submission, not a page navigation). The request body includes all the form fields. If there is an image, it is sent as `multipart/form-data`.

**4. Server-side validation.**
Laravel resolves `StoreProductRequest`. It re-runs the validation rules: `name` required/max 255, `category` must be a valid enum value, `price` numeric and non-negative, `image` must be an actual image file under 2 MB, `available` required boolean. If anything fails, Inertia sends the errors back as shared props and the form re-renders with error messages — no full page reload.

**5. Controller logic.**
If validation passes, `ProductController@store` runs. It takes the validated data, checks if an image was uploaded (and if so, stores it in `storage/app/public/products/` using Laravel's `Storage` facade), removes the raw `image` field from the data array (since the column is `image_path`, not `image`), and calls `Product::create($data)` which Eloquent translates into an `INSERT` SQL statement.

**6. Redirect and flash.**
The controller calls `Inertia::flash('toast', ['type' => 'success', 'message' => 'Product created successfully.'])` and then returns `to_route('products.all')` — a redirect to the inventory page.

**7. Frontend update.**
Inertia intercepts the redirect response and navigates to `/products/all` without a full browser reload. The new page renders the inventory table. The flash event fires, the `useFlashToast` hook picks it up, and Sonner displays a "Product created successfully." toast in the top-right corner.

---

## Quick Reference

| What | Where |
|---|---|
| Web routes | `routes/web.php`, `routes/settings.php` |
| Controllers | `app/Http/Controllers/` |
| Models | `app/Models/` |
| Policies | `app/Policies/` |
| Form requests (validation) | `app/Http/Requests/` |
| Migrations | `database/migrations/` |
| Seeders | `database/seeders/` |
| React pages | `resources/js/pages/` |
| Shared components | `resources/js/components/` |
| Layout components | `resources/js/layouts/` |
| TypeScript types | `resources/js/types/` |
| Environment config | `.env` (DB credentials, mail driver, app key) |
| Frontend entry point | `resources/js/app.tsx` |
| Vite config | `vite.config.ts` |

## Local Setup for a Friend Pulling the Project

If a friend pulls this project from Git and wants to run it locally, here's what happens to the database and what they need to do.

### What Happens to the Database
- The database schema and data are not included in the Git repository — only the code, migrations, and seeders.
- When they set it up, they'll create their own local MySQL database (via XAMPP or another setup).
- Running migrations will build the exact same table structure as yours.
- Running seeders will populate their database with the same sample data (10 antique products and one admin user).
- Their database will be completely separate from yours — no data sharing or conflicts.

### What Your Friend Must Do
1. **Install prerequisites:** Make sure they have PHP 8.3+, Composer, Node.js, npm, and XAMPP (or another MySQL server) installed.

2. **Clone the repo:** `git clone <repo-url>` and `cd` into the project folder.

3. **Install PHP dependencies:** Run `composer install` to download all Laravel packages.

4. **Set up the environment:** Copy `.env.example` to `.env` (if it exists) or create a new `.env` file. Set the database credentials to match their local MySQL setup — typically `DB_HOST=127.0.0.1`, `DB_DATABASE=muftigallery`, `DB_USERNAME=root`, `DB_PASSWORD=` (empty for XAMPP defaults). Generate an app key with `php artisan key:generate`.

5. **Create the database:** In phpMyAdmin (via XAMPP) or MySQL client, create a new database named whatever they set in `DB_DATABASE`.

6. **Run migrations:** `php artisan migrate` to create all tables.

7. **Run seeders:** `php artisan db:seed` to add sample data.

8. **Install frontend dependencies:** `npm install` to get React, Tailwind, etc.

9. **Build/start the frontend:** `npm run dev` for development (hot reload) or `npm run build` for production.

10. **Start the server:** `php artisan serve` to run the Laravel dev server, or use XAMPP's Apache.

They can then log in with the seeded admin account: `admin@muftigallery.com` / `password`.
