// lib/api/revalidate.ts
import { revalidatePath, updateTag } from "next/cache";
import { MENU_CACHE_TAG } from "./config";

/** Da chiamare nelle server action dopo ogni modifica: il menu pubblico si aggiorna subito. */
export function revalidateMenu() {
  updateTag(MENU_CACHE_TAG);
  revalidatePath("/it");
  revalidatePath("/en");
}
