/* Monta o "Pix copia e cola" (padrão BR Code do Banco Central), sem taxa e sem intermediário */
window.pixCopiaECola = ({ chave, nome, cidade, valor, txid }) => {
  const c = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const limpa = (t, n) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ]/g, '').slice(0, n);
  let p = c('00', '01') + c('26', c('00', 'br.gov.bcb.pix') + c('01', chave)) + c('52', '0000') + c('53', '986') + c('54', valor.toFixed(2)) + c('58', 'BR') + c('59', limpa(nome, 25)) + c('60', limpa(cidade, 15)) + c('62', c('05', txid.replace(/[^A-Za-z0-9]/g, '').slice(0, 25))) + '6304';
  let r = 0xFFFF; for (const ch of p) { r ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) r = r & 0x8000 ? (r << 1) ^ 0x1021 : r << 1; r &= 0xFFFF; }
  return p + r.toString(16).toUpperCase().padStart(4, '0');
};
