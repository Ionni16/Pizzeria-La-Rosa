"use client";

import * as React from "react";
import { loginAction, type LoginState } from "./actions";

const initialState: LoginState = { error: null };

export default function LoginForm() {
  const [state, formAction, pending] = React.useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <div className="rounded-xl bg-red-50 text-red-800 text-sm px-4 py-3 ring-1 ring-red-100">
          {state.error}
        </div>
      )}

      <label className="block">
        <span className="text-sm font-medium text-black/80">Email</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[color:var(--brand-red)]/30"
          placeholder="nome@pizzeria.it"
        />
      </label>

      <label className="block">
        <span className="text-sm font-medium text-black/80">Password</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1 w-full rounded-xl border border-black/10 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[color:var(--brand-red)]/30"
          placeholder="••••••••"
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-black px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-black/90 disabled:opacity-60"
      >
        {pending ? "Accesso..." : "Accedi"}
      </button>
    </form>
  );
}
