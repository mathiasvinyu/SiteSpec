# Quickstart: Testing Rich Text Serializer

## 1. Unit Test Verification
Run the dedicated serializer tests:
```bash
npx vitest run packages/astro-generator/tests/lexical-serializer.test.ts
```

## 2. Full Workspace Verification
Run the entire monorepo test suite:
```bash
pnpm test
```

## 3. Usage Example in Astro
```astro
---
import RichText from '../components/RichText.astro';

const { post } = Astro.props;
---

<article class="prose max-w-none">
  <h1>{post.title}</h1>
  <RichText content={post.content} />
</article>
```
