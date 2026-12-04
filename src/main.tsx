import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { requestPersistentStorage } from './services/storageService';
import './index.css';

// Pide al navegador que no borre IndexedDB aunque falte espacio (Chrome lo concede a PWAs instaladas).
void requestPersistentStorage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
