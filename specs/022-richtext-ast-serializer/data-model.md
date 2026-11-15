# Data Model: Rich Text AST & Serializer

**Branch**: `feature/022-richtext-ast-serializer` | **Date**: 2026-11-15

---

## 1. Core Data Entities

### 1.1 Lexical Node
The fundamental unit of Payload CMS rich text representation.

```typescript
export interface LexicalNode {
  type: string;
  version: number;
  [key: string]: any;
}
```

### 1.2 Lexical Root
The root container node for an entire Lexical document.

```typescript
export interface LexicalRoot extends LexicalNode {
  type: 'root';
  children: LexicalNode[];
  direction: 'ltr' | 'rtl' | null;
  format: '' | 'left' | 'start' | 'center' | 'right' | 'end' | 'justify';
  indent: number;
}
```

### 1.3 Lexical Text Node
Leaf node containing formatted text content.

```typescript
export interface LexicalTextNode extends LexicalNode {
  type: 'text';
  text: string;
  format: number; // Bitmask flags
  style: string;
  mode: 'normal';
  detail: number;
}
```

### 1.4 Lexical Element Nodes
Container nodes that group children:

- **Paragraph**: `{ type: 'paragraph', children: LexicalNode[] }`
- **Heading**: `{ type: 'heading', tag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6', children: LexicalNode[] }`
- **List**: `{ type: 'list', tag: 'ul' | 'ol', listType: 'bullet' | 'number' | 'check', children: LexicalNode[] }`
- **ListItem**: `{ type: 'listitem', value: number, children: LexicalNode[] }`
- **Quote**: `{ type: 'quote', children: LexicalNode[] }`
- **Link**: `{ type: 'link', fields: { url: string; newTab?: boolean; linkType?: 'custom' | 'internal'; doc?: { relationTo: string; value: string | { slug?: string; id: string } } }; children: LexicalNode[] }`
- **Upload / Media**: `{ type: 'upload', value: { id: string; url: string; alt?: string; width?: number; height?: number; caption?: any }; relationTo: string }`

---

## 2. Text Format Bitmask Table

| Flag Bit | Decimal Value | Meaning | HTML Wrapper |
| :---: | :---: | :---: | :---: |
| `1 << 0` | 1 | Bold | `<strong>...</strong>` |
| `1 << 1` | 2 | Italic | `<em>...</em>` |
| `1 << 2` | 4 | Strikethrough | `<s>...</s>` |
| `1 << 3` | 8 | Underline | `<u>...</u>` |
| `1 << 4` | 16 | Code | `<code>...</code>` |
| `1 << 5` | 32 | Subscript | `<sub>...</sub>` |
| `1 << 6` | 64 | Superscript | `<sup>...</sup>` |
