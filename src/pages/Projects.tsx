import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusIcon, BuildingOffice2Icon } from '@heroicons/react/24/outline';
import { projectsAPI } from '../services/api';
import { Project, PROJECT_STATUS } from '../types';
import { useAuth } from '../contexts/AuthContext';
import ProjectWizard from '../components/ProjectWizard';

export default function Projects() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [showWizard, setShowWizard] = useState(false);
  const { hasRole } = useAuth();

  // Open wizard if coming from dashboard with ?new=true
  useEffect(() => {
    if (searchParams.get('new') === 'true') {
      setShowWizard(true);
      setSearchParams({}, { replace: true }); // Clean URL
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    fetchProjects();
  }, [filter]);

  const fetchProjects = async () => {
    try {
      const params = filter ? { status: filter } : {};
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

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pre_proyecto: 'bg-gray-100 text-gray-800',
      proyecto: 'bg-blue-100 text-blue-800',
      construccion: 'bg-amber-100 text-amber-800',
      entrega: 'bg-green-100 text-green-800',
      completado: 'bg-emerald-100 text-emerald-800',
    };
    const label = PROJECT_STATUS.find(s => s.value === status)?.label || status;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
        {label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: 'var(--color-primary)' }}></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 sm:truncate sm:text-3xl" style={{ color: 'var(--color-text)' }}>
            Proyectos
          </h2>
        </div>
        {hasRole(['admin']) && (
          <div className="mt-4 flex md:ml-4 md:mt-0">
            <button
              type="button"
              onClick={() => setShowWizard(true)}
              className="inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:opacity-90"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
              Nuevo Proyecto
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="shadow rounded-lg p-4 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('')}
            className="px-3 py-1 rounded-full text-sm font-medium transition-colors"
            style={{
              backgroundColor: !filter ? 'var(--color-sidebar-hover)' : 'var(--color-background)',
              color: !filter ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            }}
          >
            Todos
          </button>
          {PROJECT_STATUS.map((status) => (
            <button
              key={status.value}
              onClick={() => setFilter(status.value)}
              className="px-3 py-1 rounded-full text-sm font-medium transition-colors"
              style={{
                backgroundColor: filter === status.value ? 'var(--color-sidebar-hover)' : 'var(--color-background)',
                color: filter === status.value ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              }}
            >
              {status.label}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="text-center py-12 shadow rounded-lg transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <BuildingOffice2Icon className="mx-auto h-12 w-12" style={{ color: 'var(--color-text-secondary)' }} />
          <h3 className="mt-2 text-sm font-semibold" style={{ color: 'var(--color-text)' }}>No hay proyectos</h3>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>Comienza creando un nuevo proyecto.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const statusGradients: Record<string, string> = {
              pre_proyecto: 'from-slate-600 to-slate-800',
              proyecto: 'from-indigo-500 to-indigo-700',
              construccion: 'from-amber-500 to-orange-600',
              entrega: 'from-emerald-500 to-teal-600',
              completado: 'from-green-500 to-green-700',
            };
            const gradient = statusGradients[project.status] || 'from-slate-500 to-slate-700';

            return (
            <Link
              key={project.id}
              to={`/projects/${project.id}`}
              className="group overflow-hidden shadow-lg rounded-xl hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              style={{ backgroundColor: 'var(--color-card)' }}
            >
              <div className={`h-28 bg-gradient-to-br ${gradient} relative overflow-hidden`}>
                {/* Pattern overlay */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute -right-4 -top-4 w-24 h-24 border-4 border-white rounded-full"></div>
                  <div className="absolute -right-8 top-8 w-32 h-32 border-4 border-white rounded-full"></div>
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
                  {getStatusBadge(project.status)}
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>{project.name}</h3>
                <p className="mt-1 text-sm line-clamp-2" style={{ color: 'var(--color-text-secondary)' }}>{project.description || 'Sin descripcion'}</p>

                <div className="mt-3 flex items-center text-sm">
                  <span style={{ color: 'var(--color-text-secondary)' }}>{project.city || 'Sin ubicacion'}</span>
                </div>

                {/* Progress bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span style={{ color: 'var(--color-text-secondary)' }}>Avance</span>
                    <span className="font-medium" style={{ color: 'var(--color-text)' }}>{project.progress_percentage}%</span>
                  </div>
                  <div className="mt-1 w-full rounded-full h-2" style={{ backgroundColor: 'var(--color-border)' }}>
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{ width: `${project.progress_percentage}%`, backgroundColor: 'var(--color-primary)' }}
                    />
                  </div>
                </div>
              </div>
            </Link>
          );
          })}
        </div>
      )}

      {/* Project Wizard */}
      <ProjectWizard
        isOpen={showWizard}
        onClose={() => setShowWizard(false)}
        onSubmit={handleCreateProject}
      />
    </div>
  );
}
