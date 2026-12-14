import { GoogleOAuthProvider } from "@react-oauth/google";
import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { BrowserRouter as Router } from "react-router-dom";
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { queryClient } from './lib/react-query';
import { SavedJobsProvider } from './store/SavedJobsProvider';
import BetaGate from './components/beta/BetaGate';
import "@fontsource/mali"; // defaults to weight 400
import "@fontsource/mali/600.css"; // optional extra weights

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <BetaGate>
      <Router>
        <QueryClientProvider client={queryClient}>
          <SavedJobsProvider>
            <GoogleOAuthProvider
              clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || ""}
            >
              <App />
            </GoogleOAuthProvider>
          </SavedJobsProvider>
          <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
      </Router>
      </BetaGate>
    </React.StrictMode>
  );
} else {
  console.error("Root element not found");
}