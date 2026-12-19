export type Patient = { id: number; name: string; guardian: string; phone: string; prior: boolean };
export type Kind = 'INDIVIDUAL' | 'ANAMNESE' | 'PACOTE';
export type Method = 'DINHEIRO' | 'PIX' | 'CARTAO';
export type Status = 'AGENDADA' | 'CONFIRMADA' | 'REALIZADA' | 'FALTOU' | 'CANCELADA';
export type Bill = {
  id: number;
  patientId: number;
  kind: Kind;
  method: Method;
  amount: number;
  due: string | null;
  paidOn: string | null;
  completed: number;
  voided: boolean;
};
export type Visit = {
  id: number;
  billId: number;
  ordinal: number;
  starts: string;
  status: Status;
  notes: string;
  report: string;
};
export type Anamnesis = {
  patientId: number;
  hobbies: string;
  socialization: string;
  medicalProcedure: boolean | null;
  medicalProcedureDetails: string;
  medicationUse: boolean | null;
  medicationDetails: string;
  substanceUse: boolean | null;
  previousTherapy: boolean | null;
  additionalProblem: boolean | null;
  additionalProblemDetails: string;
  symptomsOnset: string;
  triggeringFactors: string;
  clinicalProgress: string;
  familyHistory: string;
  intrafamilialDynamics: string;
  sociofamilialDynamics: string;
  socioculturalDynamics: string;
  familyGenogram: string;
  childhoodHistory: string;
  psychicDynamics: string;
  emotionalAspects: string;
};
export type State = {
  name: string;
  pix: string;
  address: string;
  revision: number;
  patients: Patient[];
  visits: Visit[];
  bills: Bill[];
  anamneses: Anamnesis[];
};
export const labels = {
  INDIVIDUAL: 'Individual',
  ANAMNESE: 'Anamnese',
  PACOTE: 'Pacote',
  PIX: 'Pix',
  CARTAO: 'Cartão',
  DINHEIRO: 'Dinheiro',
  AGENDADA: 'Agendada',
  CONFIRMADA: 'Confirmada',
  REALIZADA: 'Realizada',
  FALTOU: 'Faltou',
  CANCELADA: 'Cancelada',
};
export const today = () =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date());
export function plus(day: string, n: number) {
  const date = new Date(day + 'T12:00Z');
  date.setUTCDate(date.getUTCDate() + n);
  return date.toISOString().slice(0, 10);
}
export const price = (kind: Kind, method: Method) =>
  kind === 'PACOTE' ? (method === 'CARTAO' ? 31500 : 30000) : kind === 'ANAMNESE' ? 9000 : 8000;
export const money = (cents: number) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const short = (day: string | null) =>
  day ? day.slice(0, 10).split('-').reverse().join('/') : '—';
export function week(day: string) {
  const monday = plus(day, -((new Date(day + 'T12:00Z').getUTCDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => plus(monday, i));
}
