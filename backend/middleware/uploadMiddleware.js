const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'sistema_os',
    resource_type: "auto",
    upload_preset: 'wuev9sjx', // Apenas garante que seja público
  },
});

const upload = multer({ storage: storage });

module.exports = upload;