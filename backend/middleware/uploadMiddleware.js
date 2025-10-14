const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'sistema_os', // Nome da pasta onde os arquivos serão salvos no Cloudinary
    allowed_formats: ['pdf', 'doc', 'docx', 'png', 'jpg'], // Formatos permitidos
    // 'public_id' define o nome do arquivo. Aqui, mantemos o nome original.
    public_id: (req, file) => file.originalname.split('.')[0],
  },
});

const upload = multer({ storage: storage });

module.exports = upload;