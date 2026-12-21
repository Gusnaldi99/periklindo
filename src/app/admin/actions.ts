'use server';

import { redirect } from 'next/navigation';
import { signInAdminWithPassword, signOutAdmin } from '@/lib/admin-auth';

export type AuthActionState = {
  ok: boolean;
  error?: string;
};

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

export async function loginAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = readString(formData, 'email');
  const password =
    typeof formData.get('password') === 'string'
      ? (formData.get('password') as string)
      : '';
  const nextPath = readString(formData, 'next') || '/admin/berita';

  const result = await signInAdminWithPassword(email, password);
  if (!result.ok) {
    return { ok: false, error: result.error };
  }

  redirect(nextPath.startsWith('/admin') ? nextPath : '/admin/berita');
}

export async function logoutAction(): Promise<void> {
  await signOutAdmin();
  redirect('/admin/login');
}
