import { useEffect, useState, Fragment } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Transition } from '@headlessui/react';
import {
  BuildingOffice2Icon,
  UserGroupIcon,
  DocumentTextIcon,
  UsersIcon,
  ArrowTrendingUpIcon,
  PlusIcon,
  MapPinIcon,
  CurrencyDollarIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  WrenchScrewdriverIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  HomeModernIcon,
  InformationCircleIcon,
  XMarkIcon,
  BookOpenIcon,
  TruckIcon,
  ArchiveBoxIcon,
  ClipboardDocumentCheckIcon,
  ShieldExclamationIcon,
  CalculatorIcon,
  ChartBarIcon,
} from '@heroicons/react/24/outline';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
  LineChart,
  Line,
} from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { analyticsAPI } from '../services/api';
import type { DashboardData, AccionPendiente } from '../types';

const statusLabels: Record<string, string> = {
  pre_proyecto: 'Pre-Proyecto',
  proyecto: 'Proyecto',
  construccion: 'Construccion',
  entrega: 'Entrega',
  completado: 'Completado',
  nuevo: 'Nuevo',
  contactado: 'Contactado',
  interesado: 'Interesado',
  visita_agendada: 'Visita',
  visitado: 'Visitado',
  negociando: 'Negociando',
  convertido: 'Convertido',
  perdido: 'Perdido',
  pendiente: 'Pendiente',
  en_progreso: 'En Progreso',
  demorado: 'Demorado',
};

const formatCurrency = (value: number): string => {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}k`;
  return `$${value.toLocaleString()}`;
};

export default function Dashboard() {
  const { user, hasRole } = useAuth();
  const { config } = useTheme();
  const COLORS = [config.primary, config.success, config.warning, config.danger, '#8b5cf6', '#06b6d4'];
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNewProjectButton, setShowNewProjectButton] = useState(false);
  const [showGuide, setShowGuide] = useState(() => {
    return localStorage.getItem('buildsys_guide_dismissed') !== 'true';
  });
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const dismissGuide = () => {
    setShowGuide(false);
    localStorage.setItem('buildsys_guide_dismissed', 'true');
  };

  const toggleSection = (key: string) => {
    setExpandedSection(prev => prev === key ? null : key);
  };

  useEffect(() => {
    const timer = setTimeout(() => setShowNewProjectButton(true), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await analyticsAPI.dashboard();
        setData(res.data);
      } catch (error) {
        console.error('Error fetching dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos dias';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const projectChartData = Object.entries(data.projects.by_status).map(([status, count]) => ({
    name: statusLabels[status] || status,
    value: count,
  }));

  const contactoChartData = data.contactos
    ? Object.entries(data.contactos.by_status).map(([status, count]) => ({
        name: statusLabels[status] || status,
        value: count,
      }))
    : [];

  const constructionChartData = data.construction.projects.map((p) => ({
    proyecto: p.name.length > 15 ? p.name.substring(0, 15) + '...' : p.name,
    progreso: p.progress,
  }));

  const stagesChartData = Object.entries(data.construction.stages_by_status)
    .filter(([, v]) => v > 0)
    .map(([status, count]) => ({
      name: statusLabels[status] || status,
      value: count,
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 sm:truncate sm:text-3xl sm:tracking-tight" style={{ color: 'var(--color-text)' }}>
            {getGreeting()}, {user?.first_name}
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Resumen de tu actividad en Bagur
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <Transition
            show={showNewProjectButton}
            as={Fragment}
            enter="transform transition duration-500 ease-out"
            enterFrom="opacity-0 scale-50 -translate-y-4"
            enterTo="opacity-100 scale-100 translate-y-0"
          >
            <button
              onClick={() => navigate('/projects?new=true')}
              className="group relative inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold shadow-lg overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-105"
              style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <PlusIcon className="h-5 w-5 transition-transform group-hover:rotate-90 duration-300" />
              <span>Nuevo Proyecto</span>
              <MapPinIcon className="h-4 w-4 opacity-70" />
            </button>
          </Transition>
        </div>
      </div>

      {/* Guía de Uso */}
      {showGuide && (
        <div className="rounded-xl overflow-hidden shadow-sm transition-all duration-300" style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}>
          <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--color-border)' }}>
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 rounded-lg p-2" style={{ backgroundColor: `${config.primary}15` }}>
                <BookOpenIcon className="h-5 w-5" style={{ color: config.primary }} />
              </div>
              <div>
                <h3 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>Guia de uso - BuildSys</h3>
                <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Conoce todas las funcionalidades del sistema</p>
              </div>
            </div>
            <button onClick={dismissGuide} className="p-1.5 rounded-lg transition-colors hover:bg-black/10" title="Cerrar guia">
              <XMarkIcon className="h-5 w-5" style={{ color: 'var(--color-text-secondary)' }} />
            </button>
          </div>
          <div className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
            {[
              {
                key: 'proyectos',
                icon: BuildingOffice2Icon,
                color: config.primary,
                title: 'Proyectos',
                desc: 'Centro de control de tus desarrollos inmobiliarios',
                content: [
                  ['Crear proyecto', 'Usa el boton "Nuevo Proyecto" o ve a Proyectos. Completa el wizard de 5 pasos: info basica, ubicacion, zonificacion, unidades y resumen.'],
                  ['Tipos', 'Edificio, Barrio Cerrado, Housing, Comercial o Mixto. Cada tipo adapta los campos disponibles.'],
                  ['Estados', 'Pre-Proyecto → Proyecto → Construccion → Entrega → Completado. Cambia el estado desde el detalle del proyecto.'],
                  ['Unidades', 'Dentro de cada proyecto, carga las unidades funcionales (deptos, lotes, locales). Cada una tiene su precio, superficie y estado de venta.'],
                  ['Detalle', 'Hace click en un proyecto para ver avance de obra, unidades, contratos asociados y documentos.'],
                ],
              },
              {
                key: 'comercial',
                icon: UsersIcon,
                color: config.success,
                title: 'Comercial (Contactos, Clientes, Contratos)',
                desc: 'Gestion del embudo de ventas completo',
                content: [
                  ['Contactos (Leads)', 'Registra prospectos interesados. Asignalos a un comercial, agenda seguimientos y trackea el origen (web, redes, referido, etc).'],
                  ['Pipeline', 'Nuevo → Contactado → Interesado → Visita Agendada → Visitado → Negociando → Convertido/Perdido.'],
                  ['Clientes', 'Cuando un contacto se convierte, se crea como Cliente con todos sus datos (DNI, CUIT, direccion). Los inversores se marcan aparte.'],
                  ['Contratos', 'Asocia un cliente a una unidad. Tipos: Fideicomiso, Boleto de Compraventa o Venta Directa. Define montos de reserva, boleto, cuotas y saldo final.'],
                  ['Reservas', 'El contrato arranca en estado "Reserva". Al firmar boleto pasa a "Boleto", luego "Activo" y finalmente "Completado".'],
                ],
              },
              {
                key: 'obra',
                icon: WrenchScrewdriverIcon,
                color: '#f59e0b',
                title: 'Obra (Construccion, Acopios, Entregas)',
                desc: 'Seguimiento de avance, materiales y entregas',
                content: [
                  ['Etapas de obra', 'Cada proyecto tiene etapas (Excavacion, Estructura, Mamposteria, etc). Asigna responsable, contratista, fechas y costos. Trackea el % de avance.'],
                  ['Bitacora de obra', 'Registra el dia a dia: clima, trabajadores presentes, tareas completadas, materiales usados e incidencias de seguridad.'],
                  ['Acopios (Stock)', 'Controla ingreso de materiales por proveedor. El sistema trackea cantidades compradas vs consumidas. Registra consumos por etapa.'],
                  ['Certificados', 'Genera certificados de avance de obra mensuales. Estados: Borrador → Enviado → Revision → Aprobado/Rechazado.'],
                  ['Entregas', 'Workflow completo: Pendiente → Pre-entrega Agendada → Pre-entrega Realizada → Posesion → Escriturando → Escriturado.'],
                ],
              },
              {
                key: 'finanzas',
                icon: CurrencyDollarIcon,
                color: '#8b5cf6',
                title: 'Finanzas (Cobranzas, CAC, Presupuestos)',
                desc: 'Control financiero integral',
                content: [
                  ['Cobranzas', 'Ve todas las cuotas pendientes, pagadas y vencidas por contrato. Registra pagos con metodo (transferencia, efectivo, cheque, cripto).'],
                  ['Motor CAC', 'Ajusta automaticamente las cuotas por indice CAC. El sistema compara el CAC original vs el actual para calcular el monto ajustado.'],
                  ['Indices CAC', 'Carga mensualmente los indices publicados por la Camara Argentina de la Construccion. Se usan para ajuste automatico de cuotas.'],
                  ['Presupuestos', 'Arma el presupuesto de obra por rubro (materiales, mano de obra, subcontratos, equipos, permisos). Compara estimado vs real.'],
                  ['Salud Financiera', 'Vista consolidada de ingresos, egresos, desvios presupuestarios y proyecciones por proyecto.'],
                ],
              },
              {
                key: 'postventa',
                icon: ShieldExclamationIcon,
                color: config.danger,
                title: 'Postventa (Reclamos)',
                desc: 'Gestion de garantias y reclamos post-entrega',
                content: [
                  ['Reclamos', 'Registra reclamos por unidad/cliente. Categorias: Garantia, Defecto, Instalacion, Estructura u Otro.'],
                  ['Prioridad', 'Baja, Media, Alta o Urgente. Los urgentes generan notificaciones automaticas.'],
                  ['Workflow', 'Abierto → En Progreso → Resuelto → Cerrado. Asigna responsable y registra la resolucion.'],
                  ['Seguimiento', 'Historial completo por unidad. Util para detectar patrones de defectos por proveedor o etapa de obra.'],
                ],
              },
              {
                key: 'admin',
                icon: MapPinIcon,
                color: '#06b6d4',
                title: 'Administracion (Proveedores, Zonificacion)',
                desc: 'Datos maestros del sistema',
                content: [
                  ['Proveedores', 'Profesionales asociados: arquitectos, ingenieros, contratistas, escribanos, agrimensores. Con datos de contacto y matricula.'],
                  ['Corralones/Suppliers', 'Proveedores de materiales con CUIT, datos bancarios (CBU/alias) y rating. Se asocian a compras de stock.'],
                  ['Zonificacion', 'Carga municipios y sus codigos de zonificacion (FOT, FOS, altura maxima, usos permitidos). Se asocian a proyectos.'],
                  ['CABA', 'Para proyectos en CABA, el sistema consulta la API de USIG para obtener datos de zonificacion automaticamente por direccion.'],
                ],
              },
              {
                key: 'tips',
                icon: InformationCircleIcon,
                color: config.primary,
                title: 'Tips y Atajos',
                desc: 'Aprovecha al maximo el sistema',
                content: [
                  ['Notificaciones', 'El icono de campana muestra cuotas vencidas, leads sin contactar, etapas demoradas y cambios en contratos.'],
                  ['Roles', 'Admin: acceso total. Comercial: contactos, clientes, contratos y cobranzas. Obra: construccion, acopios y entregas.'],
                  ['Busqueda', 'Cada listado tiene buscador. En Contactos filtra por estado, en Unidades por disponibilidad, en Pagos por estado.'],
                  ['AI Assistant', 'En el wizard de proyectos, el asistente de IA sugiere datos de zonificacion, tipos de unidades y descripciones.'],
                  ['Dark Mode', 'Cambia el tema desde el icono en la barra superior. El sistema recuerda tu preferencia.'],
                ],
              },
            ].map(section => (
              <div key={section.key}>
                <button
                  onClick={() => toggleSection(section.key)}
                  className="w-full flex items-center gap-3 px-5 py-3 transition-colors hover:bg-black/5"
                >
                  <div className="flex-shrink-0 rounded-lg p-1.5" style={{ backgroundColor: `${section.color}15` }}>
                    <section.icon className="h-4 w-4" style={{ color: section.color }} />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{section.title}</p>
                    <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{section.desc}</p>
                  </div>
                  <ChevronDownIcon
                    className="h-4 w-4 flex-shrink-0 transition-transform duration-200"
                    style={{
                      color: 'var(--color-text-secondary)',
                      transform: expandedSection === section.key ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                  />
                </button>
                {expandedSection === section.key && (
                  <div className="px-5 pb-4 pt-1">
                    <div className="rounded-lg p-4 space-y-3" style={{ backgroundColor: 'var(--color-background)' }}>
                      {section.content.map(([label, text], i) => (
                        <div key={i} className="flex gap-3">
                          <span className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white mt-0.5" style={{ backgroundColor: section.color }}>
                            {i + 1}
                          </span>
                          <div className="min-w-0">
                            <span className="text-xs font-bold" style={{ color: 'var(--color-text)' }}>{label}: </span>
                            <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{text}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="px-5 py-3 flex items-center justify-between" style={{ borderTop: '1px solid var(--color-border)', backgroundColor: 'var(--color-background)' }}>
            <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              Podes volver a ver esta guia desde el boton <InformationCircleIcon className="inline h-3.5 w-3.5" /> en el dashboard
            </p>
            <button
              onClick={dismissGuide}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
              style={{ color: config.primary, backgroundColor: `${config.primary}15` }}
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      {/* Botón para mostrar guía si fue cerrada */}
      {!showGuide && (
        <button
          onClick={() => { setShowGuide(true); localStorage.removeItem('buildsys_guide_dismissed'); }}
          className="flex items-center gap-2 text-xs px-3 py-1.5 rounded-lg transition-all duration-200 hover:scale-105"
          style={{ color: 'var(--color-text-secondary)', backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)' }}
        >
          <InformationCircleIcon className="h-4 w-4" />
          Ver guia de uso
        </button>
      )}

      {/* Acciones Pendientes */}
      {data.acciones_pendientes.length > 0 && (
        <div className="shadow rounded-xl overflow-hidden transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="px-4 py-4 sm:px-6 border-b" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-2">
              <ExclamationTriangleIcon className="h-5 w-5 text-amber-500" />
              <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                Acciones Pendientes
              </h3>
              <span className="ml-2 inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                {data.acciones_pendientes.length}
              </span>
            </div>
          </div>
          <ul className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
            {data.acciones_pendientes.slice(0, 8).map((accion, idx) => (
              <AccionItem key={idx} accion={accion} />
            ))}
          </ul>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          icon={BuildingOffice2Icon}
          label="Proyectos Activos"
          value={data.projects.total}
          accent={config.primary}
          subtitle={`${data.projects.avg_progress.toFixed(0)}% avance promedio`}
          progress={data.projects.avg_progress}
        />

        {hasRole(['admin', 'comercial']) && data.payments && (
          <>
            <StatsCard
              icon={CurrencyDollarIcon}
              label="Cobrado este Mes"
              value={formatCurrency(data.payments.cobrado_este_mes)}
              accent={config.success}
              sparkData={data.monthly_trends?.map(t => t.ventas)}
            />
            <StatsCard
              icon={ClockIcon}
              label="Pendiente de Cobro"
              value={formatCurrency(data.payments.pendiente)}
              accent={config.warning}
            />
            <StatsCard
              icon={ExclamationTriangleIcon}
              label="Cuotas Vencidas"
              value={data.payments.vencido_count}
              accent={config.danger}
              subtitle={formatCurrency(data.payments.vencido)}
              badge={{ value: data.payments.vencido_count, color: config.danger }}
            />
          </>
        )}

        {hasRole(['admin', 'comercial']) && data.contactos && (
          <>
            <StatsCard
              icon={UsersIcon}
              label="Contactos Activos"
              value={data.contactos.total}
              accent="#8b5cf6"
              subtitle={`${data.contactos.tasa_conversion}% conversion`}
              progress={data.contactos.tasa_conversion}
            />
            {data.units && (
              <StatsCard
                icon={HomeModernIcon}
                label="Unidades Disponibles"
                value={data.units.disponibles}
                accent="#06b6d4"
                subtitle={`de ${data.units.total} totales`}
                progress={data.units.ocupacion_pct}
              />
            )}
            {data.contracts && (
              <StatsCard
                icon={DocumentTextIcon}
                label="Contratos Activos"
                value={data.contracts.total}
                accent={config.primary}
              />
            )}
            <StatsCard
              icon={ArrowTrendingUpIcon}
              label="En Negociacion"
              value={data.contactos.by_status['negociando'] || 0}
              accent={config.warning}
            />
          </>
        )}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {projectChartData.length > 0 && (
          <ChartCard title="Estado de Proyectos">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={projectChartData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {projectChartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        )}

        {hasRole(['admin', 'comercial']) && contactoChartData.length > 0 ? (
          <ChartCard title="Embudo de Contactos">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={contactoChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill={config.primary} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        ) : (
          constructionChartData.length > 0 && (
            <ChartCard title="Avance de Obra por Proyecto">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={constructionChartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                    <YAxis dataKey="proyecto" type="category" width={120} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(value: number) => [`${value}%`, 'Progreso']} />
                    <Bar dataKey="progreso" fill={config.primary} radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          )
        )}
      </div>

      {/* Charts Row 2 - Trends (commercial) */}
      {hasRole(['admin', 'comercial']) && data.monthly_trends && data.monthly_trends.length > 0 && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard title="Tendencia Mensual de Contactos">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthly_trends}>
                  <defs>
                    <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={config.primary} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={config.primary} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorConv" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={config.success} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={config.success} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="contactos" stroke={config.primary} fillOpacity={1} fill="url(#colorLeads)" name="Contactos" />
                  <Area type="monotone" dataKey="conversiones" stroke={config.success} fillOpacity={1} fill="url(#colorConv)" name="Conversiones" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          <ChartCard title="Cobranzas Mensuales">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.monthly_trends}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => formatCurrency(value)} />
                  <Tooltip formatter={(value: number) => [formatCurrency(value), 'Cobranzas']} />
                  <Line type="monotone" dataKey="ventas" stroke={COLORS[4]} strokeWidth={3} dot={{ fill: COLORS[4], strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      )}

      {/* Charts Row 3 - Construction (shown for all when commercial already has funnel above) */}
      {constructionChartData.length > 0 && hasRole(['admin', 'comercial']) && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ChartCard title="Avance de Obra por Proyecto">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={constructionChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <YAxis dataKey="proyecto" type="category" width={120} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value: number) => [`${value}%`, 'Progreso']} />
                  <Bar dataKey="progreso" fill={config.primary} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {stagesChartData.length > 0 && (
            <ChartCard title="Etapas de Construccion">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stagesChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                      {stagesChartData.map((_, index) => (
                        <Cell key={`stage-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          )}
        </div>
      )}

      {/* Quick Actions */}
      <div className="shadow rounded-xl transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-semibold leading-6" style={{ color: 'var(--color-text)' }}>Acciones rapidas</h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {hasRole(['admin', 'comercial']) && (
              <>
                <QuickAction to="/contactos" icon={UsersIcon} iconBg="bg-green-100 group-hover:bg-green-200" iconColor="text-green-600" label="Nuevo Contacto" sublabel="Registrar prospecto" />
                <QuickAction to="/clients" icon={UserGroupIcon} iconBg="bg-blue-100 group-hover:bg-blue-200" iconColor="text-blue-600" label="Nuevo Cliente" sublabel="Registrar comprador" />
                <QuickAction to="/contracts" icon={DocumentTextIcon} iconBg="bg-purple-100 group-hover:bg-purple-200" iconColor="text-purple-600" label="Nueva Reserva" sublabel="Crear contrato" />
              </>
            )}
            <QuickAction to="/projects" icon={BuildingOffice2Icon} iconBg="bg-amber-100 group-hover:bg-amber-200" iconColor="text-amber-600" label="Ver Proyectos" sublabel="Listado de obras" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ──

function RadialProgress({ value, size = 44, stroke = 4, color }: { value: number; size?: number; stroke?: number; color: string }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, value));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <svg width={size} height={size} className="flex-shrink-0">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={stroke} className="opacity-10" />
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
        strokeDasharray={circumference} strokeDashoffset={offset}
        className="transition-all duration-700 ease-out" style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" fill={color} className="text-[10px] font-bold">
        {clamped.toFixed(0)}%
      </text>
    </svg>
  );
}

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const sparkData = data.map((v, i) => ({ v, i }));
  const gradientId = `spark-${color.replace('#', '')}`;
  return (
    <div className="flex-shrink-0" style={{ width: 80, height: 40 }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={sparkData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#${gradientId})`} dot={false} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function StatsCard({ icon: Icon, label, value, accent, subtitle, progress, sparkData, badge }: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  accent: string;
  subtitle?: string;
  progress?: number;
  sparkData?: number[];
  badge?: { value: number; color: string };
}) {
  return (
    <div
      className="relative overflow-hidden rounded-xl px-5 py-5 shadow-sm transition-all duration-200 hover:shadow-md"
      style={{ backgroundColor: 'var(--color-card)', borderLeft: `3px solid ${accent}`, border: `1px solid var(--color-border)`, borderLeftWidth: '3px', borderLeftColor: accent }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex-shrink-0 rounded-lg p-2" style={{ backgroundColor: `${accent}15` }}>
              <Icon className="h-5 w-5" style={{ color: accent }} aria-hidden="true" />
            </div>
            <p className="text-sm font-medium whitespace-nowrap" style={{ color: 'var(--color-text-secondary)' }}>{label}</p>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>{value}</p>
          {subtitle && <p className="mt-1 text-xs" style={{ color: 'var(--color-text-secondary)' }}>{subtitle}</p>}
        </div>
        <div className="flex-shrink-0 mt-1">
          {progress != null && <RadialProgress value={progress} color={accent} />}
          {sparkData && sparkData.length > 1 && <MiniSparkline data={sparkData} color={accent} />}
          {badge && badge.value > 0 && (
            <div className="flex items-center justify-center w-10 h-10 rounded-full text-white text-sm font-bold" style={{ backgroundColor: badge.color }}>
              {badge.value}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="shadow rounded-xl p-6 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
      <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>{title}</h3>
      {children}
    </div>
  );
}

function QuickAction({ to, icon: Icon, iconBg, iconColor, label, sublabel }: {
  to: string;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
  label: string;
  sublabel: string;
}) {
  return (
    <Link
      to={to}
      className="group relative flex items-center space-x-3 rounded-xl border px-6 py-5 shadow-sm transition-all hover:shadow-md"
      style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}
    >
      <div className={`flex-shrink-0 rounded-lg ${iconBg} p-3 transition-colors`}>
        <Icon className={`h-6 w-6 ${iconColor}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{label}</p>
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{sublabel}</p>
      </div>
    </Link>
  );
}

const accionIcons: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  payment_overdue: { icon: ExclamationTriangleIcon, color: 'text-red-500', bg: 'bg-red-50' },
  payment_upcoming: { icon: ClockIcon, color: 'text-amber-500', bg: 'bg-amber-50' },
  lead_stale: { icon: UserGroupIcon, color: 'text-purple-500', bg: 'bg-purple-50' },
  stage_delayed: { icon: WrenchScrewdriverIcon, color: 'text-orange-500', bg: 'bg-orange-50' },
};

function AccionItem({ accion }: { accion: AccionPendiente }) {
  const navigate = useNavigate();
  const config = accionIcons[accion.type] || { icon: ExclamationTriangleIcon, color: 'text-gray-500', bg: 'bg-gray-50' };
  const Icon = config.icon;

  return (
    <li
      onClick={() => navigate(accion.route)}
      className="flex items-center gap-4 px-4 py-3 sm:px-6 cursor-pointer transition-colors hover:bg-black/5"
    >
      <div className={`flex-shrink-0 rounded-lg p-2 ${config.bg}`}>
        <Icon className={`h-5 w-5 ${config.color}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>{accion.title}</p>
        <p className="text-xs truncate" style={{ color: 'var(--color-text-secondary)' }}>{accion.description}</p>
      </div>
      {accion.priority === 'high' && (
        <span className="flex-shrink-0 inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
          Urgente
        </span>
      )}
      <ChevronRightIcon className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }} />
    </li>
  );
}
