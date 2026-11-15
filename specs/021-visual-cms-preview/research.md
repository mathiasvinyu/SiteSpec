# Research: Visual CMS Live Preview & Draft Mode

## 1. Payload CMS 3.x Live Preview Mechanics
Payload 3.x provides first-class support for `admin.livePreview` directly inside `buildConfig`:
```ts
export default buildConfig({
  admin: {
    livePreview: {
      url: ({ data, collectionConfig }) => {
        const baseUrl = process.env.FRONTEND_URL || 'http://localhost:4321';
        const slug = data.slug || '';
        return `${baseUrl}/${collectionConfig.slug}/${slug}`;
      },
      collections: ['service', 'case-study'],
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 375, height: 667 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1280, height: 800 }
      ]
    }
  }
});
```

### Key Behaviors:
- **Split-Screen UI**: Adds a "Live Preview" action button inside document edit views that opens a split-screen iframe on the right.
- **Viewport Switcher**: Automatically displays controls to toggle between Mobile (375px), Tablet (768px), and Desktop (1280px).
- **PostMessage Communication**: Sends `payload-live-preview` postMessage events when inputs change.

## 2. Astro Embedding & Security
By default, Astro pages do not emit `X-Frame-Options: DENY` unless configured in headers.
For preview authentication:
- `/api/preview.ts`:
  ```ts
  import type { APIRoute } from 'astro';

  export const GET: APIRoute = async ({ request, redirect, cookies }) => {
    const url = new URL(request.url);
    const secret = url.searchParams.get('secret');
    const slug = url.searchParams.get('slug');
    const collection = url.searchParams.get('collection');

    const expectedSecret = import.meta.env.PREVIEW_SECRET || 'sitespec-preview-secret';
    if (secret !== expectedSecret) {
      return new Response('Invalid preview token', { status: 401 });
    }

    cookies.set('__sitespec_preview', 'true', { path: '/', httpOnly: true, sameSite: 'lax' });
    const target = collection && slug ? `/${collection}/${slug}` : '/';
    return redirect(target);
  };
  ```
- `/api/exit-preview.ts`:
  ```ts
  import type { APIRoute } from 'astro';

  export const GET: APIRoute = async ({ redirect, cookies }) => {
    cookies.delete('__sitespec_preview', { path: '/' });
    return redirect('/');
  };
  ```
