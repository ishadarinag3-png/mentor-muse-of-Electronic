import { useEffect, useRef } from 'react';

/**
 * FA-014: shared modal/drawer focus management.
 *
 * Apply to a dialog container:
 *   const dialogRef = useModalFocus<HTMLDivElement>(isOpen, onClose);
 *   <div ref={dialogRef} role="dialog" aria-modal="true" ...>
 *
 * Behaviour while open:
 *  - remembers the element that had focus when the dialog opened,
 *  - moves focus to the first focusable control inside the dialog
 *    (or the container itself when it has none),
 *  - traps Tab / Shift+Tab inside the dialog,
 *  - Escape calls the dialog's EXISTING close handler (so App-level
 *    state/URL sync that hangs off that handler keeps working),
 *  - on close, restores focus to the remembered trigger element.
 *
 * Some dialogs render nested sub-dialogs (e.g. the lesson reader's
 * Teach-Me-Again modal). For those, Escape is left to the sub-dialog:
 * pass `suspended: true` while a sub-dialog is open and this hook will
 * not close the parent (focus stays trapped in the parent container,
 * which contains the sub-dialog's DOM).
 */
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(', ');

function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.offsetParent !== null || el.getClientRects().length > 0
  );
}

export function useModalFocus<T extends HTMLElement>(
  isOpen: boolean,
  onClose: () => void,
  options?: { suspended?: boolean }
): React.RefObject<T | null> {
  const containerRef = useRef<T | null>(null);
  const triggerRef = useRef<Element | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const suspendedRef = useRef(false);
  suspendedRef.current = Boolean(options?.suspended);
  const wasOpenRef = useRef(false);

  // Dialogs that unmount on close (rather than toggling isOpen while
  // mounted) restore focus to their trigger from this cleanup instead.
  useEffect(() => {
    return () => {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        const trigger = triggerRef.current;
        triggerRef.current = null;
        if (trigger instanceof HTMLElement && document.contains(trigger)) {
          trigger.focus();
        }
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      // Restore focus to the trigger when the dialog closes.
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        const trigger = triggerRef.current;
        triggerRef.current = null;
        if (trigger instanceof HTMLElement && document.contains(trigger)) {
          trigger.focus();
        }
      }
      return;
    }

    wasOpenRef.current = true;
    triggerRef.current = document.activeElement;
    const container = containerRef.current;

    // Move focus inside the dialog once it has rendered.
    const focusTimer = window.setTimeout(() => {
      const el = containerRef.current;
      if (!el) return;
      if (el.contains(document.activeElement) && document.activeElement !== document.body) return;
      const focusables = getFocusable(el);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        el.focus();
      }
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      const el = containerRef.current;
      if (!el) return;
      if (e.key === 'Escape') {
        if (suspendedRef.current) return; // a nested sub-dialog owns Esc
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const focusables = getFocusable(el);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey) {
        if (active === first || !el.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !el.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [isOpen]);

  return containerRef;
}

export default useModalFocus;
