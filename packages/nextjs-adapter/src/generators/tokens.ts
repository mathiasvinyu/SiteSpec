export function compileNextJsTokens(tokens: any = {}): { cssVariables: string; tailwindConfig: Record<string, unknown> } {
  const colors = tokens.colors || {};
  const typography = tokens.typography || {};

  let css = ':root {\n';
  const twColors: Record<string, string> = {};

  for (const [key, val] of Object.entries(colors)) {
    if (typeof val === 'string') {
      css += `  --color-${key}: ${val};\n`;
      twColors[key] = `var(--color-${key})`;
    }
  }
  css += '}\n';

  return {
    cssVariables: css,
    tailwindConfig: {
      theme: {
        extend: {
          colors: twColors
        }
      }
    }
  };
}

