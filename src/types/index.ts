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
  updated_at?: string;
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
  notes?: string;
  document_url?: string;
  sales_agent_id?: number;
  client_name?: string;
  unit_code?: string;
  project_name?: string;
  created_at: string;
  updated_at?: string;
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
  cac_index_original?: number;
  cac_index_payment?: number;
  payment_method?: string;
  receipt_number?: string;
  bank_reference?: string;
  registered_by?: number;
  contract_number?: string;
  client_name?: string;
  unit_code?: string;
  project_name?: string;
  notes?: string;
  created_at: string;
  updated_at?: string;
}

export interface Certificate {
  id: number;
  project_id: number;
  number: string;
  period: string;
  progress_percentage: number;
  amount: number;
  currency: string;
  status: string;
  emission_date?: string;
  approval_date?: string;
  approved_by?: number;
  notes?: string;
  project_name?: string;
  created_at: string;
  updated_at?: string;
}

export interface WorkLogEntry {
  id: number;
  project_id: number;
  log_date: string;
  category: string;
  title: string;
  description?: string;
  weather?: string;
  workers_count?: number;
  created_by?: number;
  notes?: string;
  project_name?: string;
  author_name?: string;
  created_at: string;
  updated_at?: string;
}

export interface BudgetItem {
  id: number;
  project_id: number;
  category: string;
  description: string;
  estimated_amount: number;
  actual_amount: number;
  currency: string;
  stage_id?: number;
  status: string;
  supplier_id?: number;
  invoice_number?: string;
  invoice_date?: string;
  notes?: string;
  project_name?: string;
  supplier_name?: string;
  created_at: string;
  updated_at?: string;
}

export interface ChecklistItem {
  item: string;
  checked: boolean;
  notes?: string;
}

export interface Delivery {
  id: number;
  project_id: number;
  unit_id: number;
  contract_id?: number;
  client_id?: number;
  status: string;
  scheduled_date?: string;
  pre_delivery_date?: string;
  possession_date?: string;
  deed_date?: string;
  notary_name?: string;
  notary_contact?: string;
  observations_count: number;
  checklist_data?: ChecklistItem[];
  notes?: string;
  project_name?: string;
  unit_code?: string;
  client_name?: string;
  created_at: string;
  updated_at?: string;
}

export interface Claim {
  id: number;
  project_id: number;
  unit_id?: number;
  client_id?: number;
  claim_number: string;
  category: string;
  priority: string;
  status: string;
  title: string;
  description?: string;
  resolution?: string;
  assigned_to?: number;
  reported_date: string;
  resolved_date?: string;
  notes?: string;
  project_name?: string;
  unit_code?: string;
  client_name?: string;
  assigned_to_name?: string;
  created_at?: string;
  updated_at?: string;
}

// Stock / Acopios
export interface StockEntry {
  id: number;
  project_id: number;
  supplier_id?: number;
  material_name: string;
  material_category: string;
  unit_of_measure: string;
  quantity_purchased: number;
  quantity_remaining: number;
  unit_price: number;
  total_price: number;
  currency: string;
  purchase_date: string;
  invoice_number?: string;
  storage_location?: string;
  notes?: string;
  project_name?: string;
  supplier_name?: string;
  created_at?: string;
  updated_at?: string;
}

export interface StockConsumption {
  id: number;
  stock_entry_id: number;
  project_id: number;
  stage_id?: number;
  quantity_used: number;
  consumption_date: string;
  description?: string;
  registered_by: number;
  stage_name?: string;
  user_name?: string;
  created_at?: string;
}

export interface Liquidacion {
  payment_id: number;
  payment_number?: number;
  payment_type: string;
  status: string;
  due_date: string;
  client_name: string;
  unit_code: string;
  project_name: string;
  contract_number: string;
  adjustment_index: string;
  currency: string;
  cuota_pura: number;
  ajuste_cac: number;
  total_a_pagar: number;
  variacion_pct: number;
  cac_original?: number;
  cac_current?: number;
  cac_period?: string;
  amount_paid: number;
  payment_date?: string;
}

export interface FinancialHealth {
  project_id: number;
  project_name: string;
  total_estimated: number;
  total_actual: number;
  overall_deviation_pct: number;
  overall_semaforo: string;
  by_category: {
    category: string;
    estimated: number;
    actual: number;
    deviation_pct: number;
    semaforo: string;
    items: number;
  }[];
  stages_health: {
    id: number;
    name: string;
    status: string;
    progress_pct: number;
    budget_pct: number;
    estimated_cost: number;
    actual_cost: number;
    semaforo: string;
    planned_start?: string;
    planned_end?: string;
  }[];
  cash_projection: {
    month: string;
    year: number;
    estimated_income: number;
    estimated_expense: number;
    net: number;
  }[];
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

export const CERTIFICATE_STATUS = [
  { value: 'borrador', label: 'Borrador' },
  { value: 'enviado', label: 'Enviado' },
  { value: 'revision', label: 'En Revisión' },
  { value: 'aprobado', label: 'Aprobado' },
  { value: 'rechazado', label: 'Rechazado' },
];

export const BUDGET_CATEGORIES = [
  { value: 'materiales', label: 'Materiales' },
  { value: 'mano_de_obra', label: 'Mano de Obra' },
  { value: 'subcontratos', label: 'Subcontratos' },
  { value: 'equipos', label: 'Equipos' },
  { value: 'permisos', label: 'Permisos' },
  { value: 'profesionales', label: 'Profesionales' },
  { value: 'otros', label: 'Otros' },
];

export const BUDGET_STATUS = [
  { value: 'presupuestado', label: 'Presupuestado' },
  { value: 'comprometido', label: 'Comprometido' },
  { value: 'pagado', label: 'Pagado' },
];

export const DELIVERY_STATUS = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'pre_entrega_agendada', label: 'Pre-entrega Agendada' },
  { value: 'pre_entrega_realizada', label: 'Pre-entrega Realizada' },
  { value: 'posesion', label: 'Posesión' },
  { value: 'escriturando', label: 'Escriturando' },
  { value: 'escriturado', label: 'Escriturado' },
];

export const CLAIM_STATUS = [
  { value: 'abierto', label: 'Abierto' },
  { value: 'en_progreso', label: 'En Progreso' },
  { value: 'resuelto', label: 'Resuelto' },
  { value: 'cerrado', label: 'Cerrado' },
];

export const CLAIM_PRIORITY = [
  { value: 'baja', label: 'Baja' },
  { value: 'media', label: 'Media' },
  { value: 'alta', label: 'Alta' },
  { value: 'urgente', label: 'Urgente' },
];

export const CLAIM_CATEGORIES = [
  { value: 'garantia', label: 'Garantía' },
  { value: 'defecto', label: 'Defecto' },
  { value: 'instalacion', label: 'Instalación' },
  { value: 'estructura', label: 'Estructura' },
  { value: 'otro', label: 'Otro' },
];

export const MATERIAL_CATEGORIES = [
  { value: 'cemento', label: 'Cemento' },
  { value: 'hierro', label: 'Hierro' },
  { value: 'aberturas', label: 'Aberturas' },
  { value: 'sanitarios', label: 'Sanitarios' },
  { value: 'electricos', label: 'Eléctricos' },
  { value: 'pisos', label: 'Pisos' },
  { value: 'pintura', label: 'Pintura' },
  { value: 'aislacion', label: 'Aislación' },
  { value: 'otros', label: 'Otros' },
];

export const UNITS_OF_MEASURE = [
  { value: 'kg', label: 'Kg' },
  { value: 'tn', label: 'Tn' },
  { value: 'm2', label: 'm²' },
  { value: 'm3', label: 'm³' },
  { value: 'ml', label: 'ml' },
  { value: 'unidad', label: 'Unidad' },
  { value: 'litro', label: 'Litro' },
];
