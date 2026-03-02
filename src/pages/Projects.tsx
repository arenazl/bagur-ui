import { ReactNode, useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  BuildingOffice2Icon,
  MapPinIcon,
  DocumentMagnifyingGlassIcon,
  CubeIcon,
  WrenchScrewdriverIcon,
  TruckIcon,
  CheckBadgeIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline';
import { projectsAPI } from '../services/api';
import { Project, PROJECT_STATUS } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import ProjectWizard from '../components/ProjectWizard';
import {
  ABMPage,
  ABMTable,
  ABMTableColumn,
  ABMCard,
} from '../components/ui/ABMPage';

// ─── Status helpers ──────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, { color: string; bg: string }> = {
  pre_proyecto: { color: '#94A3B8', bg: '#64748B' },
  proyecto: { color: '#60A5FA', bg: '#3B82F6' },
  construccion: { color: '#FBBF24', bg: '#F59E0B' },
  entrega: { color: '#2DD4BF', bg: '#14B8A6' },
  completado: { color: '#4ADE80', bg: '#22C55E' },
};

const STATUS_GRADIENTS: Record<string, string> = {
  pre_proyecto: 'from-slate-600 to-slate-800',
  proyecto: 'from-indigo-500 to-indigo-700',
  construccion: 'from-amber-500 to-orange-600',
  entrega: 'from-emerald-500 to-teal-600',
  completado: 'from-green-500 to-green-700',
};

function getStatusLabel(status: string) {
  return PROJECT_STATUS.find((s) => s.value === status)?.label || status;
}

function StatusBadge({ status }: { status: string }) {
  const colors = STATUS_COLORS[status] || { color: '#94A3B8', bg: '#64748B' };
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold"
      style={{ backgroundColor: `${colors.bg}25`, color: colors.bg, border: `1px solid ${colors.bg}40` }}
    >
      {getStatusLabel(status)}
    </span>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function Projects() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showWizard, setShowWizard] = useState(false);
  const { config } = useTheme();

  // Open wizard if coming from dashboard with ?new=true
  useEffect(() => {
    if (searchParams.get('new') === 'true') {
      setShowWizard(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    fetchProjects();
  }, [statusFilter]);

  const fetchProjects = async () => {
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await projectsAPI.list(params);
      setProjects(response.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (formData: any) => {
    await projectsAPI.create(formData);
    fetchProjects();
  };

  // ── Client-side search filtering ──
  const filtered = projects.filter((p) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      (p.city || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q)
    );
  });

  // ── Table columns ──
  const columns: ABMTableColumn<Project>[] = [
    {
      key: 'name',
      header: 'Proyecto',
      sortable: true,
      sortValue: (p) => p.name,
      render: (p) => (
        <div className="flex items-center gap-3">
          <div
            className="h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
          >
            <BuildingOffice2Icon className="h-5 w-5" style={{ color: 'var(--color-primary)' }} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{p.name}</div>
            <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              {p.code}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      sortValue: (p) => p.status,
      render: (p) => <StatusBadge status={p.status} />,
    },
    {
      key: 'city',
      header: 'Ubicacion',
      sortable: true,
      sortValue: (p) => p.city || '',
      render: (p) => (
        <div className="flex items-center gap-1.5 text-sm">
          <MapPinIcon className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }} />
          <span>{p.city || 'Sin ubicacion'}</span>
        </div>
      ),
    },
    {
      key: 'total_units',
      header: 'Unidades',
      sortable: true,
      sortValue: (p) => p.total_units,
      render: (p) => (
        <span className="text-sm font-medium">{p.total_units}</span>
      ),
    },
    {
      key: 'progress_percentage',
      header: 'Avance',
      sortable: true,
      sortValue: (p) => p.progress_percentage,
      render: (p) => (
        <div className="flex items-center gap-2 min-w-0" style={{ width: '120px' }}>
          <div
            className="flex-1 rounded-full h-2"
            style={{ backgroundColor: 'var(--color-border)' }}
          >
            <div
              className="h-2 rounded-full transition-all"
              style={{
                width: `${p.progress_percentage}%`,
                backgroundColor: 'var(--color-primary)',
              }}
            />
          </div>
          <span className="text-xs font-medium flex-shrink-0" style={{ color: 'var(--color-text)' }}>
            {p.progress_percentage}%
          </span>
        </div>
      ),
    },
    {
      key: 'created_at',
      header: 'Creado',
      sortable: true,
      sortValue: (p) => p.created_at || '',
      render: (p) => (
        <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {p.created_at ? new Date(p.created_at).toLocaleDateString('es-AR') : '—'}
        </span>
      ),
    },
    {
      key: 'updated_at',
      header: 'Modificado',
      sortable: true,
      sortValue: (p) => p.updated_at || '',
      render: (p) => (
        <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {p.updated_at ? new Date(p.updated_at).toLocaleDateString('es-AR') : '—'}
        </span>
      ),
    },
  ];

  // ── Status filter config with icons and colors ──
  const STATUS_FILTER_CONFIG: Record<string, { icon: ReactNode; color: string; bg: string }> = {
    pre_proyecto: { icon: <DocumentMagnifyingGlassIcon className="h-3.5 w-3.5" />, color: config.textSecondary, bg: `${config.textSecondary}20` },
    proyecto: { icon: <CubeIcon className="h-3.5 w-3.5" />, color: config.primary, bg: `${config.primary}20` },
    construccion: { icon: <WrenchScrewdriverIcon className="h-3.5 w-3.5" />, color: config.warning, bg: `${config.warning}20` },
    entrega: { icon: <TruckIcon className="h-3.5 w-3.5" />, color: config.success, bg: `${config.success}20` },
    completado: { icon: <CheckBadgeIcon className="h-3.5 w-3.5" />, color: config.success, bg: `${config.success}20` },
  };

  const secondaryFiltersNode = (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => setStatusFilter('')}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 active:scale-95"
        style={{
          backgroundColor: !statusFilter ? 'var(--color-primary)' : 'var(--color-background)',
          color: !statusFilter ? 'var(--color-primary-foreground)' : 'var(--color-text-secondary)',
          border: `1px solid ${!statusFilter ? 'var(--color-primary)' : 'var(--color-border)'}`,
        }}
      >
        Todos
      </button>
      {PROJECT_STATUS.map((status) => {
        const cfg = STATUS_FILTER_CONFIG[status.value];
        const isActive = statusFilter === status.value;
        return (
          <button
            key={status.value}
            onClick={() => setStatusFilter(status.value)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 active:scale-95"
            style={{
              backgroundColor: isActive ? cfg?.bg || 'var(--color-sidebar-hover)' : 'var(--color-background)',
              color: isActive ? cfg?.color || 'var(--color-primary)' : 'var(--color-text-secondary)',
              border: `1px solid ${isActive ? cfg?.color || 'var(--color-primary)' : 'var(--color-border)'}`,
            }}
          >
            {cfg?.icon}
            {status.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <ABMPage
        title="Proyectos"
        icon={<BuildingOffice2Icon className="h-5 w-5" />}
        buttonLabel={hasRole(['admin']) ? 'Nuevo Proyecto' : undefined}
        onAdd={hasRole(['admin']) ? () => setShowWizard(true) : undefined}
        searchPlaceholder="Buscar por nombre, codigo o ciudad..."
        searchValue={search}
        onSearchChange={setSearch}
        loading={loading}
        isEmpty={filtered.length === 0}
        emptyMessage="No hay proyectos"
        defaultViewMode="table"
        secondaryFilters={secondaryFiltersNode}
        tableView={
          <ABMTable
            data={filtered}
            columns={columns}
            keyExtractor={(p) => p.id}
            onRowClick={(p) => navigate(`/projects/${p.id}`)}
            defaultSortKey="name"
            defaultSortDirection="asc"
          />
        }
      >
        {/* ── Card view ── */}
        {filtered.map((project, i) => {
          const gradient = STATUS_GRADIENTS[project.status] || 'from-slate-500 to-slate-700';

          return (
            <ABMCard
              key={project.id}
              index={i}
              onClick={() => navigate(`/projects/${project.id}`)}
            >
              {/* Gradient header */}
              <div className={`-mx-4 -mt-4 sm:-mx-5 sm:-mt-5 h-28 bg-gradient-to-br ${gradient} relative overflow-hidden`}>
                {/* Pattern overlay */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute -right-4 -top-4 w-24 h-24 border-4 border-white rounded-full" />
                  <div className="absolute -right-8 top-8 w-32 h-32 border-4 border-white rounded-full" />
                </div>
                <div className="absolute inset-0 flex items-center justify-between px-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                      <BuildingOffice2Icon className="h-8 w-8 text-white" />
                    </div>
                    <div>
                      <p className="text-white/70 text-xs font-medium">{project.code}</p>
                      <p className="text-white font-bold text-lg">{project.total_units} unidades</p>
                    </div>
                  </div>
                  <StatusBadge status={project.status} />
                </div>
              </div>

              {/* Card body */}
              <div className="pt-4">
                <h3
                  className="text-lg font-semibold truncate"
                  style={{ color: 'var(--color-text)' }}
                >
                  {project.name}
                </h3>
                <p
                  className="mt-1 text-sm line-clamp-2"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {project.description || 'Sin descripcion'}
                </p>

                <div className="mt-3 flex items-center gap-1.5 text-sm">
                  <MapPinIcon className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }} />
                  <span style={{ color: 'var(--color-text-secondary)' }}>
                    {project.city || 'Sin ubicacion'}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span style={{ color: 'var(--color-text-secondary)' }}>Avance</span>
                    <span className="font-medium" style={{ color: 'var(--color-text)' }}>
                      {project.progress_percentage}%
                    </span>
                  </div>
                  <div
                    className="mt-1 w-full rounded-full h-2"
                    style={{ backgroundColor: 'var(--color-border)' }}
                  >
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{
                        width: `${project.progress_percentage}%`,
                        backgroundColor: 'var(--color-primary)',
                      }}
                    />
                  </div>
                </div>
              </div>
            </ABMCard>
          );
        })}
      </ABMPage>

      {/* Project Wizard (kept as modal -- too complex for sheet) */}
      <ProjectWizard
        isOpen={showWizard}
        onClose={() => setShowWizard(false)}
        onSubmit={handleCreateProject}
      />
    </>
  );
}
