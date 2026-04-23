const express = require('express');
const router = express.Router();
const brandController = require('../controllers/brandController');

// Create a new brand
router.post('/', brandController.createBrand);

// Get all brands with optional filters
router.get('/', brandController.getBrands);

// Get dashboard summary
router.get('/summary', brandController.getSummary);

// Get a single brand by ID
router.get('/:id', brandController.getSingleBrand);

// Update brand status
router.patch('/:id/status', brandController.updateStatus);

// Add a note to a brand
router.post('/:id/notes', brandController.addNote);

module.exports = router;