export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  role: 'admin' | 'comercial' | 'obra';
  is_active: boolean;
  phone?: string;
  company_name: string;
  created_at: string;
}

export interface Project {
  id: number;
  name: string;
  code: string;
  description?: string;
  project_type: string;
  status: string;
  address?: string;
  city?: string;
  province: string;
  neighborhood?: string;
  land_area?: number;
  construction_area?: number;
  total_units: number;
  total_floors?: number;
  estimated_budget?: number;
  currency: string;
  start_date?: string;
  estimated_end_date?: string;
  actual_end_date?: string;
  progress_percentage: number;
  image_url?: string;
  created_at: string;
}

export interface Unit {
  id: number;
  project_id: number;
  code: string;
  name?: string;
  unit_type: string;
  status: string;
  floor?: number;
  building?: string;
  orientation?: string;
  total_area?: number;
  covered_area?: number;
  uncovered_area?: number;
  bedrooms?: number;
  bathrooms?: number;
  has_parking: boolean;
  has_storage: boolean;
  list_price?: number;
  price_per_m2?: number;
  currency: string;
  description?: string;
  created_at: string;
}

export interface Client {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email?: string;
  phone?: string;
  mobile?: string;
  document_type: string;
  document_number?: string;
  tax_id?: string;
  address?: string;
  city?: string;
  province?: string;
  country: string;
  is_active: boolean;
  is_investor: boolean;
  created_at: string;
}

export interface Contacto {
  id: number;
  first_name: string;
  last_name: string;
  full_name: string;
  email?: string;
  phone?: string;
  status: string;
  source: string;
  project_id?: number;
  unit_id?: number;
  interested_in?: string;
  budget_min?: number;
  budget_max?: number;
  currency: string;
  assigned_to?: number;
  client_id?: number;
  next_follow_up?: string;
  last_contact?: string;
  notes?: string;
  created_at: string;
}

export interface Contract {
  id: number;
  client_id: number;
  unit_id: number;
  project_id: number;
  contract_number: string;
  contract_type: string;
  status: string;
  reservation_date?: string;
  boleto_date?: string;
  estimated_delivery_date?: string;
  actual_delivery_date?: string;
  total_price: number;
  currency: string;
  reservation_amount?: number;
  boleto_amount?: number;
  monthly_installments?: number;
  installment_amount?: number;
  final_payment?: number;
  adjustment_index: string;
  total_paid: number;
  balance_due?: number;
  created_at: string;
}

export interface Payment {
  id: number;
  contract_id: number;
  payment_number?: number;
  payment_type: string;
  status: string;
  due_date: string;
  payment_date?: string;
  original_amount: number;
  adjusted_amount?: number;
  amount_paid: number;
  currency: string;
  payment_method?: string;
  receipt_number?: string;
  created_at: string;
}

// Dashboard Analytics
export interface AccionPendiente {
  type: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  entity_type: string;
  entity_id: number;
  route: string;
}

export interface MonthlyTrend {
  month: string;
  year: number;
  contactos: number;
  conversiones: number;
  ventas: number;
}

export interface ConstructionProject {
  name: string;
  progress: number;
  stages: { name: string; status: string; progress: number }[];
}

export interface DashboardData {
  projects: {
    total: number;
    by_status: Record<string, number>;
    avg_progress: number;
  };
  construction: {
    projects: ConstructionProject[];
    stages_by_status: Record<string, number>;
  };
  payments?: {
    by_status: Record<string, { count: number; amount: number }>;
    cobrado: number;
    pendiente: number;
    vencido: number;
    vencido_count: number;
    cobrado_este_mes: number;
  };
  contracts?: {
    total: number;
    by_status: Record<string, number>;
  };
  units?: {
    total: number;
    by_status: Record<string, number>;
    disponibles: number;
    ocupacion_pct: number;
  };
  contactos?: {
    total: number;
    by_status: Record<string, number>;
    tasa_conversion: number;
  };
  monthly_trends?: MonthlyTrend[];
  acciones_pendientes: AccionPendiente[];
}

// CAC Index
export interface CACIndex {
  id: number;
  period_year: number;
  period_month: number;
  index_value: number;
  published_date?: string;
  created_at?: string;
}

// Notification
export interface AppNotification {
  id: number;
  company_id: number;
  user_id: number;
  type: string;
  title: string;
  message?: string;
  entity_type?: string;
  entity_id?: number;
  is_read: boolean;
  created_at?: string;
}

// Status options
export const PROJECT_STATUS = [
  { value: 'pre_proyecto', label: 'Pre-Proyecto' },
  { value: 'proyecto', label: 'Proyecto' },
  { value: 'construccion', label: 'Construccion' },
  { value: 'entrega', label: 'Entrega' },
  { value: 'completado', label: 'Completado' },
];

export const UNIT_STATUS = [
  { value: 'disponible', label: 'Disponible' },
  { value: 'reservada', label: 'Reservada' },
  { value: 'vendida', label: 'Vendida' },
  { value: 'entregada', label: 'Entregada' },
];

export const CONTACTO_STATUS = [
  { value: 'nuevo', label: 'Nuevo' },
  { value: 'contactado', label: 'Contactado' },
  { value: 'interesado', label: 'Interesado' },
  { value: 'visita_agendada', label: 'Visita Agendada' },
  { value: 'visitado', label: 'Visitado' },
  { value: 'negociando', label: 'Negociando' },
  { value: 'convertido', label: 'Convertido' },
  { value: 'perdido', label: 'Perdido' },
];

export const CONTRACT_STATUS = [
  { value: 'reserva', label: 'Reserva' },
  { value: 'boleto', label: 'Boleto' },
  { value: 'activo', label: 'Activo' },
  { value: 'completado', label: 'Completado' },
  { value: 'cancelado', label: 'Cancelado' },
];

export const PAYMENT_STATUS = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'pagado', label: 'Pagado' },
  { value: 'parcial', label: 'Parcial' },
  { value: 'vencido', label: 'Vencido' },
  { value: 'cancelado', label: 'Cancelado' },
];
