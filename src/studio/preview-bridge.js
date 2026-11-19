// Preview Bridge Script injected into Studio Preview Canvas
(function() {
  if (window.__sitespec_bridge_initialized) return;
  window.__sitespec_bridge_initialized = true;

  let activeHighlight = null;
  let activeSelectedOverlay = null;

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

  // Pointer move listener for hover overlay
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

  // Click listener for element selection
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
    const pageSlug = window.location.pathname === '/' ? 'home' : window.location.pathname.replace(/^\/|\/$/g, '');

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

  // Parent window message listener
  window.addEventListener('message', function(event) {
    const msg = event.data;
    if (!msg || msg.source !== 'sitespec:studio') return;

    if (msg.type === 'sitespec:studio:reload') {
      window.location.reload();
    } else if (msg.type === 'sitespec:studio:highlight') {
      const nodeId = msg.payload?.nodeId;
      if (nodeId) {
        const el = document.querySelector('[data-sitespec-id="' + nodeId + '"]');
        if (el) {
          activeSelectedOverlay = el;
          const rect = getElementRect(el);
          updateOverlayPosition(selectBox, rect);
          if (msg.payload?.scrollTo) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }
    }
  });

  // Signal ready to parent window
  window.parent.postMessage({
    source: 'sitespec:canvas',
    type: 'sitespec:canvas:ready',
    payload: {
      url: window.location.href,
      pageSlug: window.location.pathname === '/' ? 'home' : window.location.pathname.replace(/^\/|\/$/g, '')
    },
    timestamp: Date.now()
  }, '*');
})();
