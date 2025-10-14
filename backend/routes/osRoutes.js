const express = require('express');
const router = express.Router();

// Imports from Controller
const { createOS, getOSs, updateOSStatus, getOSById, proxyOsFile } = require('../controllers/osController');

// ✅ CORRECT: Only ONE line importing all functions from authMiddleware
const { protect, isAprovador } = require('../middleware/authMiddleware');

// Imports from Middleware
const upload = require('../middleware/uploadMiddleware');

// Route to create and list OSs
router.route('/')
  .post(protect, upload.single('osFile'), createOS)
  .get(protect, getOSs);

// Route to get a specific OS by ID
router.route('/:id').get(protect, getOSById);

// Route to approve/reject an OS
router.route('/:id/status')
  .put(protect, isAprovador, updateOSStatus);

// Route for the file proxy
router.route('/file-proxy').get(protect, proxyOsFile);

module.exports = router;