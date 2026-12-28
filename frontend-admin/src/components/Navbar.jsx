import { useState } from 'react';
import { Link } from 'react-router';

export default function Navbar() {
  const [expanded, setExpanded] = useState(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light">
      <Link className="navbar-brand" to="/welcome">Navbar</Link>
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
        <ul className="navbar-nav mr-auto">
          <li className="nav-item">
            <Link className="nav-link" to="/welcome">Welcome</Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link" to="/newEntry">New Entry</Link>
          </li>
        </ul>
        <div className="col-xs-4">
          <img className="img-rounded" src="img/Tentomon.gif" alt="Tentomon" />
        </div>
      </div>
    </nav>
  );
}
