import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router';
import { DialogProvider } from './components/DialogProvider.jsx';
import Navbar from './components/Navbar.jsx';
import Tentomon from './components/Tentomon.jsx';
import NewEntry from './pages/NewEntry.jsx';
import Post from './pages/Post.jsx';
import Welcome from './pages/Welcome.jsx';

function EntryForm() {
  const { id } = useParams();
  // The key gives the new form and each edited blog their own fresh state.
  return <NewEntry key={id ?? 'new'} editId={Number.parseInt(id, 10) || null} />;
}

export default function App() {
  return (
    <HashRouter>
      <DialogProvider>
        <Navbar />
        <Routes>
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/post/:id" element={<Post />} />
          <Route path="/newEntry" element={<EntryForm />} />
          <Route path="/newEntry/edit/:id" element={<EntryForm />} />
          <Route path="*" element={<Navigate to="/welcome" replace />} />
        </Routes>
      </DialogProvider>
      <Tentomon />
    </HashRouter>
  );
}
