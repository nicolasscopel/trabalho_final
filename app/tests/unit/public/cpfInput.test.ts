import { describe, expect, it } from 'vitest';
import {
  MAX_CARACTERES_CPF_FORMATADO,
  MAX_DIGITOS_CPF,
  configurarCampoCpf,
  extrairDigitosCpf,
  formatarDigitosCpf,
  posicaoCursorAposDigitos,
} from '../../../public/cpfInput.js';

class FakeCpfInput {
  value = '';
  maxLength = -1;
  selectionStart: number | null = 0;
  selectionEnd: number | null = 0;
  readonly #listeners = new Map<string, Array<(ev: Record<string, unknown>) => void>>();

  addEventListener(tipo: string, handler: (ev: Record<string, unknown>) => void): void {
    const lista = this.#listeners.get(tipo) ?? [];
    lista.push(handler);
    this.#listeners.set(tipo, lista);
  }

  setSelectionRange(inicio: number, fim: number): void {
    this.selectionStart = inicio;
    this.selectionEnd = fim;
  }

  disparar(tipo: string, evento: Record<string, unknown> = {}): boolean {
    let cancelado = false;
    const ev = {
      ...evento,
      preventDefault() {
        cancelado = true;
      },
    };
    for (const fn of this.#listeners.get(tipo) ?? []) {
      fn(ev);
    }
    return !cancelado;
  }

  digitarCaractere(ch: string): void {
    const permitido = this.disparar('beforeinput', { inputType: 'insertText', data: ch });
    if (!permitido) return;
    const ini = this.selectionStart ?? this.value.length;
    const fim = this.selectionEnd ?? this.value.length;
    this.value = this.value.slice(0, ini) + ch + this.value.slice(fim);
    const pos = ini + ch.length;
    this.setSelectionRange(pos, pos);
    this.disparar('input');
  }
}

describe('cpfInput (limite de 11 dígitos no frontend)', () => {
  it('extrai no máximo 11 dígitos numéricos', () => {
    expect(extrairDigitosCpf('123.456.789-09999')).toBe('12345678909');
    expect(extrairDigitosCpf('abc1234567890123xyz')).toHaveLength(MAX_DIGITOS_CPF);
  });

  it('formata progressivamente até 11 dígitos', () => {
    expect(formatarDigitosCpf('123')).toBe('123');
    expect(formatarDigitosCpf('1234')).toBe('123.4');
    expect(formatarDigitosCpf('1234567')).toBe('123.456.7');
    expect(formatarDigitosCpf('12345678909')).toBe('123.456.789-09');
    expect(formatarDigitosCpf('12345678909876')).toBe('123.456.789-09');
  });

  it('calcula posição do cursor após a quantidade de dígitos informada', () => {
    expect(posicaoCursorAposDigitos('123.456.789-09', 0)).toBe(0);
    expect(posicaoCursorAposDigitos('123.456.789-09', 3)).toBe(3);
    expect(posicaoCursorAposDigitos('123.456.789-09', 4)).toBe(5);
    expect(posicaoCursorAposDigitos('123.456.789-09', 11)).toBe(14);
  });

  it('bloqueia digitação acima de 11 dígitos e caracteres não numéricos', () => {
    const input = new FakeCpfInput();
    configurarCampoCpf(input);
    expect(input.maxLength).toBe(MAX_CARACTERES_CPF_FORMATADO);

    for (const ch of '12a3456-789.09567') {
      input.digitarCaractere(ch);
    }

    expect(input.value).toBe('123.456.789-09');
    expect(extrairDigitosCpf(input.value)).toBe('12345678909');

    // Mesmo posicionando o cursor no meio, não deve aceitar o 12º dígito sem seleção
    input.setSelectionRange(4, 4);
    input.digitarCaractere('8');
    expect(input.value).toBe('123.456.789-09');

    // Mas se selecionar tudo, permite substituir
    input.setSelectionRange(0, input.value.length);
    input.digitarCaractere('9');
    expect(input.value).toBe('9');
  });

  it('trunca colagem (paste) para no máximo 11 dígitos com ou sem máscara', () => {
    const input = new FakeCpfInput();
    configurarCampoCpf(input);

    input.disparar('paste', {
      clipboardData: { getData: () => '  987.654.321-00999  ' },
    });
    expect(input.value).toBe('987.654.321-00');
  });
});
