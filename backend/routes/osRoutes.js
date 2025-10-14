const express = require('express');
const router = express.Router();

// 1. ATUALIZE A LINHA DE IMPORTAÇÃO
const { createOS, getOSs, updateOSStatus, getOSById, proxyOsFile, getHistoryOSs } = require('../controllers/osController');
const { protect, isAprovador } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Rota para criar (POST) e listar OSs pendentes (GET)
router.route('/')
  .post(protect, upload.single('osFile'), createOS)
  .get(protect, getOSs);

// =============================================================
// 2. NOVA ROTA PARA O HISTÓRICO
// =============================================================
router.route('/historico').get(protect, getHistoryOSs);

router.route('/:id').get(protect, getOSById);

router.route('/:id/status')
  .put(protect, isAprovador, updateOSStatus);

router.route('/file-proxy').get(protect, proxyOsFile);

module.exports = router;