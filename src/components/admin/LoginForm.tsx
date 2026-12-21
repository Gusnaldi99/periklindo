'use client';

import { useActionState } from 'react';
import { loginAction, type AuthActionState } from '@/app/admin/actions';

const initialState: AuthActionState = { ok: false };

type LoginFormProps = {
  nextPath: string;
  disabled?: boolean;
};

export default function LoginForm({
  nextPath,
  disabled = false,
}: LoginFormProps) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="next" value={nextPath} />

      <div>
        <label
          htmlFor="admin-email"
          className="mb-1.5 block text-sm font-semibold text-navy"
        >
          Email sekretariat
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          disabled={disabled || pending}
          className="min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-electric"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-1.5 block text-sm font-semibold text-navy"
        >
          Kata sandi
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={disabled || pending}
          className="min-h-[44px] w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-electric"
        />
      </div>

      {state.error ? (
        <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={disabled || pending}
        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-electric px-4 text-sm font-bold text-white hover:bg-electric-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? 'Memproses…' : 'Masuk'}
      </button>
    </form>
  );
}
