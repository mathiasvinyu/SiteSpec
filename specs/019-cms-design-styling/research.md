# Research: CMS Admin Design & Styling Integration

**Date**: 2026-11-15  
**Feature**: `019-cms-design-styling`

---

## 1. Payload CMS 3.x Admin Styling Mechanics

### CSS Variables & SCSS Extension
Payload 3 uses standard CSS Custom Properties for all UI theming (buttons, elevation, inputs, text, navigation sidebar). The default stylesheet is imported via `@payloadcms/next/css`.

To customize the admin interface without breaking core layouts:
1. Create a `custom.scss` file (e.g. `src/app/(payload)/custom.scss`).
2. Import it inside `src/app/(payload)/layout.tsx`.
3. Override Payload CSS variables:
   ```scss
   :root {
     --theme-primary: #0f766e;
     --theme-primary-hover: #0d9488;
     --theme-primary-active: #115e59;
     --theme-elevation-500: var(--theme-primary);
     --theme-elevation-500-text: #ffffff;
   }
   
   /* Dark mode overrides if requested */
   [data-theme='dark'] {
     --theme-primary: #14b8a6;
     --theme-primary-hover: #2dd4bf;
     --theme-elevation-500: var(--theme-primary);
     --theme-elevation-500-text: #042f2e;
   }
   ```

### Custom Brand Graphics (Logo & Icon)
In Payload 3, the default Payload logo on the login page and the sidebar top icon are customized via `payload.config.ts`:
```typescript
export default buildConfig({
  admin: {
    components: {
      graphics: {
        Logo: './src/app/(payload)/components/BrandLogo',
        Icon: './src/app/(payload)/components/BrandIcon',
      }
    },
    meta: {
      titleSuffix: '- Veridian Peak Advisory',
      favicon: '/favicon.ico'
    }
  }
});
```

Payload loads these as React Server Components (RSC) rendered into the Next.js App Router tree.

---

## 2. Dynamic Contrast Calculation

To ensure accessibility (WCAG AA ratio $\ge 4.5:1$):
When the user specifies an action primary color (e.g., `#0f766e` vs. a light color like `#f59e0b`), the text color placed on top of buttons must be calculated dynamically.

Relative luminance formula ($sRGB$):
$$L = 0.2126 \times R_{lin} + 0.7152 \times G_{lin} + 0.0722 \times B_{lin}$$
Where:
$$C_{lin} = \begin{cases} \frac{C}{12.92} & \text{if } C \le 0.04045 \\ \left(\frac{C + 0.055}{1.055}\right)^{2.4} & \text{otherwise} \end{cases}$$

If $L > 0.45$, use `#0f172a` (dark slate); otherwise, use `#ffffff`.

---

## 3. Architecture Alignment with Constitution

- **Framework & CMS Independence (Principle IV & V)**: The mapping logic is decoupled into a generic `CMSThemeCompiler` in `@sitespec/adapter-framework` so future CMS engines (Sanity, WordPress) use the same underlying token resolution.
- **Single Source of Truth (Principle III)**: All colors and brand titles flow from `spec.designSystem` and `spec.site`.
