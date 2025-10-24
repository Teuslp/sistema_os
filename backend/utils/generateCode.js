/**
 * Gera um código numérico aleatório de 6 dígitos.
 * @returns {string} O código de 6 dígitos como string.
 */
const generateSixDigitCode = () => {
  // Gera um número entre 100000 e 999999
  return Math.floor(100000 + Math.random() * 900000).toString();
};

module.exports = {
  generateSixDigitCode,
};