// FA-018 / FA-022: externalised from index.html (was an inline <script>).
// Shield AI Studio iframe environment against Vite HMR WebSocket connection
// errors. Loaded as a classic external script from the document head so the
// Content-Security-Policy can drop script-src 'unsafe-inline' entirely.
// Behaviour is byte-for-byte the former inline block.
(function() {
        // Global error & unhandled rejection suppression for Vite HMR WebSocket disconnects
        window.addEventListener('error', function(event) {
          const msg = String(event && event.message ? event.message : '');
          const src = String(event && event.filename ? event.filename : '');
          if (msg.includes('WebSocket') || msg.includes('vite') || src.includes('@vite/client')) {
            event.preventDefault();
            event.stopImmediatePropagation();
            return true;
          }
        }, true);

        window.addEventListener('unhandledrejection', function(event) {
          const reason = String(event && event.reason ? event.reason : '');
          if (reason.includes('WebSocket') || reason.includes('vite') || reason.includes('Connection closed')) {
            event.preventDefault();
            event.stopImmediatePropagation();
          }
        }, true);

        // Safe WebSocket wrapper that intercepts Vite HMR connections and provides a dummy interface
        const OriginalWebSocket = window.WebSocket;
        if (OriginalWebSocket) {
          function DummyHmrWebSocket(url, protocols) {
            const target = new EventTarget();
            target.url = String(url || '');
            target.protocol = Array.isArray(protocols) ? (protocols[0] || '') : String(protocols || '');
            target.readyState = 1; // WebSocket.OPEN
            target.bufferedAmount = 0;
            target.extensions = '';
            target.binaryType = 'blob';
            target.CONNECTING = 0;
            target.OPEN = 1;
            target.CLOSING = 2;
            target.CLOSED = 3;
            target.onopen = null;
            target.onmessage = null;
            target.onerror = null;
            target.onclose = null;
            target.send = function() {};
            target.close = function(code, reason) {
              target.readyState = 3;
              const closeEv = new CloseEvent('close', { code: code || 1000, reason: reason || '', wasClean: true });
              if (typeof target.onclose === 'function') {
                try { target.onclose(closeEv); } catch (_) {}
              }
              target.dispatchEvent(closeEv);
            };

            setTimeout(function() {
              if (target.readyState === 1) {
                const openEv = new Event('open');
                if (typeof target.onopen === 'function') {
                  try { target.onopen(openEv); } catch (_) {}
                }
                target.dispatchEvent(openEv);
              }
            }, 5);

            return target;
          }

          function SafeWebSocket(url, protocols) {
            const isViteHmr = 
              protocols === 'vite-hmr' ||
              (Array.isArray(protocols) && protocols.includes('vite-hmr')) ||
              (typeof url === 'string' && (url.includes('vite') || url.includes('24678') || url.includes('/@vite')));

            if (isViteHmr) {
              return DummyHmrWebSocket(url, protocols);
            }
            return new OriginalWebSocket(url, protocols);
          }

          SafeWebSocket.prototype = OriginalWebSocket.prototype;
          SafeWebSocket.CONNECTING = 0;
          SafeWebSocket.OPEN = 1;
          SafeWebSocket.CLOSING = 2;
          SafeWebSocket.CLOSED = 3;

          window.WebSocket = SafeWebSocket;
        }
      })();
