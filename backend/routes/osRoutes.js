const express = require('express');
const router = express.Router();

const { createOS, getOSs, updateOSStatus, getOSById, proxyOsFile, getHistoryOSs, getOSStats } = require('../controllers/osController');
const { protect, isAprovador } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .post(protect, upload.single('osFile'), createOS)
  .get(protect, getOSs);

router.route('/historico').get(protect, getHistoryOSs);

// =============================================================
// NOVA ROTA PARA AS ESTATÍSTICAS (Protegida e só para Aprovadores)
// =============================================================
router.route('/stats').get(protect, isAprovador, getOSStats);

router.route('/:id').get(protect, getOSById);

router.route('/:id/status')
  .put(protect, isAprovador, updateOSStatus);

router.route('/file-proxy').get(protect, proxyOsFile);

module.exports = router;