import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import '@fontsource-variable/geist';
import '@fontsource/instrument-serif';
import './styles/base.css';
import './styles/home.css';
import './styles/project.css';
import { App } from './App';

const app = <App />;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Memory routing is only for sandboxed previews that cannot change the URL */}
    {import.meta.env.VITE_ROUTER === 'memory' ? (
      <MemoryRouter>{app}</MemoryRouter>
    ) : (
      <BrowserRouter basename={import.meta.env.BASE_URL}>{app}</BrowserRouter>
    )}
  </StrictMode>,
);
