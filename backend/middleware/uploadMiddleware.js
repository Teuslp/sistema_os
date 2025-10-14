const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'sistema_os',
    resource_type: "auto",
    // FORÇA O USO DA SUA PREDEFINIÇÃO PÚBLICA (NÃO ASSINADA)
    upload_preset: 'wuev9sjx',
    // CRIA UMA VERSÃO EM PDF IMEDIATAMENTE APÓS O UPLOAD.
    // ESTA É A FORMA MAIS CONFIÁVEL.
    eager: [{ fetch_format: 'pdf' }],
  },
});

const upload = multer({ storage: storage });

module.exports = upload;