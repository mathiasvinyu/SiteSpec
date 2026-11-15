# Research: Lexical AST Architecture in Payload CMS 3

## 1. Lexical Node Format Bitmasks
In Lexical ASTs, text nodes store inline formatting as a bitwise integer `format`:
```ts
export const IS_BOLD = 1;
export const IS_ITALIC = 2;
export const IS_STRIKETHROUGH = 4;
export const IS_UNDERLINE = 8;
export const IS_CODE = 16;
export const IS_SUBSCRIPT = 32;
export const IS_SUPERSCRIPT = 64;
```
For example, a text node with both Bold (`1`) and Italic (`2`) has `format: 3`.

## 2. Standard Block Node Hierarchy
- **`root`**: Top-level container. Contains `children: LexicalNode[]`.
- **`heading`**: Tag determined by `tag: 'h1' | 'h2' | 'h3' | ...`.
- **`paragraph`**: Emits `<p>...</p>`. Empty paragraphs render `<p><br /></p>`.
- **`list`**: Type determined by `listType: 'bullet' | 'number'` $\implies$ `<ul>` or `<ol>`.
- **`listitem`**: Emits `<li>...</li>`.
- **`quote`**: Emits `<blockquote>...</blockquote>`.
- **`link`**: Emits `<a href="..." target="..." rel="...">...</a>`.
- **`upload`**: Emits `<figure><img src="..." alt="..." /></figure>`.
