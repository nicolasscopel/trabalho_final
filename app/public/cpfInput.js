export const MAX_DIGITOS_CPF = 11;
export const MAX_CARACTERES_CPF_FORMATADO = 14;

export function extrairDigitosCpf(valor) {
  return String(valor || '').replace(/\D/g, '').slice(0, MAX_DIGITOS_CPF);
}

export function formatarDigitosCpf(valor) {
  const digitos = extrairDigitosCpf(valor);
  if (digitos.length <= 3) return digitos;
  if (digitos.length <= 6) return `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
  if (digitos.length <= 9) {
    return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
  }
  return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9, 11)}`;
}

export function posicaoCursorAposDigitos(valorFormatado, qtdDigitos) {
  if (qtdDigitos <= 0) return 0;
  let vistos = 0;
  for (let i = 0; i < valorFormatado.length; i++) {
    if (/\d/.test(valorFormatado[i])) {
      vistos++;
      if (vistos === qtdDigitos) {
        return i + 1;
      }
    }
  }
  return valorFormatado.length;
}

export function configurarCampoCpf(input) {
  if (!input) return;
  input.maxLength = MAX_CARACTERES_CPF_FORMATADO;

  input.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Backspace') return;
    const inicio = input.selectionStart;
    const fim = input.selectionEnd;
    if (inicio !== null && fim !== null && inicio === fim && inicio > 0) {
      const anterior = input.value[inicio - 1];
      if (anterior === '.' || anterior === '-') {
        input.setSelectionRange(Math.max(0, inicio - 2), fim);
      }
    }
  });

  input.addEventListener('beforeinput', (ev) => {
    if (
      (ev.inputType !== 'insertText' && ev.inputType !== 'insertCompositionText') ||
      typeof ev.data !== 'string'
    ) {
      return;
    }

    const novosDigitos = ev.data.replace(/\D/g, '');
    if (novosDigitos.length === 0) {
      ev.preventDefault();
      return;
    }

    const inicio = input.selectionStart ?? input.value.length;
    const fim = input.selectionEnd ?? input.value.length;
    const digitosForaDaSelecao = (input.value.slice(0, inicio) + input.value.slice(fim)).replace(
      /\D/g,
      '',
    ).length;

    if (digitosForaDaSelecao >= MAX_DIGITOS_CPF) {
      ev.preventDefault();
    }
  });

  input.addEventListener('paste', (ev) => {
    if (!ev.clipboardData) return;
    ev.preventDefault();
    const colado = ev.clipboardData.getData('text') || '';
    const inicio = input.selectionStart ?? input.value.length;
    const fim = input.selectionEnd ?? input.value.length;
    const antes = input.value.slice(0, inicio).replace(/\D/g, '');
    const depois = input.value.slice(fim).replace(/\D/g, '');
    const digitosColados = colado.replace(/\D/g, '');

    const combinado = (antes + digitosColados + depois).slice(0, MAX_DIGITOS_CPF);
    const formatado = formatarDigitosCpf(combinado);
    input.value = formatado;
    const pos = posicaoCursorAposDigitos(
      formatado,
      Math.min(MAX_DIGITOS_CPF, antes.length + digitosColados.length),
    );
    input.setSelectionRange(pos, pos);
  });

  input.addEventListener('input', () => {
    const bruto = input.value;
    const cursor = input.selectionStart ?? bruto.length;
    const digitosAntes = Math.min(
      MAX_DIGITOS_CPF,
      bruto.slice(0, cursor).replace(/\D/g, '').length,
    );
    const formatado = formatarDigitosCpf(bruto);
    if (input.value !== formatado) {
      input.value = formatado;
      const pos = posicaoCursorAposDigitos(formatado, digitosAntes);
      input.setSelectionRange(pos, pos);
    }
  });
}
