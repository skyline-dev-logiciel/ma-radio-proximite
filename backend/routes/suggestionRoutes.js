const express = require('express');
const router = express.Router();
const suggestionController = require('../controllers/suggestionController');
const verifyAdmin = require('../middlewares/auth');

router.get('/', verifyAdmin, suggestionController.getSuggestions);
router.post('/', suggestionController.createSuggestion);
router.delete('/:id', verifyAdmin, suggestionController.deleteSuggestion);

module.exports = router;
