import React from 'react';
import { motion } from 'framer-motion';

// Helper para verificar se é imagem (pode ser movido para um arquivo de utils depois)
const isImageUrl = (url) => url ? /\.(jpg|jpeg|png|gif|bmp|webp|svg)(\?.*)?$/i.test(url) : false;

// Recebe a URL processada do proxy e se é imagem
const AttachmentViewer = ({ fileToLoad, fileUrl }) => {
  
  const isImage = isImageUrl(fileUrl); // Usa fileUrl original para checar tipo

  if (!fileToLoad) {
    return (
      // Mensagem "Nenhum Anexo" (com print:hidden)
      <div className="mt-8 pt-6 border-t border-gray-300 border-dashed border-gray-300 rounded p-8 text-center text-gray-500 italic print:hidden">
        Nenhum Documento Anexado
      </div>
    );
  }

  return (
    // Seção Anexo (com print:hidden)
    <section className="mt-8 pt-6 border-t border-gray-300 print:hidden">
      <h2 className="text-xl font-bold text-gray-700 mb-4">Anexo</h2>
      {/* Container com largura máxima */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ delay: 0.2 }}
        className="relative mx-auto bg-white border border-gray-200 shadow-lg rounded-lg overflow-hidden max-w-3xl"
      >
        {isImage ? (
          // Imagem com altura automática e max-height
          <img 
            src={fileToLoad} 
            alt="Anexo da OS" 
            className="block w-full h-auto object-contain max-h-[70vh]" // Ajuste max-h como preferir
          />
        ) : (
          // Iframe com altura controlada
          <iframe 
            src={fileToLoad} 
            title="Documento OS" 
            className="w-full h-[80vh] border-none" // Ajuste h-[...] se necessário
          />
        )}
      </motion.div>
    </section>
  );
};

export default AttachmentViewer;