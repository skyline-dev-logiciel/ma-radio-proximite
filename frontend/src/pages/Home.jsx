import { useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export default function Home() {
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus('');
    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/suggestions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom, email, message }),
      });

      if (!response.ok) {
        const error = await response.json();
        setStatus(error.error || 'Impossible d’envoyer la suggestion.');
      } else {
        setNom('');
        setEmail('');
        setMessage('');
        setStatus('Merci pour votre suggestion !');
      }
    } catch (err) {
      setStatus('Erreur réseau, réessayez plus tard.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 text-left">
      <section className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
        <h2 className="text-4xl font-bold text-gray-900 mb-4">Bienvenue sur la radio</h2>
        <p className="text-gray-600 leading-relaxed">
          Écoutez le flux en direct, découvrez nos programmes et partagez vos idées.
          Proposez un thème, une émission ou une playlist pour aider à améliorer la radio.
        </p>
      </section>

      <section className="rounded-3xl border border-blue-200 bg-blue-50 p-8 shadow-sm">
        <h3 className="text-3xl font-semibold text-blue-900 mb-4">🎧 Envoyez une suggestion</h3>
        <p className="text-blue-700 mb-6">Votre message est envoyé directement au dashboard admin pour relecture.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <input
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Votre nom"
              className="rounded-2xl border border-blue-200 bg-white px-4 py-3 w-full"
            />
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="Votre email"
              className="rounded-2xl border border-blue-200 bg-white px-4 py-3 w-full"
            />
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Décrivez votre suggestion (obligatoire)"
            rows="6"
            required
            className="w-full rounded-3xl border border-blue-200 bg-white px-4 py-4"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-3xl bg-blue-600 px-6 py-3 text-white font-semibold hover:bg-blue-700 disabled:opacity-60"
          >
            {submitting ? 'Envoi en cours...' : 'Envoyer ma suggestion'}
          </button>
          {status && <p className="text-sm text-blue-900">{status}</p>}
        </form>
      </section>
    </div>
  );
}
