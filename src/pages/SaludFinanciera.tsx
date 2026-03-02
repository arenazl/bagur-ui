import { useEffect, useState } from 'react';
import {
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  ArrowTrendingDownIcon,
  BanknotesIcon,
} from '@heroicons/react/24/outline';
import { toast } from 'sonner';
import { analyticsAPI, projectsAPI } from '../services/api';
import type { Project, FinancialHealth } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';

function formatCurrency(val: number): string {
  return `$${val.toLocaleString('es-AR')}`;
}

function formatCurrencyShort(val: number): string {
  if (val >= 1_000_000) return `$${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `$${(val / 1_000).toFixed(0)}K`;
  return `$${val.toLocaleString('es-AR')}`;
}

function getSemaforoColor(semaforo: string, config: { success: string; warning: string; danger: string }): string {
  switch (semaforo) {
    case 'verde':
      return config.success;
    case 'amarillo':
      return config.warning;
    case 'rojo':
      return config.danger;
    default:
      return config.warning;
  }
}

function getDeviationColor(pct: number, config: { success: string; warning: string; danger: string }): string {
  if (pct < 0) return config.success;
  if (pct <= 5) return config.warning;
  return config.danger;
}

function getDeviationBgClass(pct: number): string {
  if (pct < 0) return 'bg-green-100';
  if (pct <= 5) return 'bg-yellow-100';
  return 'bg-red-100';
}

function getDeviationTextClass(pct: number): string {
  if (pct < 0) return 'text-green-600';
  if (pct <= 5) return 'text-yellow-600';
  return 'text-red-600';
}

export default function SaludFinanciera() {
  const { config } = useTheme();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<number | ''>('');
  const [data, setData] = useState<FinancialHealth | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingProjects, setLoadingProjects] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      loadFinancialHealth(Number(selectedProject));
    } else {
      setData(null);
    }
  }, [selectedProject]);

  const loadProjects = async () => {
    setLoadingProjects(true);
    try {
      const res = await projectsAPI.list();
      setProjects(res.data);
    } catch (error) {
      console.error('Error loading projects:', error);
      toast.error('Error al cargar proyectos');
    } finally {
      setLoadingProjects(false);
    }
  };

  const loadFinancialHealth = async (projectId: number) => {
    setLoading(true);
    try {
      const res = await analyticsAPI.financialHealth(projectId);
      setData(res.data);
    } catch (error) {
      console.error('Error loading financial health:', error);
      toast.error('Error al cargar salud financiera');
    } finally {
      setLoading(false);
    }
  };

  // Chart data for budget vs real by category
  const categoryChartData = data?.by_category.map((cat) => ({
    category: cat.category,
    Presupuestado: cat.estimated,
    Real: cat.actual,
    semaforo: cat.semaforo,
  })) || [];

  // Cash projection chart data
  const cashProjectionData = data?.cash_projection.map((cp) => ({
    name: `${cp.month}/${cp.year}`,
    Ingresos: cp.estimated_income,
    Egresos: cp.estimated_expense,
    Neto: cp.net,
  })) || [];

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Page Header */}
      <div
        className="flex-shrink-0 px-6 py-4 flex items-center justify-between"
        style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-card)' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="flex-shrink-0 rounded-lg p-2"
            style={{ backgroundColor: config.primary + '20' }}
          >
            <ShieldCheckIcon className="h-5 w-5" style={{ color: config.primary }} />
          </div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>
            Salud Financiera
          </h1>
        </div>

        {/* Project Selector */}
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            Proyecto
          </label>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value ? Number(e.target.value) : '')}
            className="px-3 py-1.5 rounded-lg text-sm border focus:outline-none transition-all duration-200"
            style={{
              backgroundColor: 'var(--color-background)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text)',
            }}
            disabled={loadingProjects}
          >
            <option value="">Seleccionar proyecto...</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6" style={{ backgroundColor: 'var(--color-background)' }}>
        {/* Empty State */}
        {!selectedProject && !loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div
              className="rounded-full p-6 mb-4"
              style={{ backgroundColor: config.primary + '15' }}
            >
              <ShieldCheckIcon className="h-12 w-12" style={{ color: config.primary }} />
            </div>
            <h2 className="text-lg font-semibold mb-2" style={{ color: 'var(--color-text)' }}>
              Salud Financiera del Proyecto
            </h2>
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
              Selecciona un proyecto para ver su salud financiera
            </p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <div
                className="h-8 w-8 rounded-full border-2 border-t-transparent animate-spin"
                style={{ borderColor: config.primary, borderTopColor: 'transparent' }}
              />
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                Cargando datos financieros...
              </p>
            </div>
          </div>
        )}

        {/* Data Content */}
        {data && !loading && (
          <div className="space-y-6">
            {/* Section 1: Overall Health Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {/* Presupuesto Total */}
              <div
                className="rounded-xl p-5 transition-all duration-200 hover:shadow-md"
                style={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0 rounded-lg bg-blue-100 p-3">
                    <BanknotesIcon className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4 min-w-0 flex-1">
                    <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                      Presupuesto Total
                    </p>
                    <p className="text-2xl font-bold truncate" style={{ color: 'var(--color-text)' }}>
                      {formatCurrencyShort(data.total_estimated)}
                    </p>
                  </div>
                  <div
                    className="flex-shrink-0 h-3 w-3 rounded-full ml-2"
                    style={{ backgroundColor: config.primary }}
                  />
                </div>
              </div>

              {/* Gasto Real */}
              <div
                className="rounded-xl p-5 transition-all duration-200 hover:shadow-md"
                style={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div className="flex items-center">
                  <div className="flex-shrink-0 rounded-lg bg-purple-100 p-3">
                    <ArrowTrendingDownIcon className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4 min-w-0 flex-1">
                    <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                      Gasto Real
                    </p>
                    <p className="text-2xl font-bold truncate" style={{ color: 'var(--color-text)' }}>
                      {formatCurrencyShort(data.total_actual)}
                    </p>
                  </div>
                  <div
                    className="flex-shrink-0 h-3 w-3 rounded-full ml-2"
                    style={{ backgroundColor: getSemaforoColor(data.overall_semaforo, config) }}
                  />
                </div>
              </div>

              {/* Desvio */}
              <div
                className="rounded-xl p-5 transition-all duration-200 hover:shadow-md"
                style={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div className="flex items-center">
                  <div
                    className={`flex-shrink-0 rounded-lg p-3 ${getDeviationBgClass(data.overall_deviation_pct)}`}
                  >
                    <ExclamationTriangleIcon
                      className={`h-6 w-6 ${getDeviationTextClass(data.overall_deviation_pct)}`}
                    />
                  </div>
                  <div className="ml-4 min-w-0 flex-1">
                    <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                      Desvio
                    </p>
                    <p
                      className="text-2xl font-bold"
                      style={{ color: getDeviationColor(data.overall_deviation_pct, config) }}
                    >
                      {data.overall_deviation_pct > 0 ? '+' : ''}
                      {data.overall_deviation_pct.toFixed(1)}%
                    </p>
                  </div>
                  <div
                    className="flex-shrink-0 h-3 w-3 rounded-full ml-2"
                    style={{
                      backgroundColor: getDeviationColor(data.overall_deviation_pct, config),
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Budget vs Real by Category */}
            {categoryChartData.length > 0 && (
              <div
                className="rounded-xl p-6 transition-all duration-200"
                style={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>
                  Presupuesto vs Real por Categoria
                </h2>
                <div style={{ width: '100%', height: Math.max(categoryChartData.length * 60, 200) }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={categoryChartData}
                      layout="vertical"
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={config.border} />
                      <XAxis
                        type="number"
                        tick={{ fill: config.textSecondary, fontSize: 12 }}
                        tickFormatter={(val) => formatCurrencyShort(val)}
                      />
                      <YAxis
                        type="category"
                        dataKey="category"
                        tick={{ fill: config.textSecondary, fontSize: 12 }}
                        width={120}
                      />
                      <Tooltip
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{
                          backgroundColor: config.card,
                          border: `1px solid ${config.border}`,
                          borderRadius: '8px',
                          color: config.text,
                        }}
                        labelStyle={{ color: config.text }}
                      />
                      <Bar dataKey="Presupuestado" fill={config.primary} radius={[0, 4, 4, 0]} />
                      <Bar dataKey="Real" fill={config.warning} radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {/* Category legend with semaforo */}
                <div className="mt-4 flex flex-wrap gap-3">
                  {data.by_category.map((cat) => (
                    <div
                      key={cat.category}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        border: '1px solid var(--color-border)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      <div
                        className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: getSemaforoColor(cat.semaforo, config) }}
                      />
                      <span>{cat.category}</span>
                      <span style={{ color: getSemaforoColor(cat.semaforo, config) }}>
                        {cat.deviation_pct > 0 ? '+' : ''}
                        {cat.deviation_pct.toFixed(1)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section 3: Semaforo por Etapa */}
            {data.stages_health.length > 0 && (
              <div
                className="rounded-xl p-6 transition-all duration-200"
                style={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>
                  Semaforo por Etapa
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {data.stages_health.map((stage) => (
                    <div
                      key={stage.id}
                      className="rounded-lg p-4 transition-all duration-200 hover:shadow-md"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        border: '1px solid var(--color-border)',
                      }}
                    >
                      {/* Stage header */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className="flex-shrink-0 h-3 w-3 rounded-full"
                            style={{ backgroundColor: getSemaforoColor(stage.semaforo, config) }}
                          />
                          <span
                            className="text-sm font-semibold truncate"
                            style={{ color: 'var(--color-text)' }}
                          >
                            {stage.name}
                          </span>
                        </div>
                        <span
                          className="flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: config.primary + '20',
                            color: config.primary,
                          }}
                        >
                          {stage.status}
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="mb-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                            Avance
                          </span>
                          <span className="text-xs font-medium" style={{ color: 'var(--color-text)' }}>
                            {stage.progress_pct.toFixed(0)}%
                          </span>
                        </div>
                        <div
                          className="h-2 rounded-full overflow-hidden"
                          style={{ backgroundColor: config.border }}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(stage.progress_pct, 100)}%`,
                              backgroundColor: config.primary,
                            }}
                          />
                        </div>
                      </div>

                      {/* Budget bar */}
                      <div className="mb-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                            Presupuesto
                          </span>
                          <span className="text-xs font-medium" style={{ color: 'var(--color-text)' }}>
                            {stage.budget_pct.toFixed(0)}%
                          </span>
                        </div>
                        <div
                          className="h-2 rounded-full overflow-hidden"
                          style={{ backgroundColor: config.border }}
                        >
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${Math.min(stage.budget_pct, 100)}%`,
                              backgroundColor: getSemaforoColor(stage.semaforo, config),
                            }}
                          />
                        </div>
                      </div>

                      {/* Cost details */}
                      <div className="flex items-center justify-between mt-3 pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
                        <div>
                          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                            Estimado
                          </p>
                          <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                            {formatCurrencyShort(stage.estimated_cost)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                            Real
                          </p>
                          <p
                            className="text-sm font-medium"
                            style={{ color: getSemaforoColor(stage.semaforo, config) }}
                          >
                            {formatCurrencyShort(stage.actual_cost)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section 4: Cash Projection */}
            {cashProjectionData.length > 0 && (
              <div
                className="rounded-xl p-6 transition-all duration-200"
                style={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>
                  Proyeccion de Caja
                </h2>
                <div style={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={cashProjectionData}
                      margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={config.border} />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: config.textSecondary, fontSize: 12 }}
                      />
                      <YAxis
                        tick={{ fill: config.textSecondary, fontSize: 12 }}
                        tickFormatter={(val) => formatCurrencyShort(val)}
                      />
                      <Tooltip
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{
                          backgroundColor: config.card,
                          border: `1px solid ${config.border}`,
                          borderRadius: '8px',
                          color: config.text,
                        }}
                        labelStyle={{ color: config.text }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Ingresos"
                        stroke={config.success}
                        strokeWidth={2}
                        dot={{ fill: config.success, r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Egresos"
                        stroke={config.danger}
                        strokeWidth={2}
                        dot={{ fill: config.danger, r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="Neto"
                        stroke={config.primary}
                        strokeWidth={2}
                        dot={{ fill: config.primary, r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                {/* Chart legend */}
                <div className="mt-4 flex items-center justify-center gap-6">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: config.success }} />
                    <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                      Ingresos
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: config.danger }} />
                    <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                      Egresos
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full" style={{ backgroundColor: config.primary }} />
                    <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                      Neto
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
