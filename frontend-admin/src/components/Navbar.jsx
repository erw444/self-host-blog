import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import useTheme from '../useTheme.js';

export default function Navbar() {
  const [expanded, setExpanded] = useState(false);
  const { theme, toggle } = useTheme();

  return (
    <nav className="navbar navbar-expand-sm site-nav sticky-top">
      <div className="container page">
        <Link className="navbar-brand" to="/welcome">
          <img src="img/icon.png" alt="" />
          Ethan&apos;s Blog <span className="admin-badge">Admin</span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="navbarSupportedContent"
          aria-expanded={expanded}
          aria-label="Toggle navigation"
          onClick={() => setExpanded(!expanded)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse${expanded ? ' show' : ''}`} id="navbarSupportedContent">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <NavLink className="nav-link" to="/welcome">Welcome</NavLink>
            </li>
            <li className="nav-item">
              <NavLink className="nav-link" to="/newEntry" end>New Entry</NavLink>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary theme-toggle"
                onClick={toggle}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
