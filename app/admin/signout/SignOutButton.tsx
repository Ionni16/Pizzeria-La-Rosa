"use client";

import * as React from "react";
import { logoutAction } from "@/app/admin/login/actions";

export default function SignOutButton() {
  const [pending, startTransition] = React.useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(async () => { await logoutAction(); })}
      className="rounded-xl px-3 py-2 text-xs font-medium ring-1 ring-black/10 bg-white hover:bg-black/[0.03] transition disabled:opacity-60"
      aria-label="Logout"
      title="Logout"
    >
      {pending ? "..." : "Logout"}
    </button>
  );
}
