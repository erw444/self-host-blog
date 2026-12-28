import { HashRouter, Navigate, Route, Routes } from 'react-router';
import Navbar from './components/Navbar.jsx';
import Post from './pages/Post.jsx';
import Welcome from './pages/Welcome.jsx';

export default function App() {
  return (
    <HashRouter>
      <Navbar />
      <Routes>
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/post/:id" element={<Post />} />
        <Route path="*" element={<Navigate to="/welcome" replace />} />
      </Routes>
    </HashRouter>
  );
}
