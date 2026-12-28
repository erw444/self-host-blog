import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
// Order matters: Bootstrap overrides equally specific rules in blog.css.
import './styles/blog.css';
import 'bootstrap/dist/css/bootstrap.min.css';

// Keep old AngularJS bookmarks (#!/welcome) working.
if (window.location.hash.startsWith('#!')) {
  window.location.replace(`#${window.location.hash.slice(2)}`);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
