import { FinancialTransaction } from '../models/condo.models';

const MONTH_SHORT_PT: Record<string, string> = {
  '01': 'Jan',
  '02': 'Fev',
  '03': 'Mar',
  '04': 'Abr',
  '05': 'Mai',
  '06': 'Jun',
  '07': 'Jul',
  '08': 'Ago',
  '09': 'Set',
  '10': 'Out',
  '11': 'Nov',
  '12': 'Dez',
};

export function formatCurrencyBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDateBR(dateStr: string): string {
  if (!dateStr) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  }
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatDateTimeBR(isoStr: string): string {
  const date = new Date(isoStr);
  if (Number.isNaN(date.getTime())) return isoStr;
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-');
  const shortMonth = MONTH_SHORT_PT[month] ?? month;
  return `${shortMonth}/${year.slice(-2)}`;
}

export function generatePickupCode(existingCodes: string[] = []): string {
  const existing = new Set(existingCodes);
  for (let attempt = 0; attempt < 50; attempt++) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    if (!existing.has(code)) {
      return code;
    }
  }
  return String(Date.now()).slice(-6);
}

export function buildTransactionsCsv(transactions: FinancialTransaction[]): string {
  const header = ['Data', 'Mês', 'Descrição', 'Categoria', 'Tipo', 'Valor (R$)'];
  const escapeCell = (value: string | number): string => {
    const str = String(value);
    if (str.includes(';') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const rows = transactions.map((tx) =>
    [
      formatDateBR(tx.date),
      formatMonthLabel(tx.month),
      tx.description,
      tx.category,
      tx.type,
      tx.amount.toFixed(2).replace('.', ','),
    ]
      .map(escapeCell)
      .join(';'),
  );
  return [header.join(';'), ...rows].join('\n');
}
