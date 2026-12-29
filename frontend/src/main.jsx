import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
// Order matters: blog.css themes Bootstrap, so it has to come second.
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/blog.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
