const cron = require('node-cron');
const OS = require('../models/osModel');
const cloudinary = require('../config/cloudinary');

// Agenda a tarefa para rodar todos os dias às 2:00 da manhã
// A string '0 2 * * *' é a sintaxe do cron: (minuto hora dia-do-mês mês dia-da-semana)
const cleanupJob = cron.schedule('0 2 * * *', async () => {
  console.log('-------------------------------------');
  console.log('Executando rotina de limpeza de arquivos antigos...');
  
  // 1. Define a data de corte: 180 dias atrás a partir de hoje
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - 180);

  try {
    // 2. Encontra todas as OSs finalizadas e mais antigas que a data de corte
    const oldOSs = await OS.find({
      status: { $in: ['Aprovada', 'Reprovada'] }, // Apenas OSs finalizadas
      updatedAt: { $lt: cutoffDate }, // Mais antigas que 180 dias
      cloudinary_id: { $ne: null } // E que ainda possuem um arquivo no Cloudinary
    });

    if (oldOSs.length === 0) {
      console.log('Nenhum arquivo antigo para limpar.');
      console.log('-------------------------------------');
      return;
    }

    console.log(`Encontrados ${oldOSs.length} arquivos para limpar.`);

    // 3. Itera sobre cada OS encontrada e executa a limpeza
    for (const os of oldOSs) {
      try {
        console.log(`Deletando arquivo: ${os.cloudinary_id} da OS: ${os.title}`);
        
        // Deleta o arquivo do Cloudinary usando seu ID público
        await cloudinary.uploader.destroy(os.cloudinary_id);

        // Atualiza o registro no nosso banco de dados, removendo as referências ao arquivo
        os.fileUrl = '';
        os.cloudinary_id = null;
        await os.save();

        console.log(`Arquivo ${os.cloudinary_id} deletado com sucesso.`);
      } catch (err) {
        console.error(`Falha ao deletar o arquivo ${os.cloudinary_id}:`, err);
        // O loop continua mesmo que um arquivo falhe
      }
    }

    console.log('Rotina de limpeza de arquivos concluída.');
    console.log('-------------------------------------');

  } catch (error) {
    console.error('Erro geral na rotina de limpeza de arquivos:', error);
  }
});

module.exports = cleanupJob;