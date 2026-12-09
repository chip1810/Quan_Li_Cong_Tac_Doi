import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";
import { Toaster } from "sonner";
import React from "react";
import "./styles/index.css";

createRoot(document.getElementById("root")).render(
  <>
    <App />
    <Toaster richColors closeButton position="top-right" />
  </>,
);

if (import.meta.env.PROD && "serviceWorker" in navigator)
  window.addEventListener("load", () =>
    navigator.serviceWorker.register("/sw.js").catch(console.warn),
  );
