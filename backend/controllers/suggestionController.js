const suggestionModel = require('../models/suggestionModel');

async function getSuggestions(req, res) {
  try {
    const suggestions = await suggestionModel.getAllSuggestions();
    res.json(suggestions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function createSuggestion(req, res) {
  try {
    const { nom, email, message } = req.body;
    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Le message de suggestion est requis.' });
    }
    const suggestion = await suggestionModel.createSuggestion(nom, email, message);
    res.status(201).json(suggestion);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

async function deleteSuggestion(req, res) {
  try {
    const { id } = req.params;
    const suggestion = await suggestionModel.deleteSuggestion(id);
    if (!suggestion) {
      return res.status(404).json({ error: 'Suggestion non trouvée.' });
    }
    res.json({ message: 'Suggestion supprimée.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  getSuggestions,
  createSuggestion,
  deleteSuggestion,
};
