import React from "react";

export function Button({ children, variant = "primary", className = "", ...props }) {
  return (
    <button type="button" className={"btn " + variant + " " + className} {...props}>
      {children}
    </button>
  );
}
