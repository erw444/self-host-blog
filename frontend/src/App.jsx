import { HashRouter, Navigate, Route, Routes } from 'react-router';
import Navbar from './components/Navbar.jsx';
import Welcome from './pages/Welcome.jsx';

export default function App() {
  return (
    <HashRouter>
      <Navbar />
      <Routes>
        <Route path="/welcome" element={<Welcome />} />
        <Route path="*" element={<Navigate to="/welcome" replace />} />
      </Routes>
    </HashRouter>
  );
}
