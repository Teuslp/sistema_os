import React from 'react';

// Recebe 'label' e 'value' como props
const DetailRow = ({ label, value }) => (
  // Adicionado print:text-black para garantir texto preto na impressão
  <div className="grid grid-cols-3 gap-4 py-1 print:text-black"> 
    <div className="font-semibold text-gray-700 print:text-black">{label}</div>
    {/* break-words garante que valores longos quebrem a linha */}
    <div className="col-span-2 text-gray-800 break-words print:text-black">{value || 'Não informado'}</div> 
  </div>
);

export default DetailRow;