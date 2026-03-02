import { useState, useEffect } from 'react';
import React from 'react';
import {
  PlusIcon,
  WrenchScrewdriverIcon,
  ClipboardDocumentCheckIcon,
  CameraIcon,
  ChartBarIcon,
  DocumentTextIcon,
  EyeIcon,
  PencilSquareIcon,
  ExclamationTriangleIcon,
  TruckIcon,
  ClipboardDocumentListIcon,
  ChatBubbleLeftIcon,
} from '@heroicons/react/24/outline';
import SideModal from '../components/SideModal';
import { ABMTable, ABMTableColumn, ABMTableAction } from '../components/ui/ABMPage';
import { certificatesAPI, workLogsAPI, projectsAPI } from '../services/api';
import { Certificate, WorkLogEntry } from '../types';
import { toast } from 'sonner';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ProjectProgress {
  id: number;
  name: string;
  progress_percentage: number;
  status: string;
}

const CERTIFICATE_STATUS = [
  { value: 'borrador', label: 'Borrador' },
  { value: 'enviado', label: 'Enviado' },
  { value: 'revision', label: 'En Revision' },
  { value: 'aprobado', label: 'Aprobado' },
  { value: 'rechazado', label: 'Rechazado' },
];

const WORK_CATEGORIES = [
  { value: 'obra', label: 'Obra', icon: WrenchScrewdriverIcon },
  { value: 'incidente', label: 'Incidente', icon: ExclamationTriangleIcon },
  { value: 'provision', label: 'Provision', icon: TruckIcon },
  { value: 'mantenimiento', label: 'Mantenimiento', icon: PencilSquareIcon },
  { value: 'inspeccion', label: 'Inspeccion', icon: ClipboardDocumentListIcon },
  { value: 'general', label: 'General', icon: ChatBubbleLeftIcon },
];

// ─── Helper Functions ─────────────────────────────────────────────────────────

const getStatusBadge = (status: string) => {
  const colors: Record<string, string> = {
    borrador: 'bg-gray-100 text-gray-800',
    enviado: 'bg-blue-100 text-blue-800',
    revision: 'bg-yellow-100 text-yellow-800',
    aprobado: 'bg-green-100 text-green-800',
    rechazado: 'bg-red-100 text-red-800',
  };
  const label = CERTIFICATE_STATUS.find(s => s.value === status)?.label || status;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
      {label}
    </span>
  );
};

const getCategoryIcon = (category: string): React.ComponentType<React.SVGProps<SVGSVGElement>> => {
  const cat = WORK_CATEGORIES.find(c => c.value === category.toLowerCase());
  return cat?.icon || DocumentTextIcon;
};

// ─── ABMTable Columns for Certificados ────────────────────────────────────────

const certificateColumns: ABMTableColumn<Certificate>[] = [
  {
    key: 'number',
    header: '#',
    sortable: true,
    render: (cert) => (
      <span className="font-medium" style={{ color: 'var(--color-text)' }}>
        {cert.number}
      </span>
    ),
  },
  {
    key: 'project_name',
    header: 'Proyecto',
    sortable: true,
    render: (cert) => (
      <span style={{ color: 'var(--color-text)' }}>{cert.project_name || '-'}</span>
    ),
  },
  {
    key: 'period',
    header: 'Periodo',
    sortable: true,
  },
  {
    key: 'progress_percentage',
    header: 'Avance',
    sortable: true,
    render: (cert) => (
      <div className="flex items-center">
        <div className="w-16 rounded-full h-2 mr-2" style={{ backgroundColor: 'var(--color-border)' }}>
          <div className="h-2 rounded-full bg-green-500" style={{ width: `${cert.progress_percentage}%` }} />
        </div>
        <span className="text-sm" style={{ color: 'var(--color-text)' }}>{cert.progress_percentage}%</span>
      </div>
    ),
  },
  {
    key: 'amount',
    header: 'Monto',
    sortable: true,
    render: (cert) => (
      <span style={{ color: 'var(--color-text)' }}>
        {cert.currency} ${Number(cert.amount).toLocaleString()}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Estado',
    sortable: true,
    sortValue: (cert) => cert.status,
    render: (cert) => getStatusBadge(cert.status),
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function Construction() {
  const [activeTab, setActiveTab] = useState<'certificates' | 'worklog' | 'progress'>('certificates');
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [workLog, setWorkLog] = useState<WorkLogEntry[]>([]);
  const [projects, setProjects] = useState<ProjectProgress[]>([]);
  const [loadingCerts, setLoadingCerts] = useState(true);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [showNewEntryModal, setShowNewEntryModal] = useState(false);

  useEffect(() => {
    loadCertificates();
    loadWorkLogs();
    loadProjects();
  }, []);

  const loadCertificates = async () => {
    setLoadingCerts(true);
    try {
      const response = await certificatesAPI.list();
      setCertificates(response.data);
    } catch (error) {
      console.error('Error loading certificates:', error);
      toast.error('Error al cargar certificados');
    } finally {
      setLoadingCerts(false);
    }
  };

  const loadWorkLogs = async () => {
    setLoadingLogs(true);
    try {
      const response = await workLogsAPI.list();
      setWorkLog(response.data);
    } catch (error) {
      console.error('Error loading work logs:', error);
      toast.error('Error al cargar bitacora');
    } finally {
      setLoadingLogs(false);
    }
  };

  const loadProjects = async () => {
    setLoadingProjects(true);
    try {
      const response = await projectsAPI.list({ status: 'construccion' });
      setProjects(response.data);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoadingProjects(false);
    }
  };

  const avgProgress = projects.length > 0
    ? Math.round(projects.reduce((sum, p) => sum + (p.progress_percentage || 0), 0) / projects.length)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 sm:truncate sm:text-3xl" style={{ color: 'var(--color-text)' }}>
            Gestion de Obra
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Certificados, bitacora y seguimiento de construccion
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-blue-100 p-3">
              <WrenchScrewdriverIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Proyectos Activos</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>{projects.length}</p>
            </div>
          </div>
        </div>
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-green-100 p-3">
              <ClipboardDocumentCheckIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Certificados</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>{certificates.length}</p>
            </div>
          </div>
        </div>
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-amber-100 p-3">
              <ChartBarIcon className="h-6 w-6 text-amber-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Avance Promedio</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>{avgProgress}%</p>
            </div>
          </div>
        </div>
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-purple-100 p-3">
              <DocumentTextIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Notas Bitacora</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>{workLog.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="shadow rounded-lg transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
        <div className="border-b" style={{ borderColor: 'var(--color-border)' }}>
          <nav className="-mb-px flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('certificates')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'certificates' ? 'border-current' : 'border-transparent'
              }`}
              style={{ color: activeTab === 'certificates' ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}
            >
              <ClipboardDocumentCheckIcon className="h-5 w-5 inline mr-2" />
              Certificados
            </button>
            <button
              onClick={() => setActiveTab('worklog')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'worklog' ? 'border-current' : 'border-transparent'
              }`}
              style={{ color: activeTab === 'worklog' ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}
            >
              <DocumentTextIcon className="h-5 w-5 inline mr-2" />
              Bitacora
            </button>
            <button
              onClick={() => setActiveTab('progress')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'progress' ? 'border-current' : 'border-transparent'
              }`}
              style={{ color: activeTab === 'progress' ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}
            >
              <ChartBarIcon className="h-5 w-5 inline mr-2" />
              Avance
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* ── Certificates Tab ── */}
          {activeTab === 'certificates' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium" style={{ color: 'var(--color-text)' }}>Certificados de Avance</h3>
                <button
                  className="inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold shadow-sm transition-colors"
                  style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
                >
                  <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
                  Nuevo Certificado
                </button>
              </div>

              {loadingCerts ? (
                <div className="flex justify-center py-12">
                  <div
                    className="animate-spin rounded-full h-8 w-8 border-4 border-t-transparent"
                    style={{ borderColor: 'var(--color-border)', borderTopColor: 'var(--color-primary)' }}
                  />
                </div>
              ) : (
                <ABMTable<Certificate>
                  data={certificates}
                  columns={certificateColumns}
                  keyExtractor={(cert) => cert.id}
                  onRowClick={(cert) => console.log('Certificate clicked:', cert.number)}
                  actions={(cert) => (
                    <>
                      <ABMTableAction
                        icon={<EyeIcon className="h-4 w-4" />}
                        onClick={() => console.log('View', cert.number)}
                        title="Ver detalle"
                      />
                      <ABMTableAction
                        icon={<PencilSquareIcon className="h-4 w-4" />}
                        onClick={() => console.log('Edit', cert.number)}
                        title="Editar"
                      />
                    </>
                  )}
                />
              )}
            </div>
          )}

          {/* ── Work Log Tab ── */}
          {activeTab === 'worklog' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium" style={{ color: 'var(--color-text)' }}>Bitacora de Obra</h3>
                <button
                  onClick={() => setShowNewEntryModal(true)}
                  className="inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold shadow-sm transition-colors"
                  style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
                >
                  <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
                  Nueva Nota
                </button>
              </div>

              {loadingLogs ? (
                <div className="flex justify-center py-12">
                  <div
                    className="animate-spin rounded-full h-8 w-8 border-4 border-t-transparent"
                    style={{ borderColor: 'var(--color-border)', borderTopColor: 'var(--color-primary)' }}
                  />
                </div>
              ) : workLog.length === 0 ? (
                <div className="text-center py-12">
                  <DocumentTextIcon className="h-12 w-12 mx-auto mb-3" style={{ color: 'var(--color-text-secondary)' }} />
                  <p style={{ color: 'var(--color-text-secondary)' }}>No hay entradas en la bitacora</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {workLog.map((entry) => (
                    <div key={entry.id} className="p-4 rounded-lg border" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-sidebar-hover)' }}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          {(() => { const CatIcon = getCategoryIcon(entry.category); return <CatIcon className="h-5 w-5" style={{ color: 'var(--color-text-secondary)' }} />; })()}
                          <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{entry.category}</span>
                          <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>- {entry.project_name || '-'}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm" style={{ color: 'var(--color-text)' }}>
                            {new Date(entry.log_date).toLocaleDateString('es-AR')}
                          </div>
                          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                            Por: {entry.author_name || '-'}
                          </div>
                        </div>
                      </div>
                      <p className="text-sm mb-2" style={{ color: 'var(--color-text)' }}>
                        {entry.title}
                        {entry.description && ` - ${entry.description}`}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Progress Tab ── */}
          {activeTab === 'progress' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium" style={{ color: 'var(--color-text)' }}>Avance de Proyectos</h3>

              {loadingProjects ? (
                <div className="flex justify-center py-12">
                  <div
                    className="animate-spin rounded-full h-8 w-8 border-4 border-t-transparent"
                    style={{ borderColor: 'var(--color-border)', borderTopColor: 'var(--color-primary)' }}
                  />
                </div>
              ) : projects.length === 0 ? (
                <div className="text-center py-12">
                  <ChartBarIcon className="h-12 w-12 mx-auto mb-3" style={{ color: 'var(--color-text-secondary)' }} />
                  <p style={{ color: 'var(--color-text-secondary)' }}>No hay proyectos en construccion</p>
                </div>
              ) : (
                projects.map((project) => {
                  const progress = project.progress_percentage || 0;
                  const barColor = progress >= 75 ? 'bg-green-500' : progress >= 40 ? 'bg-amber-500' : 'bg-blue-500';
                  return (
                    <div key={project.id} className="p-4 rounded-lg border" style={{ borderColor: 'var(--color-border)' }}>
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-medium" style={{ color: 'var(--color-text)' }}>{project.name}</h4>
                        <span className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>{progress}%</span>
                      </div>
                      <div className="w-full rounded-full h-3" style={{ backgroundColor: 'var(--color-border)' }}>
                        <div className={`h-3 rounded-full ${barColor}`} style={{ width: `${progress}%` }} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Side Modal Nueva Nota */}
      <SideModal
        isOpen={showNewEntryModal}
        onClose={() => setShowNewEntryModal(false)}
        title="Nueva Nota en Bitacora"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowNewEntryModal(false)}
              className="rounded-md px-3 py-2 text-sm font-semibold shadow-sm"
              style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => setShowNewEntryModal(false)}
              className="rounded-md px-3 py-2 text-sm font-semibold shadow-sm"
              style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
            >
              Guardar
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Proyecto</label>
            <select className="w-full px-3 py-2 rounded-md border focus:outline-none" style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}>
              <option value="">Seleccionar proyecto</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Categoria</label>
            <select className="w-full px-3 py-2 rounded-md border focus:outline-none" style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}>
              {WORK_CATEGORIES.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Titulo</label>
            <input type="text" className="w-full px-3 py-2 rounded-md border focus:outline-none" style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }} placeholder="Titulo de la nota..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Fecha</label>
              <input type="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full px-3 py-2 rounded-md border focus:outline-none" style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Trabajadores</label>
              <input type="number" min="0" className="w-full px-3 py-2 rounded-md border focus:outline-none" style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }} placeholder="0" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Descripcion</label>
            <textarea rows={4} className="w-full px-3 py-2 rounded-md border focus:outline-none" style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }} placeholder="Describe la actividad, incidente o novedad..." />
          </div>
          <div className="p-4 rounded-lg border-2 border-dashed text-center cursor-pointer" style={{ borderColor: 'var(--color-border)' }}>
            <CameraIcon className="h-8 w-8 mx-auto mb-2" style={{ color: 'var(--color-text-secondary)' }} />
            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Adjuntar fotos o documentos</p>
          </div>
        </div>
      </SideModal>
    </div>
  );
}
