import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
// Order matters: our styles theme Bootstrap's.
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/app.css';
import './styles/blog.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
