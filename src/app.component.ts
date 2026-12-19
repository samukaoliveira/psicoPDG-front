import {
  HostListener,
  Component,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  CalendarDays,
  Users,
  Wallet,
  LogOut,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CheckCheck,
  Plus,
  X,
  Search,
  ArrowRight,
  BookOpen,
  UserRound,
  Layers,
  CalendarCheck,
  Coins,
  CalendarPlus,
} from 'lucide-angular';
import {
  Patient,
  Anamnesis,
  Kind,
  Method,
  Status,
  Bill,
  Visit,
  State,
  labels,
  price,
  money,
  short,
  today,
  plus,
  week,
} from './model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  icons = {
    CalendarDays,
    Users,
    Wallet,
    LogOut,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Clock3,
    CheckCheck,
    Plus,
    X,
    Search,
    ArrowRight,
    BookOpen,
    UserRound,
    Layers,
    CalendarCheck,
    Coins,
    CalendarPlus,
  };
  nav = [
    { title: 'Agenda', icon: CalendarDays },
    { title: 'Pacientes', icon: Users },
    { title: 'Financeiro', icon: Wallet },
  ];
  labels = labels;
  price = price;
  money = money;
  short = short;
  today = today;
  plus = plus;
  methods: Method[] = ['PIX', 'DINHEIRO', 'CARTAO'];
  statuses: Status[] = ['AGENDADA', 'CONFIRMADA', 'REALIZADA', 'FALTOU', 'CANCELADA'];
  state?: State;
  user = '';
  password = '';
  busy = false;
  error = '';
  notice = '';
  page = 0;
  query = '';
  day = today();
  filter = 'Todas';
  token = '';
  panel = '';
  patient!: Patient;
  anamnesisForm!: Anamnesis;
  visit!: Visit;
  bill!: Bill;
  reportText = '';
  date = '';
  time = '';
  kind: Kind = 'ANAMNESE';
  method: Method = 'PIX';
  paid = false;
  pid = 0;
  afterCreate = false;
  @ViewChild('modal') modal?: ElementRef<HTMLDialogElement>;
  lastAction = Date.now();
  @HostListener('document:keydown')
  @HostListener('document:pointerdown')
  activity() {
    this.lastAction = Date.now();
  }
  constructor() {
    void this.refresh(true);
    setInterval(() => {
      if (this.state && !this.busy && Date.now() - this.lastAction >= 1800000) void this.logout();
    }, 15000);
  }
  async request(path: string, body?: object, method = body ? 'POST' : 'GET') {
    const form = body instanceof URLSearchParams;
    const res = await fetch('/api/' + path, {
      method,
      cache: 'no-store',
      headers: {
        'X-CSRF-TOKEN': this.token,
        'X-Revision': String(this.state?.revision ?? 0),
        ...(!form && body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: form ? body : body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401 || res.status === 403) {
      this.clear();
      throw Error(
        path === 'login' ? 'Confira o usuário e a senha.' : 'Entre novamente para acessar a agenda.',
      );
    }
    if (!res.ok)
      throw Error(
        (await res.json().catch(() => null))?.message ||
          'Não foi possível salvar. Confira os campos e tente novamente.',
      );
    return res.status === 204 ? null : res.json();
  }
  clear() {
    this.close();
    this.token = '';
    this.state = undefined;
    this.query = '';
    this.page = 0;
    this.pid = 0;
    this.user = '';
    this.password = '';
    this.notice = '';
    Object.assign(this, { patient: undefined, visit: undefined, bill: undefined });
  }
  async run(task: () => Promise<void>, silent = false) {
    if (this.busy) return;
    this.error = '';
    this.busy = true;
    try {
      await task();
    } catch (e) {
      if (!silent || !(e instanceof Error) || !e.message.startsWith('Entre novamente'))
        this.error = e instanceof TypeError ? 'Não foi possível conectar à API.' : (e as Error).message;
    } finally {
      this.busy = false;
    }
  }
  async load() {
    this.token = (await this.request('csrf')).token;
    this.state = await this.request('state');
    this.activity();
  }
  refresh(silent = false) {
    return this.run(() => this.load(), silent);
  }
  login() {
    return this.run(async () => {
      this.token = (await this.request('csrf')).token;
      const form = new URLSearchParams({ username: this.user, password: this.password });
      this.password = '';
      await this.request('login', form);
      await this.load();
    });
  }
  logout() {
    return this.run(async () => {
      try {
        await this.request('logout', {});
      } finally {
        this.clear();
      }
    });
  }
  get week() {
    return week(this.day);
  }
  get month() {
    return new Date(this.day + 'T12:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  }
  get weekday() {
    return new Date(this.day + 'T12:00').toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });
  }
  get rows() {
    return this.state!.visits.filter((v) => v.starts.startsWith(this.day));
  }
  get active() {
    return this.rows.filter((v) => v.status !== 'CANCELADA');
  }
  get completed() {
    return this.active.filter((v) => v.status === 'REALIZADA').length;
  }
  get confirmed() {
    return this.active.filter((v) => v.status === 'CONFIRMADA').length;
  }
  has(day: string) {
    return this.state!.visits.some((v) => v.starts.startsWith(day) && v.status !== 'CANCELADA');
  }
  select(day: string) {
    if (day && /^\d{4}-/.test(day)) this.day = day;
  }
  person(id: number) {
    return this.state!.patients.find((p) => p.id === id)!;
  }
  invoice(v: Visit) {
    return this.state!.bills.find((b) => b.id === v.billId)!;
  }
  owner(v: Visit) {
    return this.person(this.invoice(v).patientId);
  }
  history(id: number) {
    return this.state!.visits.filter((v) => this.invoice(v).patientId === id).reverse();
  }
  count(id: number) {
    return this.history(id).filter((v) => v.status === 'REALIZADA').length;
  }
  hasAnamnesis(id: number) {
    return this.state!.anamneses.some((a) => a.patientId === id);
  }
  get people() {
    return this.state!.patients.filter((p) =>
      (p.name + ' ' + p.guardian).toLowerCase().includes(this.query.toLowerCase()),
    );
  }
  get bills() {
    return this.state!.bills.filter((b) => !b.voided);
  }
  get charges() {
    return this.bills.filter((b) => this.filter === 'Todas' || !!b.paidOn === (this.filter === 'Pagas'));
  }
  sum(paid: boolean) {
    return this.bills.reduce((n, b) => n + (!!b.paidOn === paid ? b.amount : 0), 0);
  }
  initials(name: string) {
    return name
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0])
      .join('')
      .toUpperCase();
  }
  end(v: Visit) {
    return new Date(Date.parse(v.starts + 'Z') + 3000000).toISOString().slice(11, 16);
  }
  show(panel: string) {
    this.error = '';
    this.panel = panel;
    this.modal?.nativeElement.showModal();
  }
  close() {
    this.modal?.nativeElement.close();
    this.panel = '';
    this.error = '';
  }
  register(p?: Patient, next = false) {
    this.afterCreate = next;
    this.patient = p ? { ...p } : { id: 0, name: '', guardian: '', phone: '', prior: false };
    this.show('patient');
  }
  record(p: Patient) {
    this.patient = p;
    this.show('history');
  }
  openAnamnesis(p: Patient) {
    this.patient = p;
    this.anamnesisForm = this.state!.anamneses.find((a) => a.patientId === p.id) ?? {
      patientId: p.id,
      hobbies: '',
      socialization: '',
      medicalProcedure: null,
      medicalProcedureDetails: '',
      medicationUse: null,
      medicationDetails: '',
      substanceUse: null,
      previousTherapy: null,
      additionalProblem: null,
      additionalProblemDetails: '',
      symptomsOnset: '',
      triggeringFactors: '',
      clinicalProgress: '',
      familyHistory: '',
      intrafamilialDynamics: '',
      sociofamilialDynamics: '',
      socioculturalDynamics: '',
      familyGenogram: '',
      childhoodHistory: '',
      psychicDynamics: '',
      emotionalAspects: '',
    };
    this.show('anamnesis');
  }
  first() {
    return (
      this.pid &&
      !this.person(this.pid).prior &&
      !this.history(this.pid).some(
        (v) => this.invoice(v).kind === 'ANAMNESE' && !['CANCELADA', 'FALTOU'].includes(v.status),
      )
    );
  }
  choose() {
    this.kind = this.first() ? 'ANAMNESE' : 'INDIVIDUAL';
  }
  book(id = 0) {
    if (!this.state!.patients.length) {
      this.register(undefined, true);
      return;
    }
    this.pid = id || this.state!.patients[0].id;
    this.choose();
    this.method = 'PIX';
    this.date = this.day;
    this.time = '09:00';
    this.show('booking');
  }
  edit(v: Visit) {
    this.visit = { ...v };
    this.date = v.starts.slice(0, 10);
    this.time = v.starts.slice(11, 16);
    this.bill = this.invoice(v);
    this.show('visit');
  }
  editReport(v: Visit) {
    this.visit = { ...v };
    this.reportText = v.report || '';
    this.show('report');
  }
  payment(b: Bill) {
    this.bill = b;
    this.method = b.method;
    this.paid = !!b.paidOn;
    this.show('payment');
  }
  save() {
    return this.run(async () => {
      let data: State;
      const starts = this.date + 'T' + this.time;
      if (this.panel === 'anamnesis') {
        data = await this.request(`patients/${this.patient.id}/anamnesis`, this.anamnesisForm, 'PUT');
      } else if (this.panel === 'report') {
        data = await this.request(`visits/${this.visit.id}/report`, { content: this.reportText }, 'PUT');
      } else if (this.panel === 'patient') {
        data = await this.request('patients', this.patient);
        this.state = data;
        if (this.afterCreate) {
          this.book(Math.max(...data.patients.map((p) => p.id)));
          return;
        }
        this.query = '';
      } else if (this.panel === 'booking') {
        data = await this.request('bookings', {
          patientId: this.pid,
          starts,
          kind: this.kind,
          method: this.method,
        });
        this.page = 0;
        this.day = this.date;
      } else if (this.panel === 'visit') {
        data = await this.request(
          'visits/' + this.visit.id,
          { starts, status: this.visit.status, notes: this.visit.notes },
          'PUT',
        );
        this.day = this.date;
      } else {
        data = await this.request(
          'bills/' + this.bill.id,
          { method: this.method, paid: this.paid },
          'PUT',
        );
      }
      this.state = data;
      this.close();
      this.notice = 'Salvo com sucesso';
      setTimeout(() => (this.notice = ''), 2500);
    });
  }
  deleteReport() {
    if (!this.reportText || !window.confirm('Excluir o relatório deste atendimento?')) return;
    return this.run(async () => {
      this.state = await this.request(`visits/${this.visit.id}/report`, undefined, 'DELETE');
      this.close();
      this.notice = 'Relatório excluído';
      setTimeout(() => (this.notice = ''), 2500);
    });
  }
}
