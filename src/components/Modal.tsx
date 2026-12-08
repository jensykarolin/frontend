import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children?: ReactNode;
  initialFocusRef?: RefObject<HTMLElement | null>;
  closeLabel?: string;
  showCloseButton?: boolean;
  inertContainerId?: string;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(', ');

function getFocusableElements(container: HTMLElement | null): HTMLElement[] {
  if (!container) return [];
  const candidates = Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  );
  return candidates.filter((el) => {
    if (el.hasAttribute('disabled') || el.getAttribute('aria-hidden') === 'true') {
      return false;
    }
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') {
      return false;
    }
    return el.getClientRects().length > 0;
  });
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  initialFocusRef,
  closeLabel = 'Close dialog',
  showCloseButton = true,
  inertContainerId = 'root',
}: ModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const backgroundContainer = document.getElementById(inertContainerId);
    const hadInert = backgroundContainer?.hasAttribute('inert') ?? false;
    const prevAriaHidden = backgroundContainer?.getAttribute('aria-hidden') ?? null;

    if (backgroundContainer) {
      backgroundContainer.setAttribute('inert', '');
      backgroundContainer.setAttribute('aria-hidden', 'true');
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Move initial focus inside the modal after mount
    const frameId = window.requestAnimationFrame(() => {
      const dialogEl = dialogRef.current;
      if (!dialogEl) return;

      if (
        initialFocusRef?.current &&
        dialogEl.contains(initialFocusRef.current)
      ) {
        initialFocusRef.current.focus();
        return;
      }

      const focusables = getFocusableElements(dialogEl);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        // Edge case: empty set of focusable elements — focus the dialog container itself
        dialogEl.focus();
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      const dialogEl = dialogRef.current;
      if (!dialogEl) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key === 'Tab') {
        const focusables = getFocusableElements(dialogEl);

        // Edge case: no focusable descendants inside dialog
        if (focusables.length === 0) {
          event.preventDefault();
          dialogEl.focus();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const activeElement = document.activeElement;

        if (!dialogEl.contains(activeElement)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
          return;
        }

        if (event.shiftKey) {
          if (activeElement === first || activeElement === dialogEl) {
            event.preventDefault();
            last.focus();
          }
        } else {
          if (activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);

    return () => {
      window.cancelAnimationFrame(frameId);
      document.removeEventListener('keydown', handleKeyDown, true);
      document.body.style.overflow = previousOverflow;

      // Restore background interactivity BEFORE returning focus
      if (backgroundContainer) {
        if (!hadInert) {
          backgroundContainer.removeAttribute('inert');
        }
        if (prevAriaHidden === null) {
          backgroundContainer.removeAttribute('aria-hidden');
        } else {
          backgroundContainer.setAttribute('aria-hidden', prevAriaHidden);
        }
      }

      const trigger = previouslyFocusedRef.current;
      if (trigger && trigger.isConnected) {
        trigger.focus();
      }
      previouslyFocusedRef.current = null;
    };
  }, [isOpen, initialFocusRef, inertContainerId]);

  if (!isOpen) return null;

  const modalContent = (
    <div
      ref={backdropRef}
      onMouseDown={(event) => {
        if (event.target === backdropRef.current) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[2px]"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className="relative w-full max-w-lg rounded-xl border border-[#E2E8F0] bg-white p-6 text-[#0F172A] shadow-xl outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="text-xl font-semibold tracking-tight text-[#0F172A]"
            >
              {title}
            </h2>
            {description ? (
              <p
                id={descriptionId}
                className="mt-1.5 text-sm leading-relaxed text-[#475569]"
              >
                {description}
              </p>
            ) : null}
          </div>

          {showCloseButton ? (
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] transition-colors duration-150 hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {children ? <div className="mt-5">{children}</div> : null}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
