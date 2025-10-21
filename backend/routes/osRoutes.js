const express = require('express');
const router = express.Router();

// 1. ATUALIZE A IMPORTAÇÃO
const { createOS, getOSs, updateOSStatus, getOSById, proxyOsFile, getHistoryOSs, getOSStats, acknowledgeOS } = require('../controllers/osController');
const { protect, isAprovador, isAdmin } = require('../middleware/authMiddleware'); 
const upload = require('../middleware/uploadMiddleware');

router.route('/')
  .post(protect, upload.single('osFile'), createOS)
  .get(protect, getOSs);

router.route('/historico').get(protect, getHistoryOSs);
router.route('/stats').get(protect, isAprovador, getOSStats); 
router.route('/file-proxy').get(protect, proxyOsFile);

// --- ROTA ATUALIZADA ---
// Adicionado middleware 'isAprovador' para segurança
router.route('/:id/acknowledge').put(protect, isAprovador, acknowledgeOS); 
// --- FIM DA ATUALIZAÇÃO ---

router.route('/:id').get(protect, getOSById);
router.route('/:id/status')
  .put(protect, isAprovador, updateOSStatus); 

module.exports = router;