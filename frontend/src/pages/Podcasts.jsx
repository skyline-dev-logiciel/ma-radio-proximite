import { useState, useEffect } from 'react';

export default function Podcasts() {
  const [podcasts, setPodcasts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [nouveauTitre, setNouveauTitre] = useState('');
  const [nouvelAnimateur, setNouvelAnimateur] = useState('');
  const [nouvelleDuree, setNouvelleDuree] = useState('');
  const [fichiersAudio, setFichiersAudio] = useState([]);

  const [isAdmin, setIsAdmin] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  
  // État pour gérer la modification d'un podcast
  const [podcastEnEdition, setPodcastEnEdition] = useState(null);

  useEffect(() => {
    if (localStorage.getItem('adminToken')) setIsAdmin(true);
    const fetchPodcasts = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/podcasts');
        const data = await response.json();
        setPodcasts(data);
        setLoading(false);
      } catch (error) { setLoading(false); }
    };
    fetchPodcasts();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput })
      });
      const data = await response.json();
      if (data.success) {
        localStorage.setItem('adminToken', data.token);
        setIsAdmin(true);
      } else { setLoginError(data.message); }
    } catch (error) { setLoginError('Erreur serveur'); }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAdmin(false);
  };

  const handleAddPodcast = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('titre', nouveauTitre);
      formData.append('animateur', nouvelAnimateur);
      formData.append('duree', nouvelleDuree);
      
      for (let i = 0; i < fichiersAudio.length; i++) {
        formData.append('fichiers_audio', fichiersAudio[i]);
      }

      const response = await fetch('http://localhost:5000/api/podcasts', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + localStorage.getItem('adminToken') },
        body: formData
      });

      if (response.status === 403) { handleLogout(); return; }

      const podcastsCrees = await response.json();
      setPodcasts([...podcastsCrees, ...podcasts]);
      
      setNouveauTitre('');
      setNouvelAnimateur('');
      setNouvelleDuree('');
      setFichiersAudio([]);
      e.target.reset();

    } catch (error) { console.log("Erreur d'upload détaillée :", error); }
  };

  // Fonction pour supprimer un podcast
  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer ce podcast ?")) return;

    try {
      await fetch(`http://localhost:5000/api/podcasts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer ' + localStorage.getItem('adminToken') }
      });
      
      setPodcasts(podcasts.filter(pod => pod.id !== id));
    } catch (error) {
      console.log("Erreur de suppression");
    }
  };

  // Fonction pour sauvegarder la modification d'un podcast
  const handleUpdate = async (e, id) => {
    e.preventDefault();
    try {
      const response = await fetch(`http://localhost:5000/api/podcasts/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('adminToken') 
        },
        body: JSON.stringify({ 
          titre: e.target.titre.value, 
          animateur: e.target.animateur.value, 
          duree: e.target.duree.value 
        })
      });

      if (response.status === 403) { handleLogout(); return; }

      const podcastModifie = await response.json();
      setPodcasts(podcasts.map(pod => pod.id === id ? podcastModifie : pod));
      setPodcastEnEdition(null);
    } catch (error) {
      console.log("Erreur de modification");
    }
  };

  if (loading) return <p className="text-gray-500">Chargement des podcasts...</p>;

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-8">🎧 Derniers Podcasts</h2>

      {/* ZONE ADMIN */}
      <div className="bg-gray-50 p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
        {isAdmin ? (
          <>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-700">➕ Ajouter un podcast</h3>
              <button onClick={handleLogout} className="text-sm text-red-500 hover:underline">Se déconnecter</button>
            </div>
            <form onSubmit={handleAddPodcast} className="flex flex-col gap-4">
              <div className="flex flex-col md:flex-row gap-4">
                <input type="text" placeholder="Titre" value={nouveauTitre} onChange={(e) => setNouveauTitre(e.target.value)} required className="flex-1 p-3 border rounded-lg" />
                <input type="text" placeholder="Animateur" value={nouvelAnimateur} onChange={(e) => setNouvelAnimateur(e.target.value)} required className="flex-1 p-3 border rounded-lg" />
                <input type="text" placeholder="Durée" value={nouvelleDuree} onChange={(e) => setNouvelleDuree(e.target.value)} required className="w-full md:w-32 p-3 border rounded-lg" />
              </div>
              <input 
                type="file" 
                accept="audio/*"
                multiple 
                onChange={(e) => setFichiersAudio(e.target.files)} 
                className="p-3 border rounded-lg bg-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 self-start">Uploader & Publier</button>
            </form>
          </>
        ) : (
          <>
            <h3 className="text-xl font-bold text-gray-700 mb-4">🔒 Espace Admin</h3>
            <form onSubmit={handleLogin} className="flex gap-4">
              <input type="password" placeholder="Mot de passe admin" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} required className="flex-1 p-3 border rounded-lg" />
              <button type="submit" className="bg-gray-800 text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-900">Connexion</button>
            </form>
            {loginError && <p className="text-red-500 mt-2">{loginError}</p>}
          </>
        )}
      </div>

      {/* LISTE DES PODCASTS */}
      <div className="space-y-4">
        {podcasts.map((pod) => (
          <div key={pod.id} className="bg-white p-5 rounded-xl shadow-md border border-gray-100">
            {podcastEnEdition === pod.id ? (
              // --- MODE EDITION (Formulaire de modification) ---
              <form onSubmit={(e) => handleUpdate(e, pod.id)} className="flex flex-col gap-3">
                <div className="flex gap-3">
                  <input name="titre" defaultValue={pod.titre} className="flex-1 p-2 border rounded-lg" required />
                  <input name="animateur" defaultValue={pod.animateur} className="flex-1 p-2 border rounded-lg" required />
                  <input name="duree" defaultValue={pod.duree} className="w-24 p-2 border rounded-lg" required />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="bg-green-500 text-white px-4 py-1 rounded-lg text-sm">💾 Sauver</button>
                  <button type="button" onClick={() => setPodcastEnEdition(null)} className="bg-gray-300 text-gray-800 px-4 py-1 rounded-lg text-sm">Annuler</button>
                </div>
              </form>
            ) : (
              // --- MODE AFFICHAGE NORMAL ---
              <>
                <div className="flex justify-between items-center mb-3">
                  <div className="text-left">
                    <h3 className="text-xl font-bold text-gray-800">{pod.titre}</h3>
                    <p className="text-gray-500">Animé par {pod.animateur} - {pod.duree}</p>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-2">
                      <button onClick={() => setPodcastEnEdition(pod.id)} className="bg-gray-200 text-gray-700 px-3 py-1 rounded-lg text-sm hover:bg-gray-300">✏️ Modifier</button>
                      <button onClick={() => handleDelete(pod.id)} className="bg-red-100 text-red-700 px-3 py-1 rounded-lg text-sm hover:bg-red-200">🗑️ Supprimer</button>
                    </div>
                  )}
                </div>
                {pod.fichier_url ? (
                  <audio controls className="w-full mt-2">
                    <source src={`http://localhost:5000${pod.fichier_url}`} type="audio/mpeg" />
                  </audio>
                ) : (
                  <p className="text-sm text-gray-400 italic">Aucun fichier audio.</p>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}