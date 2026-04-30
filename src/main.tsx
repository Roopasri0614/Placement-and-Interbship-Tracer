import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App';
import { AuthProvider } from './app/context/AuthContext';
import { AppProvider } from './app/context/AppContext';
import { ApplicationsProvider } from './app/context/ApplicationsContext';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppProvider>
      <AuthProvider>
      <ApplicationsProvider>
        <App />
      </ApplicationsProvider>
      </AuthProvider>
    </AppProvider>
  </React.StrictMode>
);
