"use client";

import type { CSSProperties, ReactNode } from "react";

type ActionButtonProps = {
  children: ReactNode;
  icon?: ReactNode;
  variant: "primary" | "secondary";
  width?: number;
  fontSize?: number;
  lineHeight?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
};

export function ActionButton({ children, icon, variant, width, fontSize = 14, lineHeight = "17px", onClick, type = "button", disabled = false }: ActionButtonProps) {
  const primary = variant === "primary";
  const style: CSSProperties = {
    display: "inline-flex",
    width: width ?? "auto",
    height: 40,
    flex: "0 0 auto",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    border: `1px solid ${primary ? "var(--brand-primary-button)" : "#e3e8ef"}`,
    borderRadius: 10,
    background: primary ? "var(--brand-primary-button)" : "#fff",
    padding: "10px 16px",
    color: primary ? "#fff" : "#36405a",
    fontFamily: "inherit",
    fontSize,
    fontWeight: 700,
    lineHeight,
    whiteSpace: "nowrap",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.6 : 1,
  };

  return <button type={type} onClick={onClick} disabled={disabled} style={style}>
    {icon && <span aria-hidden="true" style={{ display: "grid", width: 16, height: 16, flex: "0 0 16px", placeItems: "center" }}>{icon}</span>}
    {children}
  </button>;
}
