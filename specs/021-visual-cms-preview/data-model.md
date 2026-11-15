# Data Model: Visual CMS Live Preview & Draft Mode

## 1. Live Preview Breakpoint Configuration
```ts
export interface LivePreviewBreakpoint {
  label: string;
  name: 'mobile' | 'tablet' | 'desktop';
  width: number;
  height: number;
}
```

Standard configurations:
- **Mobile**: `375 x 667` (iPhone SE/standard mobile baseline)
- **Tablet**: `768 x 1024` (iPad portrait)
- **Desktop**: `1280 x 800` (Modern laptop viewport)

---

## 2. Live Preview URL Resolver Function Contract
```ts
export interface LivePreviewResolverContext {
  data: Record<string, any>;
  collectionConfig: { slug: string };
  globalConfig?: { slug: string };
}

export type LivePreviewURLResolver = (ctx: LivePreviewResolverContext) => string;
```
