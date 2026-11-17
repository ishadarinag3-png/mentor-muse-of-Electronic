import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { NetworkProvider } from './components/common/NetworkProvider';
import { SectionErrorBoundary } from './components/common/SectionErrorBoundary';

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      {/* FA-001: root boundary — a render/initializer throw anywhere in the
          tree degrades to a recoverable panel instead of a white screen. */}
      <SectionErrorBoundary sectionName="Application">
        <NetworkProvider>
          <App />
        </NetworkProvider>
      </SectionErrorBoundary>
    </React.StrictMode>
  );
}
