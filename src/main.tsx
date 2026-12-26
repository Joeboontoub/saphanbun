import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, MemoryRouter } from 'react-router-dom';
import { App } from './App';
import { StoreProvider } from './state/store';
import './fonts.css';
import './styles.css';

// หน้าตัวอย่างแบบไฟล์เดียวฝังอยู่ในเว็บอื่น จึงไม่ใช้ที่อยู่บนแถบเบราว์เซอร์
const Router = import.meta.env.MODE === 'single' ? MemoryRouter : HashRouter;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <Router>
        <App />
      </Router>
    </StoreProvider>
  </StrictMode>,
);
