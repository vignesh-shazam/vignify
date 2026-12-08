import type { CSSProperties } from "react";
import VignifyLogo from "./VignifyLogo";

type VignifyBrandProps = {
  /** Icon size in px. Default 28. */
  size?: number;
  /** Extra class on the wrapper anchor/div. */
  className?: string;
  /** Rendered as an <a> if href is provided, otherwise a <span>. */
  href?: string;
  /** onClick handler (used when rendered as a button-like element). */
  onClick?: (e: React.MouseEvent) => void;
};

const wrapperBase: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  textDecoration: "none",
  userSelect: "none",
  WebkitTapHighlightColor: "transparent",
  cursor: "pointer",
};

const wordmarkStyle: CSSProperties = {
  fontSize: 18,
  fontWeight: 800,
  letterSpacing: "-0.02em",
  color: "#ffffff",
  lineHeight: 1,
};

/**
 * Full Vignify brand lockup: V-mark icon + "Vignify" wordmark.
 * Matches the dark navbar design (white text on dark bg).
 *
 * Usage:
 *   <VignifyBrand href="/" />          — renders an <a>
 *   <VignifyBrand onClick={goHome} />  — renders a <span>
 */
export default function VignifyBrand({
  size = 28,
  className,
  href,
  onClick,
}: VignifyBrandProps) {
  const inner = (
    <>
      <VignifyLogo size={size} ariaLabel="Vignify logo" />
      <span style={wordmarkStyle}>Vignify</span>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        aria-label="Vignify home"
        className={className}
        style={wrapperBase}
        onClick={onClick}
      >
        {inner}
      </a>
    );
  }

  return (
    <span
      role="img"
      aria-label="Vignify"
      className={className}
      style={wrapperBase}
      onClick={onClick}
    >
      {inner}
    </span>
  );
}
