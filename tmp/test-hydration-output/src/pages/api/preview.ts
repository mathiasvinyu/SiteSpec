import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ request, redirect, cookies }) => {
  const url = new URL(request.url);
  const secret = url.searchParams.get('secret');
  const slug = url.searchParams.get('slug');
  const collection = url.searchParams.get('collection');

  const expectedSecret = import.meta.env.PREVIEW_SECRET || process.env.PREVIEW_SECRET || 'sitespec-preview-secret';

  if (secret !== expectedSecret) {
    return new Response(JSON.stringify({ error: 'Invalid preview token' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Set preview cookie
  cookies.set('__sitespec_preview', 'true', {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 60 * 60 * 2, // 2 hours
  });

  const targetPath = collection && slug ? `/${collection}/${slug}` : '/';
  return redirect(targetPath);
};
