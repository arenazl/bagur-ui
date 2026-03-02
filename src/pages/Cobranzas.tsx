import { useState, useEffect } from 'react';
import {
  CurrencyDollarIcon,
  CalculatorIcon,
  DocumentTextIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { useTheme } from '../contexts/ThemeContext';
import { paymentsAPI, projectsAPI, cacAPI } from '../services/api';
import type { Payment, Liquidacion, CACIndex, Project } from '../types';
import { PAYMENT_STATUS } from '../types';
import {
  ABMPage,
  ABMTable,
  ABMTableColumn,
  ABMTableAction,
  ABMCard,
  ABMSheetFooter,
} from '../components/ui/ABMPage';
import { toast } from 'sonner';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

// ─── Helpers ────────────────────────────────────────────────────────────────

const formatCurrency = (val: number, currency = 'ARS') =>
  `${currency} $${Number(val).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatAmount = (val: number) => {
  if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
  if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`;
  return `$${val.toLocaleString('es-AR')}`;
};

const MONTH_NAMES = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
];

// ─── Status Badge ───────────────────────────────────────────────────────────

const getStatusBadge = (status: string) => {
  const colors: Record<string, string> = {
    pagado: 'bg-green-100 text-green-800',
    pendiente: 'bg-yellow-100 text-yellow-800',
    parcial: 'bg-blue-100 text-blue-800',
    vencido: 'bg-red-100 text-red-800',
    cancelado: 'bg-gray-100 text-gray-800',
  };
  const icons: Record<string, JSX.Element> = {
    pagado: <CheckCircleIcon className="h-4 w-4 mr-1" />,
    pendiente: <ClockIcon className="h-4 w-4 mr-1" />,
    vencido: <ExclamationTriangleIcon className="h-4 w-4 mr-1" />,
  };
  const label = PAYMENT_STATUS.find((s) => s.value === status)?.label || status;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}
    >
      {icons[status]}
      {label}
    </span>
  );
};

// ─── CAC Status Bar ─────────────────────────────────────────────────────────

function CACStatusBar({
  latestCAC,
  projects,
  selectedProject,
  onProjectChange,
  onRecalculate,
  recalculating,
}: {
  latestCAC: CACIndex | null;
  projects: Project[];
  selectedProject: number | null;
  onProjectChange: (id: number | null) => void;
  onRecalculate: () => void;
  recalculating: boolean;
}) {
  return (
    <div
      className="rounded-xl p-5 mb-4 transition-all duration-200"
      style={{
        backgroundColor: 'var(--color-card)',
        border: '1px solid var(--color-border)',
      }}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div
            className="flex-shrink-0 rounded-lg p-3"
            style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
          >
            <CalculatorIcon className="h-6 w-6" style={{ color: 'var(--color-primary)' }} />
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              Indice CAC Vigente
            </p>
            {latestCAC ? (
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                  {Number(latestCAC.index_value).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                  {MONTH_NAMES[latestCAC.period_month - 1]} {latestCAC.period_year}
                </span>
              </div>
            ) : (
              <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                Sin datos CAC disponibles
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedProject ?? ''}
            onChange={(e) => onProjectChange(e.target.value ? Number(e.target.value) : null)}
            className="rounded-lg px-3 py-2 text-sm transition-all duration-200"
            style={{
              backgroundColor: 'var(--color-background)',
              color: 'var(--color-text)',
              border: '1px solid var(--color-border)',
            }}
          >
            <option value="">Todos los proyectos</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>

          <button
            onClick={onRecalculate}
            disabled={recalculating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 active:scale-95 disabled:opacity-50"
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-primary-foreground)',
            }}
          >
            <ArrowPathIcon className={`h-4 w-4 ${recalculating ? 'animate-spin' : ''}`} />
            Recalcular Cuotas
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Stats Cards ────────────────────────────────────────────────────────────

function StatsCards({
  totalPendiente,
  totalAjustado,
  variacionPromedio,
  cuotasVencidas,
}: {
  totalPendiente: number;
  totalAjustado: number;
  variacionPromedio: number;
  cuotasVencidas: number;
}) {
  const cards = [
    {
      label: 'Total Pendiente',
      value: formatAmount(totalPendiente),
      icon: <CurrencyDollarIcon className="h-6 w-6 text-yellow-600" />,
      bg: 'bg-yellow-100',
    },
    {
      label: 'Total Ajustado',
      value: formatAmount(totalAjustado),
      icon: <CalculatorIcon className="h-6 w-6 text-blue-600" />,
      bg: 'bg-blue-100',
    },
    {
      label: 'Variacion CAC Prom.',
      value: `${variacionPromedio >= 0 ? '+' : ''}${variacionPromedio.toFixed(1)}%`,
      icon: <ArrowPathIcon className="h-6 w-6 text-purple-600" />,
      bg: 'bg-purple-100',
    },
    {
      label: 'Cuotas Vencidas',
      value: `${cuotasVencidas}`,
      icon: <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />,
      bg: 'bg-red-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl p-5 transition-all duration-200"
          style={{
            backgroundColor: 'var(--color-card)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div className="flex items-center">
            <div className={`flex-shrink-0 rounded-lg ${card.bg} p-3`}>
              {card.icon}
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                {card.label}
              </p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                {card.value}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── CAC Evolution Chart ────────────────────────────────────────────────────

function CACEvolutionChart({
  cacIndices,
  primaryColor,
}: {
  cacIndices: CACIndex[];
  primaryColor: string;
}) {
  const chartData = cacIndices
    .sort((a, b) => {
      if (a.period_year !== b.period_year) return a.period_year - b.period_year;
      return a.period_month - b.period_month;
    })
    .slice(-12)
    .map((idx) => ({
      periodo: `${MONTH_NAMES[idx.period_month - 1]} ${String(idx.period_year).slice(-2)}`,
      valor: Number(idx.index_value),
    }));

  if (chartData.length === 0) return null;

  return (
    <div
      className="rounded-xl p-5 mt-4 transition-all duration-200"
      style={{
        backgroundColor: 'var(--color-card)',
        border: '1px solid var(--color-border)',
      }}
    >
      <div className="flex items-center gap-2 mb-4">
        <CalculatorIcon className="h-5 w-5" style={{ color: 'var(--color-primary)' }} />
        <h3 className="text-base font-semibold" style={{ color: 'var(--color-text)' }}>
          Evolucion Indice CAC (ultimos 12 meses)
        </h3>
      </div>
      <div style={{ width: '100%', height: 280 }}>
        <ResponsiveContainer>
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="periodo"
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--color-border)' }}
              tickLine={{ stroke: 'var(--color-border)' }}
            />
            <YAxis
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }}
              axisLine={{ stroke: 'var(--color-border)' }}
              tickLine={{ stroke: 'var(--color-border)' }}
              domain={['auto', 'auto']}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--color-card)',
                border: '1px solid var(--color-border)',
                borderRadius: '0.75rem',
                color: 'var(--color-text)',
              }}
              labelStyle={{ color: 'var(--color-text-secondary)' }}
              formatter={(value: number) => [
                value.toLocaleString('es-AR', { minimumFractionDigits: 2 }),
                'Indice CAC',
              ]}
            />
            <Bar
              dataKey="valor"
              fill={primaryColor}
              radius={[4, 4, 0, 0]}
              maxBarSize={48}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── Liquidacion Detail Panel ───────────────────────────────────────────────

function LiquidacionDetail({ liquidacion }: { liquidacion: Liquidacion | null }) {
  if (!liquidacion) {
    return (
      <div className="flex items-center justify-center py-12">
        <div
          className="animate-spin rounded-full h-8 w-8 border-4 border-t-transparent"
          style={{ borderColor: 'var(--color-border)', borderTopColor: 'transparent' }}
        />
      </div>
    );
  }

  const rows: { label: string; value: string; bold?: boolean; highlight?: boolean }[] = [
    { label: 'Cliente', value: liquidacion.client_name },
    { label: 'Unidad', value: liquidacion.unit_code },
    { label: 'Proyecto', value: liquidacion.project_name },
    { label: 'Contrato', value: liquidacion.contract_number },
    { label: 'Cuota', value: liquidacion.payment_number ? `#${liquidacion.payment_number}` : liquidacion.payment_type },
  ];

  return (
    <div className="space-y-4">
      {/* Header info */}
      <div className="space-y-2">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between py-2 px-3 rounded-lg"
            style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
          >
            <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              {row.label}
            </span>
            <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
              {row.value}
            </span>
          </div>
        ))}
      </div>

      {/* Financial breakdown */}
      <div
        className="rounded-xl p-4 space-y-3"
        style={{
          backgroundColor: 'var(--color-background)',
          border: '1px solid var(--color-border)',
        }}
      >
        <h4 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
          Desglose de Liquidacion
        </h4>

        <div className="flex items-center justify-between">
          <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Cuota Pura
          </span>
          <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
            {formatCurrency(liquidacion.cuota_pura, liquidacion.currency)}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Ajuste CAC
            <span className="ml-1 text-xs">
              ({liquidacion.variacion_pct >= 0 ? '+' : ''}
              {liquidacion.variacion_pct.toFixed(2)}%)
            </span>
          </span>
          <span
            className="text-sm font-medium"
            style={{
              color: liquidacion.ajuste_cac > 0 ? 'var(--color-danger)' : 'var(--color-success)',
            }}
          >
            {liquidacion.ajuste_cac >= 0 ? '+' : ''}
            {formatCurrency(liquidacion.ajuste_cac, liquidacion.currency)}
          </span>
        </div>

        <div
          className="pt-3 flex items-center justify-between"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          <span className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>
            Total a Pagar
          </span>
          <span className="text-lg font-bold" style={{ color: 'var(--color-primary)' }}>
            {formatCurrency(liquidacion.total_a_pagar, liquidacion.currency)}
          </span>
        </div>
      </div>

      {/* CAC comparison */}
      {(liquidacion.cac_original != null || liquidacion.cac_current != null) && (
        <div
          className="rounded-xl p-4 space-y-2"
          style={{
            backgroundColor: 'var(--color-background)',
            border: '1px solid var(--color-border)',
          }}
        >
          <h4 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
            Indices CAC
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                CAC Original
              </p>
              <p className="text-base font-bold" style={{ color: 'var(--color-text)' }}>
                {liquidacion.cac_original != null
                  ? Number(liquidacion.cac_original).toLocaleString('es-AR', { minimumFractionDigits: 2 })
                  : '-'}
              </p>
            </div>
            <div>
              <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                CAC Actual
                {liquidacion.cac_period && (
                  <span className="ml-1">({liquidacion.cac_period})</span>
                )}
              </p>
              <p className="text-base font-bold" style={{ color: 'var(--color-text)' }}>
                {liquidacion.cac_current != null
                  ? Number(liquidacion.cac_current).toLocaleString('es-AR', { minimumFractionDigits: 2 })
                  : '-'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Payment status */}
      <div
        className="rounded-xl p-4 flex items-center justify-between"
        style={{
          backgroundColor: 'var(--color-background)',
          border: '1px solid var(--color-border)',
        }}
      >
        <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Estado
        </span>
        {getStatusBadge(liquidacion.status)}
      </div>

      {/* If paid, show payment info */}
      {liquidacion.amount_paid > 0 && liquidacion.payment_date && (
        <div
          className="rounded-xl p-4 space-y-2"
          style={{
            backgroundColor: 'var(--color-background)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              Monto Pagado
            </span>
            <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
              {formatCurrency(liquidacion.amount_paid, liquidacion.currency)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              Fecha de Pago
            </span>
            <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
              {new Date(liquidacion.payment_date).toLocaleDateString('es-AR')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────

export default function Cobranzas() {
  const { config } = useTheme();

  // Data state
  const [payments, setPayments] = useState<Payment[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [cacIndices, setCacIndices] = useState<CACIndex[]>([]);
  const [latestCAC, setLatestCAC] = useState<CACIndex | null>(null);

  // UI state
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [recalculating, setRecalculating] = useState(false);

  // Sheet (liquidacion panel)
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedLiquidacion, setSelectedLiquidacion] = useState<Liquidacion | null>(null);
  const [loadingLiquidacion, setLoadingLiquidacion] = useState(false);

  // ── Load data ──

  useEffect(() => {
    loadProjects();
    loadCACIndices();
    loadLatestCAC();
  }, []);

  useEffect(() => {
    loadPayments();
  }, [selectedProject]);

  const loadPayments = async () => {
    setLoading(true);
    try {
      const params: Record<string, unknown> = { status: 'pendiente' };
      if (selectedProject) params.project_id = selectedProject;
      const response = await paymentsAPI.list(params);
      // Include both pendiente and vencido for display
      const allParams: Record<string, unknown> = {};
      if (selectedProject) allParams.project_id = selectedProject;
      const allResponse = await paymentsAPI.list(allParams);
      const pendingAndOverdue = (allResponse.data as Payment[]).filter(
        (p) => p.status === 'pendiente' || p.status === 'vencido'
      );
      setPayments(pendingAndOverdue);
    } catch (error) {
      console.error('Error loading payments:', error);
      toast.error('Error al cargar cuotas pendientes');
    } finally {
      setLoading(false);
    }
  };

  const loadProjects = async () => {
    try {
      const res = await projectsAPI.list();
      setProjects(res.data);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const loadCACIndices = async () => {
    try {
      const res = await cacAPI.list();
      setCacIndices(res.data);
    } catch (error) {
      console.error('Error loading CAC indices:', error);
    }
  };

  const loadLatestCAC = async () => {
    try {
      const res = await cacAPI.latest();
      setLatestCAC(res.data);
    } catch (error) {
      console.error('Error loading latest CAC:', error);
    }
  };

  // ── Computed stats ──

  const totalPendiente = payments.reduce(
    (acc, p) => acc + Number(p.adjusted_amount || p.original_amount),
    0
  );

  const totalAjustado = payments.reduce((acc, p) => {
    const adj = Number(p.adjusted_amount || 0);
    const orig = Number(p.original_amount);
    return acc + (adj > 0 ? adj - orig : 0);
  }, 0);

  const variacionPromedio = (() => {
    const withAdjustment = payments.filter(
      (p) => p.adjusted_amount && Number(p.adjusted_amount) !== Number(p.original_amount)
    );
    if (withAdjustment.length === 0) return 0;
    const totalVar = withAdjustment.reduce((acc, p) => {
      const orig = Number(p.original_amount);
      const adj = Number(p.adjusted_amount!);
      return acc + ((adj - orig) / orig) * 100;
    }, 0);
    return totalVar / withAdjustment.length;
  })();

  const cuotasVencidas = payments.filter((p) => p.status === 'vencido').length;

  // ── Filtered list ──

  const filteredPayments = payments.filter((payment) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (payment.client_name || '').toLowerCase().includes(q) ||
      (payment.unit_code || '').toLowerCase().includes(q) ||
      (payment.project_name || '').toLowerCase().includes(q) ||
      (payment.contract_number || '').toLowerCase().includes(q)
    );
  });

  // ── Handlers ──

  const handleRecalculate = async () => {
    setRecalculating(true);
    try {
      const res = await paymentsAPI.recalculateCAC(selectedProject ?? undefined);
      const { updated_count, total_adjustment } = res.data;
      toast.success(
        `Recalculo completado: ${updated_count} cuota${updated_count !== 1 ? 's' : ''} actualizada${updated_count !== 1 ? 's' : ''}, ajuste total ${formatCurrency(total_adjustment || 0)}`
      );
      loadPayments();
      loadLatestCAC();
    } catch (error: any) {
      console.error('Error recalculating CAC:', error);
      toast.error(error.response?.data?.detail || 'Error al recalcular cuotas CAC');
    } finally {
      setRecalculating(false);
    }
  };

  const handleViewLiquidacion = async (payment: Payment) => {
    setSelectedLiquidacion(null);
    setLoadingLiquidacion(true);
    setSheetOpen(true);
    try {
      const res = await paymentsAPI.liquidacion(payment.id);
      setSelectedLiquidacion(res.data);
    } catch (error: any) {
      console.error('Error loading liquidacion:', error);
      toast.error(error.response?.data?.detail || 'Error al cargar liquidacion');
      setSheetOpen(false);
    } finally {
      setLoadingLiquidacion(false);
    }
  };

  const handleSheetClose = () => {
    setSheetOpen(false);
    setSelectedLiquidacion(null);
  };

  // ── Table columns ──

  const columns: ABMTableColumn<Payment>[] = [
    {
      key: 'client_name',
      header: 'Cliente',
      sortable: true,
      sortValue: (p) => p.client_name || '',
      render: (p) => (
        <div>
          <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
            {p.client_name || '-'}
          </div>
          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {p.project_name || '-'}
          </div>
        </div>
      ),
    },
    {
      key: 'unit_code',
      header: 'Unidad',
      sortable: true,
      sortValue: (p) => p.unit_code || '',
      render: (p) => (
        <span className="text-sm" style={{ color: 'var(--color-text)' }}>
          {p.unit_code || '-'}
        </span>
      ),
    },
    {
      key: 'payment_number',
      header: 'Cuota #',
      sortable: true,
      sortValue: (p) => p.payment_number || 0,
      render: (p) => (
        <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
          {p.payment_number ? `#${p.payment_number}` : '-'}
        </span>
      ),
    },
    {
      key: 'original_amount',
      header: 'Cuota Pura',
      sortable: true,
      sortValue: (p) => Number(p.original_amount),
      render: (p) => (
        <span className="text-sm" style={{ color: 'var(--color-text)' }}>
          {p.currency} ${Number(p.original_amount).toLocaleString('es-AR')}
        </span>
      ),
    },
    {
      key: 'ajuste_cac',
      header: 'Ajuste CAC',
      sortable: true,
      sortValue: (p) => {
        const adj = Number(p.adjusted_amount || 0);
        const orig = Number(p.original_amount);
        return adj > 0 ? adj - orig : 0;
      },
      render: (p) => {
        const adj = Number(p.adjusted_amount || 0);
        const orig = Number(p.original_amount);
        const diff = adj > 0 ? adj - orig : 0;
        if (diff === 0) {
          return (
            <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              -
            </span>
          );
        }
        return (
          <span
            className="text-sm font-medium"
            style={{ color: diff > 0 ? 'var(--color-danger)' : 'var(--color-success)' }}
          >
            {diff >= 0 ? '+' : ''}${Math.abs(diff).toLocaleString('es-AR')}
          </span>
        );
      },
    },
    {
      key: 'total_a_pagar',
      header: 'Total a Pagar',
      sortable: true,
      sortValue: (p) => Number(p.adjusted_amount || p.original_amount),
      render: (p) => (
        <span className="text-sm font-bold" style={{ color: 'var(--color-text)' }}>
          {p.currency} ${Number(p.adjusted_amount || p.original_amount).toLocaleString('es-AR')}
        </span>
      ),
    },
    {
      key: 'due_date',
      header: 'Vencimiento',
      sortable: true,
      sortValue: (p) => p.due_date,
      render: (p) => {
        const isOverdue = p.status === 'vencido';
        return (
          <span
            className="text-sm"
            style={{ color: isOverdue ? 'var(--color-danger)' : 'var(--color-text)' }}
          >
            {new Date(p.due_date).toLocaleDateString('es-AR')}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      sortValue: (p) => p.status,
      render: (p) => getStatusBadge(p.status),
    },
  ];

  // ── Top content ──

  const topContent = (
    <>
      <CACStatusBar
        latestCAC={latestCAC}
        projects={projects}
        selectedProject={selectedProject}
        onProjectChange={setSelectedProject}
        onRecalculate={handleRecalculate}
        recalculating={recalculating}
      />
      <StatsCards
        totalPendiente={totalPendiente}
        totalAjustado={totalAjustado}
        variacionPromedio={variacionPromedio}
        cuotasVencidas={cuotasVencidas}
      />
    </>
  );

  // ── Sheet content (liquidacion) ──

  const sheetContent = (
    <LiquidacionDetail liquidacion={loadingLiquidacion ? null : selectedLiquidacion} />
  );

  // ── Bottom content (chart) ──

  const bottomChart = (
    <CACEvolutionChart cacIndices={cacIndices} primaryColor={config.primary} />
  );

  // ── Render ──

  return (
    <ABMPage
      title="Cobranzas CAC"
      icon={<CurrencyDollarIcon className="h-5 w-5" />}
      topContent={topContent}
      searchPlaceholder="Buscar por cliente, unidad, contrato..."
      searchValue={search}
      onSearchChange={setSearch}
      loading={loading}
      isEmpty={filteredPayments.length === 0}
      emptyMessage="No hay cuotas pendientes de cobro"
      defaultViewMode="table"
      sheetOpen={sheetOpen}
      sheetTitle="Liquidacion de Cuota"
      sheetDescription={
        selectedLiquidacion
          ? `${selectedLiquidacion.contract_number} - ${selectedLiquidacion.unit_code}`
          : 'Cargando detalle...'
      }
      sheetContent={sheetContent}
      sheetFooter={
        <ABMSheetFooter
          onCancel={handleSheetClose}
          onSave={handleSheetClose}
          saveLabel="Cerrar"
          saving={false}
        />
      }
      onSheetClose={handleSheetClose}
      tableView={
        <>
          <ABMTable
            data={filteredPayments}
            columns={columns}
            keyExtractor={(p) => p.id}
            defaultSortKey="due_date"
            defaultSortDirection="asc"
            onRowClick={handleViewLiquidacion}
            actions={(p) => (
              <ABMTableAction
                icon={<DocumentTextIcon className="h-4 w-4" />}
                onClick={() => handleViewLiquidacion(p)}
                title="Ver Liquidacion"
              />
            )}
          />
          {bottomChart}
        </>
      }
    >
      {/* Card view for mobile */}
      {filteredPayments.map((payment, i) => {
        const adj = Number(payment.adjusted_amount || 0);
        const orig = Number(payment.original_amount);
        const diff = adj > 0 ? adj - orig : 0;
        const total = adj > 0 ? adj : orig;

        return (
          <ABMCard
            key={payment.id}
            index={i}
            onClick={() => handleViewLiquidacion(payment)}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
                >
                  <span
                    className="text-sm font-medium"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    {(payment.client_name || '-')
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </span>
                </div>
                <div className="min-w-0">
                  <p
                    className="font-medium text-sm truncate"
                    style={{ color: 'var(--color-text)' }}
                  >
                    {payment.client_name || '-'}
                  </p>
                  <p
                    className="text-xs truncate"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    {payment.unit_code || '-'} - {payment.project_name || '-'}
                  </p>
                </div>
              </div>
              {getStatusBadge(payment.status)}
            </div>

            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  {payment.payment_number ? `Cuota #${payment.payment_number}` : payment.payment_type}
                  {payment.contract_number && ` (${payment.contract_number})`}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    Cuota Pura:
                  </span>
                  <span className="text-sm ml-1" style={{ color: 'var(--color-text)' }}>
                    ${orig.toLocaleString('es-AR')}
                  </span>
                </div>
                {diff !== 0 && (
                  <span
                    className="text-xs font-medium"
                    style={{ color: diff > 0 ? 'var(--color-danger)' : 'var(--color-success)' }}
                  >
                    CAC: {diff >= 0 ? '+' : ''}${Math.abs(diff).toLocaleString('es-AR')}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
                  {payment.currency} ${total.toLocaleString('es-AR')}
                </span>
                <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  Venc: {new Date(payment.due_date).toLocaleDateString('es-AR')}
                </span>
              </div>
            </div>

            <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleViewLiquidacion(payment);
                }}
                className="w-full py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:opacity-90 active:scale-95 inline-flex items-center justify-center gap-2"
                style={{
                  backgroundColor: 'var(--color-sidebar-hover)',
                  color: 'var(--color-primary)',
                }}
              >
                <DocumentTextIcon className="h-4 w-4" />
                Ver Liquidacion
              </button>
            </div>
          </ABMCard>
        );
      })}
    </ABMPage>
  );
}
