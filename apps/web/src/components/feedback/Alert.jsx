import React from "react";

export function Alert({ message }) {
  return message ? (
    <div role="alert" className="error">
      {message}
    </div>
  ) : null;
}
