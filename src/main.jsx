import React from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
  // Ensure correct import path

// Initialize MSAL instance


createRoot(document.getElementById("root")).render(
  <StrictMode>
      <App />
  </StrictMode>
);
