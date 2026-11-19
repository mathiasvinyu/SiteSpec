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

    // Inform parent windows that preview frame is ready
    window.parent.postMessage({ type: 'payload-live-preview-ready' }, '*');
    window.parent.postMessage({
      source: 'sitespec:canvas',
      type: 'sitespec:canvas:ready',
      payload: {
        url: window.location.href,
        pageSlug: window.location.pathname === '/' ? 'home' : window.location.pathname.replace(/^\\/|\\/$/g, '')
      },
      timestamp: Date.now()
    }, '*');

    // Self-contained Studio Preview Bridge
    (function initStudioBridge() {
      if (window.__sitespec_bridge_initialized) return;
      window.__sitespec_bridge_initialized = true;

      function createOverlay(className, styles) {
        let el = document.querySelector('.' + className);
        if (!el) {
          el = document.createElement('div');
          el.className = className;
          Object.assign(el.style, {
            position: 'absolute',
            pointerEvents: 'none',
            zIndex: '999999',
            transition: 'all 0.1s ease-out',
            display: 'none',
            ...styles
          });
          document.body.appendChild(el);
        }
        return el;
      }

      const hoverBox = createOverlay('sitespec-hover-box', {
        border: '2px dashed #3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.08)',
        borderRadius: '4px'
      });

      const hoverBadge = createOverlay('sitespec-hover-badge', {
        backgroundColor: '#1d4ed8',
        color: '#ffffff',
        fontSize: '11px',
        fontWeight: '600',
        fontFamily: 'monospace',
        padding: '2px 8px',
        borderRadius: '4px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
      });

      const selectBox = createOverlay('sitespec-select-box', {
        border: '2px solid #2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.12)',
        borderRadius: '4px'
      });

      let activeSelectedOverlay = null;

      function findSiteSpecNode(element) {
        let curr = element;
        while (curr && curr !== document.body && curr !== document.documentElement) {
          if (curr.hasAttribute) {
            if (curr.hasAttribute('data-sitespec-node') || curr.hasAttribute('data-sitespec-block') || curr.hasAttribute('data-block-id')) {
              return curr;
            }
          }
          curr = curr.parentElement;
        }
        return null;
      }

      function getElementRect(el) {
        const rect = el.getBoundingClientRect();
        const scrollX = window.scrollX || window.pageXOffset;
        const scrollY = window.scrollY || window.pageYOffset;
        return {
          top: rect.top + scrollY,
          left: rect.left + scrollX,
          width: rect.width,
          height: rect.height
        };
      }

      function updateOverlayPosition(overlay, rect) {
        overlay.style.top = rect.top + 'px';
        overlay.style.left = rect.left + 'px';
        overlay.style.width = rect.width + 'px';
        overlay.style.height = rect.height + 'px';
        overlay.style.display = 'block';
      }

      window.addEventListener('pointermove', function(e) {
        const targetNode = findSiteSpecNode(e.target);
        if (!targetNode || targetNode === activeSelectedOverlay) {
          hoverBox.style.display = 'none';
          hoverBadge.style.display = 'none';
          return;
        }

        const rect = getElementRect(targetNode);
        updateOverlayPosition(hoverBox, rect);

        const type = targetNode.getAttribute('data-sitespec-type') || targetNode.getAttribute('data-sitespec-block') || 'Section';
        const id = targetNode.getAttribute('data-sitespec-id') || targetNode.getAttribute('data-block-id') || '';
        hoverBadge.textContent = type + (id ? ' (' + id + ')' : '');
        hoverBadge.style.top = Math.max(0, rect.top - 24) + 'px';
        hoverBadge.style.left = rect.left + 'px';
        hoverBadge.style.display = 'block';
      });

      window.addEventListener('click', function(e) {
        const targetNode = findSiteSpecNode(e.target);
        if (!targetNode) {
          selectBox.style.display = 'none';
          activeSelectedOverlay = null;
          window.parent.postMessage({
            source: 'sitespec:canvas',
            type: 'sitespec:canvas:deselect',
            payload: {},
            timestamp: Date.now()
          }, '*');
          return;
        }

        e.preventDefault();
        e.stopPropagation();

        activeSelectedOverlay = targetNode;
        hoverBox.style.display = 'none';
        hoverBadge.style.display = 'none';

        const rect = getElementRect(targetNode);
        updateOverlayPosition(selectBox, rect);

        const rawPath = targetNode.getAttribute('data-sitespec-node');
        const type = targetNode.getAttribute('data-sitespec-type') || targetNode.getAttribute('data-sitespec-block') || 'Section';
        const id = targetNode.getAttribute('data-sitespec-id') || targetNode.getAttribute('data-block-id') || '';
        const variant = targetNode.getAttribute('data-sitespec-variant') || 'default';
        const blockIndex = targetNode.getAttribute('data-block-index');
        const pageSlug = window.location.pathname === '/' ? 'home' : window.location.pathname.replace(/^\\/|\\/$/g, '');

        const pathArr = rawPath
          ? rawPath.split('.').map(p => isNaN(Number(p)) ? p : Number(p))
          : ['pages', pageSlug, 'sections', blockIndex !== null ? Number(blockIndex) : 0];

        const breadcrumbs = [
          { label: 'Pages', path: 'pages' },
          { label: pageSlug.toUpperCase(), path: 'pages.' + pageSlug },
          { label: type + (id ? ' (' + id + ')' : ''), path: pathArr.join('.') }
        ];

        window.parent.postMessage({
          source: 'sitespec:canvas',
          type: 'sitespec:canvas:select',
          payload: {
            node: {
              path: pathArr,
              id,
              type,
              variant,
              pageSlug
            },
            boundingRect: rect,
            breadcrumbs
          },
          timestamp: Date.now()
        }, '*');
      }, true);

      window.addEventListener('message', function(event) {
        const msg = event.data;
        if (!msg || msg.source !== 'sitespec:studio') return;
        if (msg.type === 'sitespec:studio:reload') {
          window.location.reload();
        }
      });
    })();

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
