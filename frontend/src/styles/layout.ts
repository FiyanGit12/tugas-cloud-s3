import type { CSSProperties } from "react";

/**
 * Shared layout constraints used across all page-level components.
 * Max-width + horizontal padding + vertical section spacing.
 */
export const pageWrapStyle: CSSProperties = {
  width: "100%",
  maxWidth: 1180,
  margin: "0 auto",
  paddingLeft: 56,
  paddingRight: 56,
  boxSizing: "border-box",
};

export const sectionStyle: CSSProperties = {
  paddingTop: 36,
  paddingBottom: 36,
};