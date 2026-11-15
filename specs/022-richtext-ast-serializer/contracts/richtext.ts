/**
 * Contract interfaces for Rich Text AST nodes & Serializer
 */

export interface LexicalNodeBase {
  type: string;
  version?: number;
  [key: string]: any;
}

export interface LexicalTextNode extends LexicalNodeBase {
  type: 'text';
  text: string;
  format: number;
  style?: string;
  detail?: number;
}

export interface LexicalElementNode extends LexicalNodeBase {
  type: string;
  children?: LexicalNode[];
  direction?: 'ltr' | 'rtl' | null;
  format?: string | number;
  indent?: number;
}

export interface LexicalHeadingNode extends LexicalElementNode {
  type: 'heading';
  tag: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
}

export interface LexicalListNode extends LexicalElementNode {
  type: 'list';
  tag: 'ul' | 'ol';
  listType: 'bullet' | 'number' | 'check';
  start?: number;
}

export interface LexicalListItemNode extends LexicalElementNode {
  type: 'listitem';
  value?: number;
  checked?: boolean;
}

export interface LexicalLinkNode extends LexicalElementNode {
  type: 'link';
  fields: {
    url?: string;
    newTab?: boolean;
    linkType?: 'custom' | 'internal';
    doc?: {
      relationTo: string;
      value: string | { slug?: string; id?: string; [key: string]: any };
    };
  };
}

export interface LexicalUploadNode extends LexicalNodeBase {
  type: 'upload';
  value: {
    id: string;
    url?: string;
    alt?: string;
    width?: number;
    height?: number;
    caption?: any;
    filename?: string;
  };
  relationTo: string;
}

export interface LexicalQuoteNode extends LexicalElementNode {
  type: 'quote';
}

export interface LexicalRootNode extends LexicalElementNode {
  type: 'root';
  children: LexicalNode[];
}

export type LexicalNode =
  | LexicalTextNode
  | LexicalHeadingNode
  | LexicalListNode
  | LexicalListItemNode
  | LexicalLinkNode
  | LexicalUploadNode
  | LexicalQuoteNode
  | LexicalRootNode
  | LexicalElementNode;

export interface SerializerOptions {
  /**
   * Custom relationship resolver mapping document relation to URL paths.
   */
  resolveRelationshipUrl?: (relationTo: string, doc: any) => string | undefined;
}
