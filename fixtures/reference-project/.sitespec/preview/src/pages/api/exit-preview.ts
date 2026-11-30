import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ redirect, cookies }) => {
  cookies.delete('__sitespec_preview', {
    path: '/',
  });

  return redirect('/');
};
