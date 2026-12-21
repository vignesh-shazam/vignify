import {
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

type ModuleFilterPopoverProps = {
  open: boolean;
  anchorRef: RefObject<HTMLButtonElement | null>;
  ariaLabel: string;
  variant?: "cosmic" | "surface";
  onClose: () => void;
  children: ReactNode;
};

type PopoverGeometry = {
  top: number;
  right: number;
  width: number;
  maxHeight: number;
  caretRight: number;
};

function computePopoverGeometry(anchorEl: HTMLButtonElement | null): PopoverGeometry {
  const vw = typeof window !== "undefined" ? window.innerWidth : 390;
  const vh = typeof window !== "undefined" ? window.innerHeight : 844;
  const appEl = anchorEl?.closest(".mobile-app");
  const appRect = appEl ? appEl.getBoundingClientRect() : null;
  const rect = anchorEl?.getBoundingClientRect() ?? null;

  if (!rect) {
    const fallbackWidth = Math.min(396, Math.max(260, vw - 24));
    return {
      top: 104,
      right: Math.max(12, Math.round((vw - fallbackWidth) / 2)),
      width: fallbackWidth,
      maxHeight: Math.max(220, vh - 124),
      caretRight: 12,
    };
  }

  const leftBound = appRect ? appRect.left + 12 : 12;
  const rightOffset = Math.max(10, Math.round(vw - rect.right));
  const width = Math.min(398, Math.max(260, Math.round(rect.right - leftBound)));
  const desiredTop = Math.round(rect.bottom + 10);
  const top = Math.min(Math.max(48, desiredTop), Math.max(72, vh - 230));
  const maxHeight = Math.max(200, vh - top - 16);
  const caretRight = Math.max(10, Math.round(rect.width / 2 - 5));

  return { top, right: rightOffset, width, maxHeight, caretRight };
}

export function ModuleFilterPopover({
  open,
  anchorRef,
  ariaLabel,
  variant = "cosmic",
  onClose,
  children,
}: ModuleFilterPopoverProps) {
  const [geometry, setGeometry] = useState<PopoverGeometry>(() =>
    computePopoverGeometry(null),
  );
  const [portalNode, setPortalNode] = useState<Element | null>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const target =
      anchorRef.current?.closest(".mobile-app") ??
      (typeof document !== "undefined" ? document.body : null);
    setPortalNode(target);
    setGeometry(computePopoverGeometry(anchorRef.current));
  }, [open, anchorRef]);

  useEffect(() => {
    if (!open) return;

    function syncGeometry() {
      setGeometry(computePopoverGeometry(anchorRef.current));
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("resize", syncGeometry);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", syncGeometry);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, anchorRef, onClose]);

  if (!open || !portalNode) return null;

  const variantClass =
    variant === "cosmic" ? "is-cosmic" : "is-surface";

  return createPortal(
    <div
      className="vignify-filter-backdrop"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        className={`vignify-filter-popover ${variantClass}`}
        style={{
          top: `${geometry.top}px`,
          right: `${geometry.right}px`,
          width: `${geometry.width}px`,
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <span
          className="vignify-filter-caret"
          style={{ right: `${geometry.caretRight}px` }}
          aria-hidden="true"
        />
        <div
          className="vignify-filter-scroll"
          style={{ maxHeight: `${geometry.maxHeight}px` }}
        >
          {children}
        </div>
      </div>
    </div>,
    portalNode,
  );
}
