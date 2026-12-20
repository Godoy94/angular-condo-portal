import {
  buildTransactionsCsv,
  formatCurrencyBRL,
  formatDateBR,
  formatDateTimeBR,
  formatMonthLabel,
  generatePickupCode,
} from './formatters';
import { FinancialTransaction } from '../models/condo.models';

describe('formatters utils', () => {
  it('formats BRL currency properly', () => {
    const result = formatCurrencyBRL(1250.5);
    expect(result).toContain('1.250,50');
    expect(result).toContain('R$');
  });

  it('formats YYYY-MM-DD dates in pt-BR', () => {
    expect(formatDateBR('2026-12-20')).toBe('20/12/2026');
    expect(formatDateBR('')).toBe('');
  });

  it('formats ISO datetime strings', () => {
    const formatted = formatDateTimeBR('2026-12-20T14:30:00-03:00');
    expect(formatted).toContain('20/12/2026');
  });

  it('formats month keys into short Portuguese labels', () => {
    expect(formatMonthLabel('2026-07')).toBe('Jul/26');
    expect(formatMonthLabel('2026-12')).toBe('Dez/26');
  });

  it('generates a 6-digit pickup code avoiding existing ones', () => {
    const code = generatePickupCode(['123456', '654321']);
    expect(code).toMatch(/^\d{6}$/);
    expect(['123456', '654321']).not.toContain(code);
  });

  it('builds semicolon-delimited CSV with header and proper escaping', () => {
    const txs: FinancialTransaction[] = [
      {
        id: '1',
        month: '2026-12',
        date: '2026-12-05',
        description: 'Taxa; "especial"',
        category: 'Taxa Condominial',
        type: 'Receita',
        amount: 1000.25,
      },
    ];
    const csv = buildTransactionsCsv(txs);
    const lines = csv.split('\n');
    expect(lines[0]).toBe('Data;Mês;Descrição;Categoria;Tipo;Valor (R$)');
    expect(lines[1]).toContain('05/12/2026;Dez/26;"Taxa; ""especial""";Taxa Condominial;Receita;1000,25');
  });
});
