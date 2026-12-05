export function generateVercelConfig(framework: string = 'nextjs') {
  return {
    version: 2,
    framework: framework === 'astro' ? 'astro' : 'nextjs',
    buildCommand: 'npm run build',
    outputDirectory: framework === 'astro' ? 'dist' : '.next'
  };
}

