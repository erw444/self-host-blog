import { useState } from 'react';
import { Link, NavLink } from 'react-router';

export default function Navbar() {
  const [expanded, setExpanded] = useState(false);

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
          </ul>
        </div>
      </div>
    </nav>
  );
}
