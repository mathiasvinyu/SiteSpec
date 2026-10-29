export function resolveTokensToCss(spec) {
    const ds = spec.designSystem;
    if (!ds) {
        return `:root {\n  --color-bg-primary: #ffffff;\n  --color-text-primary: #0f172a;\n}\n`;
    }
    const lines = [':root {'];
    // Colors - semantic light
    const lightColors = ds.colors?.semantic?.light;
    if (lightColors) {
        for (const [key, val] of Object.entries(lightColors)) {
            if (typeof val === 'string') {
                const cssVar = `--color-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
                lines.push(`  ${cssVar}: ${val};`);
            }
        }
    }
    // Typography font families
    if (ds.typography?.fontFamilies) {
        const ff = ds.typography.fontFamilies;
        for (const [key, val] of Object.entries(ff)) {
            if (val && typeof val === 'object' && 'name' in val) {
                const cssVar = `--font-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
                const fallback = val.fallbackStack || 'sans-serif';
                lines.push(`  ${cssVar}: "${val.name}", ${fallback};`);
            }
        }
    }
    // Spacing
    if (ds.spacing) {
        for (const [key, val] of Object.entries(ds.spacing)) {
            if (typeof val === 'string' || typeof val === 'number') {
                const cssVar = `--space-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
                lines.push(`  ${cssVar}: ${typeof val === 'number' ? `${val}px` : val};`);
            }
        }
    }
    lines.push('}');
    return lines.join('\n') + '\n';
}
