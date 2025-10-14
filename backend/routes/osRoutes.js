const express = require('express');
const router = express.Router();
const { createOS, getOSs, updateOSStatus } = require('../controllers/osController');
const { protect, isAprovador } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Rota para criar e listar OSs
router.route('/')
  .post(protect, upload.single('osFile'), createOS) // Rota protegida com upload
  .get(protect, getOSs); // Rota protegida

// Rota para aprovar/reprovar OS
router.route('/:id/status')
  .put(protect, isAprovador, updateOSStatus); // Protegida E restrita a aprovadores

module.exports = router;