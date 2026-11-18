/**
 * Template for LivePreviewListener.astro.
 * Establishes a real-time postMessage communication handshake between
 * Payload CMS 3.x Admin Live Preview and the Astro frontend application.
 */

export function generateLivePreviewListenerTemplate(): string {
  return `---
interface Props {
  serverUrl?: string;
}

const { serverUrl = 'http://localhost:3000' } = Astro.props;
---

<div id="sitespec-live-preview-indicator" class="glass-panel" style="display: none; position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 9999; padding: 0.5rem 1rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 700; color: #10b981; box-shadow: 0 4px 15px rgba(0,0,0,0.15); align-items: center; gap: 0.5rem;">
  <span style="width: 8px; height: 8px; border-radius: 50%; background: #10b981; animation: pulseGlow 1.5s infinite ease-in-out;"></span>
  <span>Payload Live Preview Connected</span>
</div>

<script is:inline define:vars={{ serverUrl }}>
  (function initLivePreview() {
    // Only activate if running inside an iframe (Payload Admin Live Preview)
    if (window.self === window.top) {
      return;
    }

    const indicator = document.getElementById('sitespec-live-preview-indicator');
    if (indicator) {
      indicator.style.display = 'inline-flex';
    }

    // Inform parent Payload admin window that preview frame is ready
    window.parent.postMessage({ type: 'payload-live-preview-ready' }, '*');

    window.addEventListener('message', (event) => {
      // Validate origin if serverUrl is configured
      if (serverUrl && event.origin && !serverUrl.startsWith(event.origin) && !event.origin.includes('localhost') && !event.origin.includes('127.0.0.1')) {
        return;
      }

      const data = event.data;
      if (!data) return;

      // Handle Payload Live Preview message protocols
      if (data.type === 'payload-live-preview' || data.type === 'payload:live-preview' || (data.data && typeof data.data === 'object')) {
        const doc = data.data || data;

        // If title changed, update document title live
        if (doc.title) {
          document.title = doc.title;
        }

        // Live text patch for standard blocks
        if (Array.isArray(doc.layout)) {
          const blocksRoot = document.getElementById('sitespec-blocks-root');
          if (!blocksRoot) return;

          doc.layout.forEach((block, index) => {
            const blockEl = blocksRoot.querySelector(\`[data-block-index="\${index}"]\`);
            if (blockEl) {
              // Update headlines
              if (block.headline || block.heading) {
                const hEl = blockEl.querySelector('h1, h2, h3');
                if (hEl && (block.headline || block.heading)) {
                  hEl.textContent = block.headline || block.heading;
                }
              }

              // Update subheadlines
              if (block.subheadline || block.subheading) {
                const subEl = blockEl.querySelector('p');
                if (subEl) {
                  subEl.textContent = block.subheadline || block.subheading;
                }
              }

              // Update overline / eyebrow
              if (block.overline || block.eyebrow) {
                const overEl = blockEl.querySelector('p:first-of-type');
                if (overEl) {
                  overEl.textContent = block.overline || block.eyebrow;
                }
              }
            }
          });
        }
      }
    });
  })();
</script>
`;
}
