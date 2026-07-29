import React, { useState, useRef, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

// On importe nos deux pages
import Home from './pages/Home';
import Podcasts from './pages/Podcasts';
import Programmes from './pages/Programmes';
import Admin from './pages/Admin';

const ICECAST_BASE = import.meta.env.VITE_ICECAST_BASE || '/icecast';

function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [titreEnCours, setTitreEnCours] = useState('En attente du titre...');
  const audioRef = useRef(null);

  const fluxAudio = `${ICECAST_BASE}/stream`;

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch((e) => console.log('Erreur de lecture:', e));
    }
    setIsPlaying(!isPlaying);
  };

  useEffect(() => {
    const fetchTitre = async () => {
      try {
        const response = await fetch(`${ICECAST_BASE}/status-json.xsl`);
        const data = await response.json();
        const source = data?.icestats?.source;
        const title = Array.isArray(source) ? source[0]?.title : source?.title;
        setTitreEnCours(title || 'Titre inconnu');
      } catch (error) {
        console.log('Impossible de récupérer le titre');
      }
    };
    fetchTitre();
    const interval = setInterval(fetchTitre, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <BrowserRouter>
      {/* Le lecteur audio caché */}
      <audio ref={audioRef} src={fluxAudio} preload="none"></audio>

      {/* Menu de navigation */}
      <nav className="bg-gray-800 p-5 flex gap-8 justify-center shadow-md">
        <Link to="/" className="text-gray-300 hover:text-white font-bold transition-colors">Accueil</Link>
        <Link to="/programmes" className="text-gray-300 hover:text-white font-bold transition-colors">Programmes</Link>
        <Link to="/podcasts" className="text-gray-300 hover:text-white font-bold transition-colors">Podcasts</Link>
        <Link to="/admin" className="text-gray-300 hover:text-white font-bold transition-colors">Admin</Link>
      </nav>

      {/* La zone où les pages s'affichent */}
      <div className="p-10 font-sans text-center pb-24">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/podcasts" element={<Podcasts />} />
          <Route path="/programmes" element={<Programmes />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </div>

      {/* Barre du lecteur fixée en bas */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900 text-white p-4 flex justify-between items-center shadow-[0_-4px_10px_rgba(0,0,0,0.5)]">
        <div className="text-base flex items-center gap-2">
          <span>🎵</span>
          <strong className="font-medium">{titreEnCours}</strong>
        </div>
        <button 
          onClick={togglePlay} 
          className={`px-8 py-2 text-lg cursor-pointer text-white border-none rounded-full transition-colors ${
            isPlaying ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
          }`}
        >
          {isPlaying ? '⏸️ Pause' : '▶️ Play'}
        </button>
      </div>
    </BrowserRouter>
  );
}

export default App;