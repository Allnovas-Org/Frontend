import "./allnova-typography.css";
import { GoogleOAuthProvider } from "@react-oauth/google";
import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { FreelancerPreferencesProvider } from "./preferences/FreelancerPreferences";
import { BrowserRouter as Router } from "react-router-dom";
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from './lib/react-query';
import { SavedJobsProvider } from './store/SavedJobsProvider';
import "@fontsource/mali"; // defaults to weight 400
import "@fontsource/mali/600.css"; // optional extra weights

const rootElement = document.getElementById('root');

import { api } from "./lib/axios";
import { getCurrentUser, toAuthUser } from "./services/auth.service";
import { useAuthStore } from "./store/useAuthStore";

async function bootstrap() {
  const transfer = new URLSearchParams(window.location.hash.slice(1));
  const code = transfer.get("workspace-transfer");
  const proof = transfer.get("proof");
  if (code) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
    if (rootElement) rootElement.textContent = "Opening your Allnova workspace…";
    try {
      if (!proof) {
        throw new Error("Invalid workspace transfer. Return to your original workspace and try again.");
      }
      const { data } = await api.post("/auth/workspace-transfer/redeem/", { code, proof }, {
        withCredentials: true,
        headers: { Authorization: "" }
      });
      const user = await getCurrentUser(data.token);
      useAuthStore.getState().setAuth(toAuthUser(user), data.token, data.expires_at);
      window.location.replace(data.destination);
      return;
    } catch (error) {
      if (rootElement) rootElement.textContent = (error as {message?: string}).message || "Workspace transfer failed. Return to Learning and try again.";
      return;
    }
  }
if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <Router>
        <QueryClientProvider client={queryClient}>
          <SavedJobsProvider>
            <GoogleOAuthProvider
              clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ""}
            >
              <FreelancerPreferencesProvider>
                <App />
              </FreelancerPreferencesProvider>
            </GoogleOAuthProvider>
          </SavedJobsProvider>
          <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
      </Router>
    </React.StrictMode>
  );
} else {
  console.error("Root element not found");
}
}
void bootstrap();
