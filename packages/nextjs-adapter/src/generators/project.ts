export function generateNextJsProjectFiles(projectName: string = 'sitespec-nextjs-app') {
  return {
    'package.json': JSON.stringify(
      {
        name: projectName,
        version: '0.1.0',
        private: true,
        scripts: {
          dev: 'next dev',
          build: 'next build',
          start: 'next start'
        },
        dependencies: {
          react: '^18.3.1',
          'react-dom': '^18.3.1',
          next: '^14.2.5'
        }
      },
      null,
      2
    ),
    'next.config.mjs': '/** @type {import(\'next\').NextConfig} */\nconst nextConfig = { reactStrictMode: true };\nexport default nextConfig;\n',
    'tsconfig.json': JSON.stringify(
      {
        compilerOptions: {
          lib: ['dom', 'dom.iterable', 'esnext'],
          allowJs: true,
          skipLibCheck: true,
          strict: true,
          noEmit: true,
          esModuleInterop: true,
          module: 'esnext',
          moduleResolution: 'bundler',
          resolveJsonModule: true,
          isolatedModules: true,
          jsx: 'preserve',
          incremental: true,
          plugins: [{ name: 'next' }],
          paths: { '@/*': ['./*'] }
        },
        include: ['next-env.d.ts', '**/*.ts', '**/*.tsx', '.next/types/**/*.ts'],
        exclude: ['node_modules']
      },
      null,
      2
    )
  };
}

