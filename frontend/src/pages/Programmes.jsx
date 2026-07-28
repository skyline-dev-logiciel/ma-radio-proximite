import { useState, useEffect } from 'react';

export default function Programmes() {
  const [programmes, setProgrammes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Formulaire d'ajout
  const [jour, setJour] = useState('');
  const [heure, setHeure] = useState('');
  const [nom, setNom] = useState('');
  const [animateur, setAnimateur] = useState('');
  const [couleur, setCouleur] = useState('bg-blue-500');

  // Admin et Edition
  const [isAdmin, setIsAdmin] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [programmeEnEdition, setProgrammeEnEdition] = useState(null);

  useEffect(() => {
    if (localStorage.getItem('adminToken')) setIsAdmin(true);
    fetchProgrammes();
  }, []);

  const fetchProgrammes = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/programmes');
      const data = await response.json();
      setProgrammes(data);
      setLoading(false);
    } catch (error) { setLoading(false); }
  };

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
      } else { alert(data.message); }
    } catch (error) { alert('Erreur serveur'); }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsAdmin(false);
  };

  const handleAddProgramme = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/programmes', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('adminToken') 
        },
        body: JSON.stringify({ jour, heure, nom, animateur, couleur })
      });
      const nouveauProg = await response.json();
      setProgrammes([...programmes, nouveauProg]);
      
      setJour(''); setHeure(''); setNom(''); setAnimateur(''); setCouleur('bg-blue-500');
    } catch (error) { console.log("Erreur d'ajout"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette émission ?")) return;
    try {
      await fetch(`http://localhost:5000/api/programmes/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer ' + localStorage.getItem('adminToken') }
      });
      setProgrammes(programmes.filter(p => p.id !== id));
    } catch (error) { console.log("Erreur de suppression"); }
  };

  const handleUpdate = async (e, id) => {
    e.preventDefault();
    try {
      const response = await fetch(`http://localhost:5000/api/programmes/${id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + localStorage.getItem('adminToken') 
        },
        body: JSON.stringify({ 
          jour: e.target.jour.value, 
          heure: e.target.heure.value, 
          nom: e.target.nom.value, 
          animateur: e.target.animateur.value, 
          couleur: e.target.couleur.value 
        })
      });
      const progModifie = await response.json();
      setProgrammes(programmes.map(p => p.id === id ? progModifie : p));
      setProgrammeEnEdition(null);
    } catch (error) { console.log("Erreur de modification"); }
  };

  if (loading) return <p className="text-gray-500">Chargement des programmes...</p>;

  const couleurs = ['bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-green-500', 'bg-red-500', 'bg-pink-500'];

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-800 mb-8">📅 Grille des Programmes</h2>

      {/* ZONE ADMIN */}
      <div className="bg-gray-50 p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
        {isAdmin ? (
          <>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-700">➕ Ajouter une émission</h3>
              <button onClick={handleLogout} className="text-sm text-red-500 hover:underline">Se déconnecter</button>
            </div>
            <form onSubmit={handleAddProgramme} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <input type="text" placeholder="Jour (ex: Lundi)" value={jour} onChange={(e) => setJour(e.target.value)} required className="p-3 border rounded-lg" />
              <input type="text" placeholder="Heure (ex: 18h-20h)" value={heure} onChange={(e) => setHeure(e.target.value)} required className="p-3 border rounded-lg" />
              <input type="text" placeholder="Nom de l'émission" value={nom} onChange={(e) => setNom(e.target.value)} required className="p-3 border rounded-lg" />
              <input type="text" placeholder="Animateur" value={animateur} onChange={(e) => setAnimateur(e.target.value)} required className="p-3 border rounded-lg" />
              <select value={couleur} onChange={(e) => setCouleur(e.target.value)} className="p-3 border rounded-lg bg-white">
                {couleurs.map(c => <option key={c} value={c}>{c.replace('bg-', '').replace('-500', '')}</option>)}
              </select>
              <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700">Ajouter</button>
            </form>
          </>
        ) : (
          <>
            <h3 className="text-xl font-bold text-gray-700 mb-4">🔒 Espace Admin</h3>
            <form onSubmit={handleLogin} className="flex gap-4">
              <input type="password" placeholder="Mot de passe admin" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} required className="flex-1 p-3 border rounded-lg" />
              <button type="submit" className="bg-gray-800 text-white px-6 py-3 rounded-lg font-bold hover:bg-gray-900">Connexion</button>
            </form>
          </>
        )}
      </div>

      {/* LISTE DES PROGRAMMES */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {programmes.map((prog) => (
          <div key={prog.id} className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-100">
            {programmeEnEdition === prog.id ? (
              <form onSubmit={(e) => handleUpdate(e, prog.id)} className="p-4 flex flex-col gap-2">
                <input name="jour" defaultValue={prog.jour} className="p-2 border rounded text-sm" required />
                <input name="heure" defaultValue={prog.heure} className="p-2 border rounded text-sm" required />
                <input name="nom" defaultValue={prog.nom} className="p-2 border rounded text-sm" required />
                <input name="animateur" defaultValue={prog.animateur} className="p-2 border rounded text-sm" required />
                <select name="couleur" defaultValue={prog.couleur} className="p-2 border rounded text-sm bg-white">
                  {couleurs.map(c => <option key={c} value={c}>{c.replace('bg-', '').replace('-500', '')}</option>)}
                </select>
                <div className="flex gap-2 mt-2">
                  <button type="submit" className="bg-green-500 text-white px-4 py-1 rounded-lg text-sm flex-1">💾 Sauver</button>
                  <button type="button" onClick={() => setProgrammeEnEdition(null)} className="bg-gray-300 px-4 py-1 rounded-lg text-sm">Annuler</button>
                </div>
              </form>
            ) : (
              <>
                <div className={`h-3 ${prog.couleur}`}></div>
                <div className="p-5 text-left">
                  <div className="text-sm text-gray-500 font-bold mb-2">{prog.jour} | {prog.heure}</div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{prog.nom}</h3>
                  <p className="text-gray-600">Animé par <span className="font-semibold">{prog.animateur}</span></p>
                  
                  {isAdmin && (
                    <div className="flex gap-2 mt-4">
                      <button onClick={() => setProgrammeEnEdition(prog.id)} className="bg-gray-200 text-gray-700 px-3 py-1 rounded-lg text-sm hover:bg-gray-300">✏️ Modifier</button>
                      <button onClick={() => handleDelete(prog.id)} className="bg-red-100 text-red-700 px-3 py-1 rounded-lg text-sm hover:bg-red-200">🗑️ Supprimer</button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}