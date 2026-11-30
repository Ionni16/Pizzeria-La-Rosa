# Pizzeria La Rosa — migrazione su server Hetzner (fase 2)

Il sito non usa più Supabase: menu pubblico, foto e area `/admin` passano tutti dall'API
`https://api-pizzeria.lariosystems.it` (container `pizzeria-api` sul server).

## Vercel
- `PIZZERIA_API_URL=https://api-pizzeria.lariosystems.it` (facoltativa, è già il default).
- Le variabili `NEXT_PUBLIC_SUPABASE_*` non servono più e si possono rimuovere dopo il merge.

## Area admin
- Login: email + password verificate dall'API (hash argon2 in `profiles.password_hash`),
  token firmato in cookie httpOnly `lr_admin` (7 giorni). Cambiare password chiude tutte le sessioni.
- Password dell'admin (dal server): `docker exec -it pizzeria-api python /app/set_admin_password.py <email>`
- Modifiche: server action Next → `POST /api/admin/db` (tabelle/colonne in whitelist lato server).
- Foto: ticket di upload (10 min) da `/api/admin/upload-dish-image`, poi upload diretto all'API
  (max 15 MB, JPEG/PNG/WEBP/HEIC) → WebP 1200 px + miniatura 160 px versionati in `/media/dishes/`.
- Dopo ogni modifica il menu pubblico viene invalidato subito (tag cache `public-menu`).
