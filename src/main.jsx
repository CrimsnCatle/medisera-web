import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
// Nestandartinis šriftas Onest: įdiegtas kaip npm paketas, failai įtraukiami į programos rinkinį
// (nereikia jungtis prie Google Fonts). Šrifto šeima nurodoma styles/tokens.css.
import '@fontsource-variable/onest';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/animations.css';
import './styles/responsive.css';
import App from './App';
import { AuthProvider } from './auth';
import { ToastProvider } from './components/Toast';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
);
