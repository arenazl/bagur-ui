import { useState } from 'react';
import {
  PlusIcon,
  WrenchScrewdriverIcon,
  ClipboardDocumentCheckIcon,
  CameraIcon,
  ChartBarIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import SideModal from '../components/SideModal';

interface Certificate {
  id: number;
  number: string;
  project_name: string;
  period: string;
  progress_percentage: number;
  amount: number;
  status: 'borrador' | 'enviado' | 'revision' | 'aprobado' | 'rechazado';
  emission_date: string;
  approval_date?: string;
}

interface WorkLogEntry {
  id: number;
  project_name: string;
  date: string;
  time: string;
  category: string;
  author: string;
  description: string;
  has_attachments: boolean;
}

const mockCertificates: Certificate[] = [
  {
    id: 1,
    number: '#15',
    project_name: 'Torre Mirador',
    period: 'Octubre 2024',
    progress_percentage: 85,
    amount: 25000000,
    status: 'aprobado',
    emission_date: '2024-10-31',
    approval_date: '2024-11-05',
  },
  {
    id: 2,
    number: '#14',
    project_name: 'Torre Mirador',
    period: 'Septiembre 2024',
    progress_percentage: 80,
    amount: 23500000,
    status: 'aprobado',
    emission_date: '2024-09-30',
    approval_date: '2024-10-04',
  },
  {
    id: 3,
    number: '#13',
    project_name: 'Torre Mirador',
    period: 'Agosto 2024',
    progress_percentage: 75,
    amount: 22000000,
    status: 'revision',
    emission_date: '2024-08-31',
  },
  {
    id: 4,
    number: '#5',
    project_name: 'Edificio Sol',
    period: 'Octubre 2024',
    progress_percentage: 45,
    amount: 18000000,
    status: 'enviado',
    emission_date: '2024-10-31',
  },
];

const mockWorkLog: WorkLogEntry[] = [
  {
    id: 1,
    project_name: 'Torre Mirador',
    date: '2024-11-21',
    time: '14:35',
    category: 'Obra',
    author: 'Ing. Martinez',
    description: 'Inicio de losa nivel 8. Condiciones climaticas favorables. Hormigon H30 aprobado por laboratorio.',
    has_attachments: true,
  },
  {
    id: 2,
    project_name: 'Torre Mirador',
    date: '2024-11-20',
    time: '09:15',
    category: 'Incidente',
    author: 'Arq. Gonzalez',
    description: 'Rotura de caneria de agua en nivel 6. Se reparo de inmediato. Sin consecuencias.',
    has_attachments: false,
  },
  {
    id: 3,
    project_name: 'Torre Mirador',
    date: '2024-11-19',
    time: '16:00',
    category: 'Provision',
    author: 'Administracion',
    description: 'Llegada de aberturas piso 5 y 6. Almacenadas en obrador. Proveedor: VentanasPlus.',
    has_attachments: true,
  },
  {
    id: 4,
    project_name: 'Edificio Sol',
    date: '2024-11-21',
    time: '10:30',
    category: 'Inspeccion',
    author: 'Ing. Rodriguez',
    description: 'Inspeccion municipal aprobada. Se procede con cerramientos.',
    has_attachments: true,
  },
];

const CERTIFICATE_STATUS = [
  { value: 'borrador', label: 'Borrador' },
  { value: 'enviado', label: 'Enviado' },
  { value: 'revision', label: 'En Revision' },
  { value: 'aprobado', label: 'Aprobado' },
  { value: 'rechazado', label: 'Rechazado' },
];

const WORK_CATEGORIES = [
  { value: 'Obra', icon: '🏗️', color: 'blue' },
  { value: 'Incidente', icon: '⚠️', color: 'red' },
  { value: 'Provision', icon: '🚚', color: 'amber' },
  { value: 'Mantenimiento', icon: '🔧', color: 'gray' },
  { value: 'Inspeccion', icon: '📋', color: 'purple' },
  { value: 'General', icon: '💬', color: 'green' },
];

export default function Construction() {
  const [activeTab, setActiveTab] = useState<'certificates' | 'worklog' | 'progress'>('certificates');
  const [certificates] = useState<Certificate[]>(mockCertificates);
  const [workLog] = useState<WorkLogEntry[]>(mockWorkLog);
  const [showNewEntryModal, setShowNewEntryModal] = useState(false);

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

  const getCategoryIcon = (category: string) => {
    const cat = WORK_CATEGORIES.find(c => c.value === category);
    return cat?.icon || '📝';
  };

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
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>3</p>
            </div>
          </div>
        </div>
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-green-100 p-3">
              <ClipboardDocumentCheckIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Certificados Mes</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>4</p>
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
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>72%</p>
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
          {/* Certificates Tab */}
          {activeTab === 'certificates' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium" style={{ color: 'var(--color-text)' }}>Certificados de Avance</h3>
                <button
                  className="inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
                  Nuevo Certificado
                </button>
              </div>
              <div className="overflow-hidden rounded-lg border" style={{ borderColor: 'var(--color-border)' }}>
                <table className="min-w-full divide-y" style={{ borderColor: 'var(--color-border)' }}>
                  <thead style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>#</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>Proyecto</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>Periodo</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>Avance</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>Monto</th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    {certificates.map((cert) => (
                      <tr key={cert.id} className="transition-colors hover:opacity-80 cursor-pointer">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" style={{ color: 'var(--color-text)' }}>{cert.number}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: 'var(--color-text)' }}>{cert.project_name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: 'var(--color-text)' }}>{cert.period}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-16 rounded-full h-2 mr-2" style={{ backgroundColor: 'var(--color-border)' }}>
                              <div className="h-2 rounded-full bg-green-500" style={{ width: `${cert.progress_percentage}%` }} />
                            </div>
                            <span className="text-sm" style={{ color: 'var(--color-text)' }}>{cert.progress_percentage}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: 'var(--color-text)' }}>${(cert.amount / 1000000).toFixed(1)}M</td>
                        <td className="px-6 py-4 whitespace-nowrap">{getStatusBadge(cert.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Work Log Tab */}
          {activeTab === 'worklog' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-medium" style={{ color: 'var(--color-text)' }}>Bitacora de Obra</h3>
                <button
                  onClick={() => setShowNewEntryModal(true)}
                  className="inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" />
                  Nueva Nota
                </button>
              </div>
              <div className="space-y-4">
                {workLog.map((entry) => (
                  <div key={entry.id} className="p-4 rounded-lg border" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-sidebar-hover)' }}>
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{getCategoryIcon(entry.category)}</span>
                        <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{entry.category}</span>
                        <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>- {entry.project_name}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm" style={{ color: 'var(--color-text)' }}>{new Date(entry.date).toLocaleDateString('es-AR')} - {entry.time}</div>
                        <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Por: {entry.author}</div>
                      </div>
                    </div>
                    <p className="text-sm mb-2" style={{ color: 'var(--color-text)' }}>{entry.description}</p>
                    {entry.has_attachments && (
                      <div className="flex items-center gap-1 text-xs" style={{ color: 'var(--color-primary)' }}>
                        <CameraIcon className="h-4 w-4" />
                        Archivos adjuntos
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Progress Tab */}
          {activeTab === 'progress' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium" style={{ color: 'var(--color-text)' }}>Avance de Proyectos</h3>

              {/* Torre Mirador */}
              <div className="p-4 rounded-lg border" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-medium" style={{ color: 'var(--color-text)' }}>Torre Mirador</h4>
                  <span className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>85%</span>
                </div>
                <div className="w-full rounded-full h-3 mb-4" style={{ backgroundColor: 'var(--color-border)' }}>
                  <div className="h-3 rounded-full bg-green-500" style={{ width: '85%' }} />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Estructura</p>
                    <p className="font-medium" style={{ color: 'var(--color-text)' }}>100%</p>
                  </div>
                  <div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Mamposteria</p>
                    <p className="font-medium" style={{ color: 'var(--color-text)' }}>90%</p>
                  </div>
                  <div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Instalaciones</p>
                    <p className="font-medium" style={{ color: 'var(--color-text)' }}>80%</p>
                  </div>
                  <div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Terminaciones</p>
                    <p className="font-medium" style={{ color: 'var(--color-text)' }}>65%</p>
                  </div>
                </div>
              </div>

              {/* Edificio Sol */}
              <div className="p-4 rounded-lg border" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-medium" style={{ color: 'var(--color-text)' }}>Edificio Sol</h4>
                  <span className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>45%</span>
                </div>
                <div className="w-full rounded-full h-3 mb-4" style={{ backgroundColor: 'var(--color-border)' }}>
                  <div className="h-3 rounded-full bg-amber-500" style={{ width: '45%' }} />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Estructura</p>
                    <p className="font-medium" style={{ color: 'var(--color-text)' }}>70%</p>
                  </div>
                  <div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Mamposteria</p>
                    <p className="font-medium" style={{ color: 'var(--color-text)' }}>40%</p>
                  </div>
                  <div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Instalaciones</p>
                    <p className="font-medium" style={{ color: 'var(--color-text)' }}>30%</p>
                  </div>
                  <div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Terminaciones</p>
                    <p className="font-medium" style={{ color: 'var(--color-text)' }}>10%</p>
                  </div>
                </div>
              </div>

              {/* Las Acacias */}
              <div className="p-4 rounded-lg border" style={{ borderColor: 'var(--color-border)' }}>
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-medium" style={{ color: 'var(--color-text)' }}>Las Acacias</h4>
                  <span className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>15%</span>
                </div>
                <div className="w-full rounded-full h-3 mb-4" style={{ backgroundColor: 'var(--color-border)' }}>
                  <div className="h-3 rounded-full bg-blue-500" style={{ width: '15%' }} />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Estructura</p>
                    <p className="font-medium" style={{ color: 'var(--color-text)' }}>25%</p>
                  </div>
                  <div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Mamposteria</p>
                    <p className="font-medium" style={{ color: 'var(--color-text)' }}>0%</p>
                  </div>
                  <div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Instalaciones</p>
                    <p className="font-medium" style={{ color: 'var(--color-text)' }}>0%</p>
                  </div>
                  <div>
                    <p style={{ color: 'var(--color-text-secondary)' }}>Terminaciones</p>
                    <p className="font-medium" style={{ color: 'var(--color-text)' }}>0%</p>
                  </div>
                </div>
              </div>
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
              className="rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm"
              style={{ backgroundColor: 'var(--color-primary)' }}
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
              <option value="torre-mirador">Torre Mirador</option>
              <option value="edificio-sol">Edificio Sol</option>
              <option value="las-acacias">Las Acacias</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Categoria</label>
            <select className="w-full px-3 py-2 rounded-md border focus:outline-none" style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}>
              {WORK_CATEGORIES.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.icon} {cat.value}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Fecha</label>
              <input type="date" defaultValue={new Date().toISOString().split('T')[0]} className="w-full px-3 py-2 rounded-md border focus:outline-none" style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Hora</label>
              <input type="time" defaultValue={new Date().toTimeString().slice(0, 5)} className="w-full px-3 py-2 rounded-md border focus:outline-none" style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }} />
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
