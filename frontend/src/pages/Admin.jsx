import { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '/api';
const ADMIN_TOKEN_KEY = 'adminToken';

const colourOptions = [
  'bg-blue-500',
  'bg-purple-500',
  'bg-orange-500',
  'bg-green-500',
  'bg-red-500',
  'bg-pink-500',
];

export default function Admin() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [podcasts, setPodcasts] = useState([]);
  const [programmes, setProgrammes] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loginError, setLoginError] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [newPodcast, setNewPodcast] = useState({ titre: '', animateur: '', duree: '' });
  const [newPodcastFiles, setNewPodcastFiles] = useState([]);
  const [newProgramme, setNewProgramme] = useState({ jour: '', heure: '', nom: '', animateur: '', couleur: colourOptions[0] });

const getAuthHeaders = () => {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

  useEffect(() => {
    if (localStorage.getItem(ADMIN_TOKEN_KEY)) {
      setIsAdmin(true);
    }
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const podcastRes = await fetch(`${API_BASE}/podcasts`);
      const programmeRes = await fetch(`${API_BASE}/programmes`);
      const [podcastData, programmeData] = await Promise.all([podcastRes.json(), programmeRes.json()]);
      setPodcasts(podcastData);
      setProgrammes(programmeData);

      if (localStorage.getItem(ADMIN_TOKEN_KEY)) {
        const suggestionRes = await fetch(`${API_BASE}/suggestions`, { headers: getAuthHeaders() });
        if (suggestionRes.ok) {
          const suggestionData = await suggestionRes.json();
          setSuggestions(Array.isArray(suggestionData) ? suggestionData : []);
        } else {
          setSuggestions([]);
        }
      } else {
        setSuggestions([]);
      }
    } catch (error) {
      console.error('Impossible de charger les données admin', error);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await response.json();
      if (data.success) {
        localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
        setLoginError('');
        setIsAdmin(true);
        await fetchRecords();
      } else {
        setLoginError(data.message || 'Échec de l’authentification');
      }
    } catch (error) {
      setLoginError('Erreur serveur');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setIsAdmin(false);
    setSelectedTab('overview');
  };

  const postAuthorized = async (path, options = {}) => {
    const headers = { ...options.headers, ...getAuthHeaders() };
    return fetch(`${API_BASE}${path}`, { ...options, headers });
  };

  const handleAddPodcast = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('titre', newPodcast.titre);
      formData.append('animateur', newPodcast.animateur);
      formData.append('duree', newPodcast.duree);
      Array.from(newPodcastFiles).forEach((file) => formData.append('fichiers_audio', file));

      const response = await postAuthorized('/podcasts', { method: 'POST', body: formData });
      if (response.status === 403) {
        handleLogout();
        return;
      }

      const created = await response.json();
      setPodcasts((prev) => [...created, ...prev]);
      setNewPodcast({ titre: '', animateur: '', duree: '' });
      setNewPodcastFiles([]);
      setSelectedTab('podcasts');
    } catch (error) {
      console.error('Erreur ajout podcast', error);
    }
  };

  const handleAddProgramme = async (e) => {
    e.preventDefault();
    try {
      const response = await postAuthorized('/programmes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProgramme),
      });
      if (response.status === 403) {
        handleLogout();
        return;
      }
      const created = await response.json();
      setProgrammes((prev) => [...prev, created]);
      setNewProgramme({ jour: '', heure: '', nom: '', animateur: '', couleur: colourOptions[0] });
      setSelectedTab('programmes');
    } catch (error) {
      console.error('Erreur ajout programme', error);
    }
  };

  const handleDeleteSuggestion = async (id) => {
    if (!window.confirm('Supprimer cette suggestion ?')) return;
    try {
      const response = await postAuthorized(`/suggestions/${id}`, { method: 'DELETE' });
      if (response.status === 403) {
        handleLogout();
        return;
      }
      setSuggestions((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error('Erreur suppression suggestion', error);
    }
  };

  const handleDeletePodcast = async (id) => {
    if (!window.confirm('Supprimer ce podcast ?')) return;
    try {
      const response = await postAuthorized(`/podcasts/${id}`, { method: 'DELETE' });
      if (response.status === 403) {
        handleLogout();
        return;
      }
      setPodcasts((prev) => prev.filter((pod) => pod.id !== id));
    } catch (error) {
      console.error('Erreur suppression podcast', error);
    }
  };

  const handleDeleteProgramme = async (id) => {
    if (!window.confirm('Supprimer ce programme ?')) return;
    try {
      const response = await postAuthorized(`/programmes/${id}`, { method: 'DELETE' });
      if (response.status === 403) {
        handleLogout();
        return;
      }
      setProgrammes((prev) => prev.filter((prog) => prog.id !== id));
    } catch (error) {
      console.error('Erreur suppression programme', error);
    }
  };

  const totalPodcasts = podcasts.length;
  const totalProgrammes = programmes.length;

  if (loading) {
    return <div className="max-w-5xl mx-auto p-8">Chargement du dashboard admin...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Dashboard Admin</h1>
            <p className="text-gray-600 mt-2">Gérez les podcasts, la grille des programmes et accédez rapidement aux statistiques.</p>
          </div>
          {isAdmin ? (
            <button onClick={handleLogout} className="rounded-full bg-red-600 text-white px-5 py-3 hover:bg-red-700">Se déconnecter</button>
          ) : null}
        </div>
      </div>

      {!isAdmin ? (
        <div className="bg-white shadow-lg rounded-3xl border border-gray-200 p-8 max-w-2xl mx-auto">
          <h2 className="text-2xl font-semibold mb-4">Connexion admin</h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              type="password"
              placeholder="Mot de passe"
              className="w-full rounded-2xl border border-gray-300 px-4 py-3 focus:border-blue-500 focus:outline-none"
              required
            />
            <button className="w-full rounded-2xl bg-blue-600 text-white px-5 py-3 hover:bg-blue-700">Se connecter</button>
            {loginError && <p className="text-red-600">{loginError}</p>}
          </form>
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-500 uppercase">Total Podcasts</p>
              <p className="mt-3 text-4xl font-bold text-gray-900">{totalPodcasts}</p>
            </div>
            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-500 uppercase">Total Programmes</p>
              <p className="mt-3 text-4xl font-bold text-gray-900">{totalProgrammes}</p>
            </div>
            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-500 uppercase">Vue</p>
              <p className="mt-3 text-2xl font-semibold text-gray-900">{selectedTab === 'overview' ? 'Résumé' : selectedTab === 'podcasts' ? 'Podcasts' : selectedTab === 'programmes' ? 'Programmes' : 'Suggestions'}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mb-8">
            {['overview', 'podcasts', 'programmes', 'suggestions'].map((tab) => (
              <button
                key={tab}
                onClick={() => setSelectedTab(tab)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${selectedTab === tab ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                {tab === 'overview' ? 'Aperçu' : tab === 'podcasts' ? 'Podcasts' : tab === 'programmes' ? 'Programmes' : 'Suggestions'}
              </button>
            ))}
          </div>

          {selectedTab === 'overview' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-semibold mb-4">Actions rapides</h2>
                <p className="text-gray-600 mb-4">Créez un podcast ou un programme directement depuis le dashboard.</p>
                <div className="grid gap-4">
                  <button onClick={() => setSelectedTab('podcasts')} className="w-full rounded-2xl bg-blue-600 px-5 py-3 text-white hover:bg-blue-700">Ajouter un podcast</button>
                  <button onClick={() => setSelectedTab('programmes')} className="w-full rounded-2xl bg-green-600 px-5 py-3 text-white hover:bg-green-700">Ajouter un programme</button>
                </div>
              </div>
              <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-semibold mb-4">Dernières actualités</h2>
                <p className="text-gray-600">Vous pouvez gérer l’ensemble de votre flux radio au même endroit : podcasts, programmes et accès admin.</p>
              </div>
            </div>
          )}

          {selectedTab === 'podcasts' && (
            <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
              <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-semibold mb-4">Liste des podcasts</h2>
                <div className="space-y-4">
                  {podcasts.map((pod) => (
                    <div key={pod.id} className="rounded-3xl border border-gray-100 p-4">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{pod.titre}</h3>
                          <p className="text-sm text-gray-500">{pod.animateur} · {pod.duree}</p>
                        </div>
                        <button onClick={() => handleDeletePodcast(pod.id)} className="rounded-full bg-red-100 px-4 py-2 text-red-700 hover:bg-red-200">Supprimer</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-semibold mb-4">Créer un nouveau podcast</h2>
                <form onSubmit={handleAddPodcast} className="space-y-4">
                  <input value={newPodcast.titre} onChange={(e) => setNewPodcast({ ...newPodcast, titre: e.target.value })} placeholder="Titre" className="w-full rounded-2xl border border-gray-300 px-4 py-3" required />
                  <input value={newPodcast.animateur} onChange={(e) => setNewPodcast({ ...newPodcast, animateur: e.target.value })} placeholder="Animateur" className="w-full rounded-2xl border border-gray-300 px-4 py-3" required />
                  <input value={newPodcast.duree} onChange={(e) => setNewPodcast({ ...newPodcast, duree: e.target.value })} placeholder="Durée" className="w-full rounded-2xl border border-gray-300 px-4 py-3" required />
                  <label className="block text-sm font-medium text-gray-700">Fichiers audio</label>
                  <input type="file" multiple accept="audio/*" onChange={(e) => setNewPodcastFiles(e.target.files)} className="w-full rounded-2xl border border-gray-300 bg-white p-3" />
                  <button type="submit" className="w-full rounded-2xl bg-blue-600 px-5 py-3 text-white hover:bg-blue-700">Publier le podcast</button>
                </form>
              </div>
            </div>
          )}

          {selectedTab === 'programmes' && (
            <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
              <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-semibold mb-4">Liste des programmes</h2>
                <div className="space-y-4">
                  {programmes.map((prog) => (
                    <div key={prog.id} className="rounded-3xl border border-gray-100 p-4">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{prog.nom}</h3>
                          <p className="text-sm text-gray-500">{prog.jour} · {prog.heure}</p>
                          <p className="text-sm text-gray-500">{prog.animateur}</p>
                        </div>
                        <button onClick={() => handleDeleteProgramme(prog.id)} className="rounded-full bg-red-100 px-4 py-2 text-red-700 hover:bg-red-200">Supprimer</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-semibold mb-4">Créer un nouveau programme</h2>
                <form onSubmit={handleAddProgramme} className="space-y-4">
                  <input value={newProgramme.jour} onChange={(e) => setNewProgramme({ ...newProgramme, jour: e.target.value })} placeholder="Jour" className="w-full rounded-2xl border border-gray-300 px-4 py-3" required />
                  <input value={newProgramme.heure} onChange={(e) => setNewProgramme({ ...newProgramme, heure: e.target.value })} placeholder="Heure" className="w-full rounded-2xl border border-gray-300 px-4 py-3" required />
                  <input value={newProgramme.nom} onChange={(e) => setNewProgramme({ ...newProgramme, nom: e.target.value })} placeholder="Nom de l'émission" className="w-full rounded-2xl border border-gray-300 px-4 py-3" required />
                  <input value={newProgramme.animateur} onChange={(e) => setNewProgramme({ ...newProgramme, animateur: e.target.value })} placeholder="Animateur" className="w-full rounded-2xl border border-gray-300 px-4 py-3" required />
                  <select value={newProgramme.couleur} onChange={(e) => setNewProgramme({ ...newProgramme, couleur: e.target.value })} className="w-full rounded-2xl border border-gray-300 bg-white px-4 py-3">
                    {colourOptions.map((colour) => (
                      <option key={colour} value={colour}>{colour.replace('bg-', '').replace('-500', '')}</option>
                    ))}
                  </select>
                  <button type="submit" className="w-full rounded-2xl bg-green-600 px-5 py-3 text-white hover:bg-green-700">Ajouter le programme</button>
                </form>
              </div>
            </div>
          )}

          {selectedTab === 'suggestions' && (
            <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
              <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-semibold mb-4">Suggestions des auditeurs</h2>
                {suggestions.length === 0 ? (
                  <p className="text-gray-600">Aucune suggestion pour le moment.</p>
                ) : (
                  <div className="space-y-4">
                    {suggestions.map((suggestion) => (
                      <div key={suggestion.id} className="rounded-3xl border border-gray-100 p-4">
                        <div className="flex justify-between gap-3">
                          <div>
                            <p className="font-semibold text-gray-900">{suggestion.nom || 'Anonyme'}</p>
                            <p className="text-sm text-gray-500">{suggestion.email || 'Email non renseigné'}</p>
                          </div>
                          <button
                            onClick={() => handleDeleteSuggestion(suggestion.id)}
                            className="rounded-full bg-red-100 px-4 py-2 text-red-700 hover:bg-red-200"
                          >
                            Supprimer
                          </button>
                        </div>
                        <p className="mt-3 text-gray-700">{suggestion.message}</p>
                        <p className="mt-3 text-sm text-gray-500">{new Date(suggestion.created_at).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-semibold mb-4">Pourquoi c’est utile</h2>
                <p className="text-gray-600">Les suggestions permettent de connaître les attentes du public et d’améliorer les programmes en temps réel.</p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
