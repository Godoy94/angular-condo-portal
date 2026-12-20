export type UserRole = 'sindico' | 'morador';

export interface ActiveProfile {
  role: UserRole;
  name: string;
  unit: string;
  roleLabel: string;
}

export type NoticeCategory = 'Manutenção' | 'Segurança' | 'Assembleia' | 'Convivência';

export interface Notice {
  id: string;
  title: string;
  category: NoticeCategory;
  content: string;
  author: string;
  createdAt: string; // ISO string
  pinned: boolean;
}

export type ReservationPeriod = 'Manhã' | 'Tarde' | 'Noite';
export type ReservationStatus = 'Confirmada' | 'Cancelada';

export interface CommonArea {
  id: string;
  name: string;
  description: string;
  capacity: number;
  fee: number;
  rules: string[];
  accent: string;
}

export interface Reservation {
  id: string;
  areaId: string;
  date: string; // YYYY-MM-DD
  period: ReservationPeriod;
  unit: string;
  residentName: string;
  guests: number;
  notes: string;
  status: ReservationStatus;
  createdAt: string;
}

export type PackageStatus = 'Aguardando retirada' | 'Retirada';

export interface CondoPackage {
  id: string;
  unit: string;
  residentName: string;
  carrier: string;
  trackingCode: string;
  pickupCode: string;
  notes: string;
  status: PackageStatus;
  receivedAt: string;
  pickedUpBy?: string;
  pickedUpAt?: string;
}

export type OccurrenceCategory = 'Hidráulica' | 'Elétrica' | 'Elevador' | 'Limpeza' | 'Convivência';
export type OccurrencePriority = 'Baixa' | 'Média' | 'Alta';
export type OccurrenceStatus = 'Aberta' | 'Em andamento' | 'Resolvida';

export interface OccurrenceComment {
  id: string;
  author: string;
  role: UserRole;
  text: string;
  createdAt: string;
}

export interface Occurrence {
  id: string;
  title: string;
  category: OccurrenceCategory;
  priority: OccurrencePriority;
  location: string;
  description: string;
  reportedBy: string;
  unit: string;
  status: OccurrenceStatus;
  createdAt: string;
  comments: OccurrenceComment[];
}

export type PollStatus = 'Ativa' | 'Encerrada';

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  status: PollStatus;
  deadline: string; // YYYY-MM-DD
  quorumTarget: number;
  totalUnits: number;
  options: PollOption[];
  votedUnits: Record<string, string>; // unit -> optionId
  createdAt: string;
}

export type TransactionType = 'Receita' | 'Despesa';
export type ExpenseCategory =
  | 'Folha & Portaria'
  | 'Água & Energia'
  | 'Manutenção'
  | 'Limpeza'
  | 'Fundo de Reserva'
  | 'Taxa Condominial'
  | 'Reservas & Outros';

export interface FinancialTransaction {
  id: string;
  month: string; // YYYY-MM
  date: string; // YYYY-MM-DD
  description: string;
  category: ExpenseCategory;
  type: TransactionType;
  amount: number;
}

export interface MonthlyFinancialSummary {
  month: string; // YYYY-MM
  label: string; // e.g. 'Jul/26'
  receitas: number;
  despesas: number;
  saldo: number;
  inadimplenciaPct: number;
}

export interface CondoState {
  profileRole: UserRole;
  notices: Notice[];
  reservations: Reservation[];
  packages: CondoPackage[];
  occurrences: Occurrence[];
  polls: Poll[];
  transactions: FinancialTransaction[];
  reserveFundBalance: number;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  error?: string;
  data?: T;
}
