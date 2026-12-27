import { initializeAppearance } from "./shared/components/AppearanceSettings"
import "./learning-theme.css"
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

import { authApi } from "./shared/api/auth";
import { apiRequest } from "./shared/api/client";

async function bootstrap() {
  const transfer = new URLSearchParams(window.location.hash.slice(1));
  const code = transfer.get("workspace-transfer");
  const proof = transfer.get("proof");
  if (code) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
    const root = document.getElementById("root")!;
    root.textContent = "Opening your Allnova workspace…";
    try {
      if (!proof) {
        throw new Error("Invalid workspace transfer. Return to your original workspace and try again.");
      }
      const csrfToken = await authApi.csrfToken();
      const data = await apiRequest<{destination: string}>("/api/v1/learning/session/workspace-transfer/redeem/", { method: "POST", includeCookies: true, csrfToken, body: { code, proof } });
      window.location.replace(data.destination);
    } catch (error) {
      root.textContent = error instanceof Error ? error.message : "Workspace transfer failed. Return to Freelance and try again.";
    }
    return;
  }
initializeAppearance()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

}
void bootstrap();
