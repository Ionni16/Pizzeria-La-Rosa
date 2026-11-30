// lib/api/config.ts
/** Base URL dell'API del menu (server Hetzner). Solo lato server. */
export const API_BASE = (process.env.PIZZERIA_API_URL || "https://api-pizzeria.lariosystems.it").replace(/\/$/, "");

/** Cookie httpOnly con il token admin. */
export const ADMIN_COOKIE = "lr_admin";

/** Tag di cache del menu pubblico (invalidato dopo ogni modifica admin). */
export const MENU_CACHE_TAG = "public-menu";
