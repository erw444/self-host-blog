import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
// Order matters: Bootstrap overrides equally specific rules in the first two,
// and Quill's theme overrides Bootstrap's .form-control on the editor.
import './styles/app.css';
import './styles/blog.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'quill/dist/quill.snow.css';

// Keep old AngularJS bookmarks (#!/welcome) working.
if (window.location.hash.startsWith('#!')) {
  window.location.replace(`#${window.location.hash.slice(2)}`);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
