export interface LivePreviewBreakpoint {
  label: string;
  name: 'mobile' | 'tablet' | 'desktop';
  width: number;
  height: number;
}

export interface LivePreviewConfig {
  frontendUrl: string;
  collections: string[];
  breakpoints: LivePreviewBreakpoint[];
}
