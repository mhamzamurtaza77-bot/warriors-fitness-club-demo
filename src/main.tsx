import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initGlobalPWAInstallListener } from "./hooks/usePWAInstall";

initGlobalPWAInstallListener();

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // Service worker registration skipped in restricted preview contexts
    });
  });
}

createRoot(document.getElementById("root")!).render(<App />);
