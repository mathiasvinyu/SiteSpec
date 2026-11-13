import type { MiddlewareHandler } from "astro";

export function createAuthGuard(loginPath: string = "/login") {
  return (async ({ url, cookies, redirect }: any, next: () => Promise<Response>) => {
    // Intercept protected paths
    if (url.pathname.startsWith("/portal")) {
      const session = cookies.get("sitespec_session");
      if (!session || !session.value) {
        return redirect(`${loginPath}?redirect=${encodeURIComponent(url.pathname)}`);
      }
    }
    return next();
  }) as MiddlewareHandler;
}

