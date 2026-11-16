import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { NetworkProvider } from './components/common/NetworkProvider';

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <NetworkProvider>
        <App />
      </NetworkProvider>
    </React.StrictMode>
  );
}
