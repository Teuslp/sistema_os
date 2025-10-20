const express = require('express');
const router = express.Router();

const { createOS, getOSs, updateOSStatus, getOSById, proxyOsFile, getHistoryOSs, getOSStats } = require('../controllers/osController');
const { protect, isAprovador } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Rota para criar (POST) e listar OSs pendentes (GET)
router.route('/')
  .post(protect, upload.single('osFile'), createOS)
  .get(protect, getOSs);

// --- ORDEM CORRIGIDA ---
// Rotas específicas vêm PRIMEIRO
router.route('/historico').get(protect, getHistoryOSs);
router.route('/stats').get(protect, isAprovador, getOSStats);
router.route('/file-proxy').get(protect, proxyOsFile);

// A rota dinâmica com :id vem DEPOIS das específicas
router.route('/:id').get(protect, getOSById);

// Rota para aprovar/reprovar uma OS
router.route('/:id/status')
  .put(protect, isAprovador, updateOSStatus);

module.exports = router;