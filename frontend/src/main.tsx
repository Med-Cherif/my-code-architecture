import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { MainProvider } from "./common/providers/main.provider";

import "./i18n";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MainProvider>
      <App />
    </MainProvider>
  </StrictMode>,
);
