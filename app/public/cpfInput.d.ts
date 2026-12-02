export declare const MAX_DIGITOS_CPF = 11;
export declare const MAX_CARACTERES_CPF_FORMATADO = 14;
export declare function extrairDigitosCpf(valor: unknown): string;
export declare function formatarDigitosCpf(valor: unknown): string;
export declare function posicaoCursorAposDigitos(valorFormatado: string, qtdDigitos: number): number;
export declare function configurarCampoCpf(input: unknown): void;
