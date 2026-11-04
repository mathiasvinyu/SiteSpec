export function generateNetlifyConfig(framework: string = 'astro') {
  return `[build]
  command = "npm run build"
  publish = "${framework === 'nextjs' ? '.next' : 'dist'}"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
`;
}

