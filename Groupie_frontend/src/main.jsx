import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import AppRoutes from "./config/routes.jsx";
import './index.css';
import { ChatProvider } from './contexts/ChatContext.jsx';

createRoot(document.getElementById('root')).render(

  <BrowserRouter>
    <ChatProvider>
      <Toaster position="top-center" />
      <AppRoutes />
    </ChatProvider>
  </BrowserRouter>
);