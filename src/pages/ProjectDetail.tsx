import React, { useEffect, useState, Fragment } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Transition } from '@headlessui/react';
import {
  ArrowLeftIcon,
  BuildingOffice2Icon,
  MapPinIcon,
  CalendarIcon,
  ChartBarIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
  WrenchScrewdriverIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  PaperClipIcon,
  XMarkIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  BanknotesIcon,
  ChevronDownIcon,
  ClipboardDocumentListIcon,
  PencilSquareIcon,
  KeyIcon,
  CheckBadgeIcon,
} from '@heroicons/react/24/outline';
import { projectsAPI, documentsAPI, providersAPI } from '../services/api';
import Autocomplete from '../components/Autocomplete';
import { Project, PROJECT_STATUS } from '../types';
import DocumentUpload from '../components/DocumentUpload';
import ProjectDataWizard from '../components/ProjectDataWizard';
import { useTheme } from '../contexts/ThemeContext';

interface Document {
  id: number;
  filename: string;
  file_url: string;
  file_type: string;
  file_size: number;
  document_type: string;
  description?: string;
  created_at: string;
}

interface TimelineEvent {
  id: string | number;
  date: string;
  title: string;
  description: string;
  type: 'milestone' | 'sale' | 'construction' | 'document' | 'payment';
  status?: 'completed' | 'pending' | 'warning';
  // Extended details for modal
  details?: {
    client?: { name: string; email: string; phone: string };
    unit?: { code: string; floor: number; price: number; area: number };
    amount?: number;
    percentage?: number;
    responsible?: string;
    notes?: string;
    documents?: { name: string; url: string }[];
  };
}


export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'info' | 'units' | 'sales' | 'construction' | 'documents'>('info');
  const [showHistoria, setShowHistoria] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [timeline, setTimeline] = useState<TimelineEvent[]>([]);
  const [loadingTimeline, setLoadingTimeline] = useState(false);
  const [expandedStage, setExpandedStage] = useState<string | null>(null);
  const [stageFormData, setStageFormData] = useState<Record<string, any>>({});
  const [savingStage, setSavingStage] = useState(false);
  const [showDataWizard, setShowDataWizard] = useState(false);
  const [wizardTarget, setWizardTarget] = useState<{ stageId: string; fieldKey?: string } | null>(null);
  const [buttonPulse, setButtonPulse] = useState(false);
  const { config } = useTheme();

  const openWizardTo = (stageId: string, fieldKey?: string) => {
    setWizardTarget({ stageId, fieldKey });
    setButtonPulse(true);
    setTimeout(() => {
      setButtonPulse(false);
      setShowDataWizard(true);
    }, 600);
  };

  // Definiciones de etapas con sus campos
  const STAGE_DEFINITIONS: Record<string, {
    name: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    color: string;
    fields: { key: string; label: string; type: 'text' | 'date' | 'number' | 'select' | 'textarea' | 'provider'; placeholder?: string; options?: string[]; providerType?: string }[];
  }> = {
    'pre_proyecto': {
      name: 'Pre-Proyecto',
      icon: ClipboardDocumentListIcon,
      color: 'bg-gray-500',
      fields: [
        { key: 'estudio_mercado', label: 'Estudio de Mercado', type: 'select', options: ['Pendiente', 'En curso', 'Completado'] },
        { key: 'factibilidad', label: 'Factibilidad Económica', type: 'select', options: ['Pendiente', 'Aprobada', 'Rechazada'] },
        { key: 'valor_terreno', label: 'Valor del Terreno (USD)', type: 'number', placeholder: '150000' },
        { key: 'superficie_terreno', label: 'Superficie (m²)', type: 'number', placeholder: '500' },
        { key: 'consultor', label: 'Consultor / Desarrollador', type: 'provider', placeholder: 'Buscar consultor...', providerType: 'consultor' },
        { key: 'notas', label: 'Observaciones', type: 'textarea', placeholder: 'Notas...' },
      ]
    },
    'proyecto': {
      name: 'Proyecto',
      icon: PencilSquareIcon,
      color: 'bg-blue-500',
      fields: [
        { key: 'arquitecto', label: 'Arquitecto', type: 'provider', placeholder: 'Buscar arquitecto...', providerType: 'arquitecto' },
        { key: 'estudio', label: 'Estudio de Arquitectura', type: 'provider', placeholder: 'Buscar estudio...', providerType: 'estudio_arquitectura' },
        { key: 'fecha_planos', label: 'Fecha Entrega Planos', type: 'date' },
        { key: 'estado_planos', label: 'Estado Planos', type: 'select', options: ['Pendiente', 'En diseño', 'En revisión', 'Aprobados'] },
        { key: 'permiso_municipal', label: 'Permiso Municipal', type: 'select', options: ['No iniciado', 'En trámite', 'Observado', 'Aprobado'] },
        { key: 'expediente', label: 'Nº Expediente', type: 'text', placeholder: 'EXP-2024-XXXX' },
        { key: 'costo_proyecto', label: 'Costo Proyecto (USD)', type: 'number', placeholder: '25000' },
        { key: 'notas', label: 'Observaciones', type: 'textarea', placeholder: 'Detalles...' },
      ]
    },
    'construccion': {
      name: 'Construcción',
      icon: WrenchScrewdriverIcon,
      color: 'bg-amber-500',
      fields: [
        { key: 'contratista', label: 'Contratista Principal', type: 'provider', placeholder: 'Buscar contratista...', providerType: 'contratista' },
        { key: 'director_obra', label: 'Director de Obra', type: 'provider', placeholder: 'Buscar director...', providerType: 'director_obra' },
        { key: 'fecha_inicio', label: 'Inicio de Obra', type: 'date' },
        { key: 'fecha_fin_est', label: 'Fin Estimado', type: 'date' },
        { key: 'presupuesto_obra', label: 'Presupuesto (USD)', type: 'number', placeholder: '500000' },
        { key: 'avance_actual', label: 'Avance Actual (%)', type: 'number', placeholder: '0' },
        { key: 'etapa_actual', label: 'Etapa Actual', type: 'select', options: ['Excavación', 'Fundaciones', 'Estructura', 'Mampostería', 'Instalaciones', 'Terminaciones', 'Detalles finales'] },
        { key: 'notas', label: 'Notas de Obra', type: 'textarea', placeholder: 'Observaciones...' },
      ]
    },
    'entrega': {
      name: 'Entrega',
      icon: KeyIcon,
      color: 'bg-green-500',
      fields: [
        { key: 'fecha_habilitacion', label: 'Fecha Habilitación', type: 'date' },
        { key: 'estado_habilitacion', label: 'Estado Habilitación', type: 'select', options: ['Pendiente', 'En trámite', 'Aprobada'] },
        { key: 'escribano', label: 'Escribano', type: 'provider', placeholder: 'Buscar escribano...', providerType: 'escribano' },
        { key: 'registro', label: 'Nº Registro', type: 'text', placeholder: 'Registro notarial' },
        { key: 'fecha_inicio_entregas', label: 'Inicio Entregas', type: 'date' },
        { key: 'unidades_entregadas', label: 'Unidades Entregadas', type: 'number', placeholder: '0' },
        { key: 'notas', label: 'Observaciones', type: 'textarea', placeholder: 'Detalles...' },
      ]
    },
    'completado': {
      name: 'Completado',
      icon: CheckBadgeIcon,
      color: 'bg-emerald-500',
      fields: [
        { key: 'fecha_cierre', label: 'Fecha de Cierre', type: 'date' },
        { key: 'garantia_hasta', label: 'Garantía Hasta', type: 'date' },
        { key: 'total_vendido', label: 'Total Vendido (USD)', type: 'number', placeholder: '0' },
        { key: 'rentabilidad', label: 'Rentabilidad (%)', type: 'number', placeholder: '0' },
        { key: 'documentacion', label: 'Documentación', type: 'select', options: ['Incompleta', 'En proceso', 'Completa'] },
        { key: 'notas', label: 'Notas Finales', type: 'textarea', placeholder: 'Resumen...' },
      ]
    }
  };

  const loadDocuments = async (projectId: number) => {
    setLoadingDocs(true);
    try {
      const response = await documentsAPI.list('project', projectId);
      setDocuments(response.data);
    } catch (error) {
      console.error('Error loading documents:', error);
      setDocuments([]);
    } finally {
      setLoadingDocs(false);
    }
  };

  const loadTimeline = async (projectId: number) => {
    setLoadingTimeline(true);
    try {
      const response = await projectsAPI.timeline(projectId);
      setTimeline(response.data);
    } catch (error) {
      console.error('Error loading timeline:', error);
      setTimeline([]);
    } finally {
      setLoadingTimeline(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchProject();
      loadTimeline(parseInt(id));
    }
  }, [id]);

  const fetchProject = async () => {
    try {
      const response = await projectsAPI.get(parseInt(id!));
      setProject(response.data);
    } catch (error) {
      console.error('Error fetching project:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pre_proyecto: '#64748B',
      proyecto: '#3B82F6',
      construccion: '#F59E0B',
      entrega: '#14B8A6',
      completado: '#22C55E',
    };
    const c = colors[status] || '#64748B';
    const label = PROJECT_STATUS.find(s => s.value === status)?.label || status;
    return (
      <span
        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold"
        style={{ backgroundColor: `${c}25`, color: c, border: `1px solid ${c}40` }}
      >
        {label}
      </span>
    );
  };

  const getEventIcon = (type: string) => {
    const icons: Record<string, typeof BuildingOffice2Icon> = {
      milestone: CheckCircleIcon,
      sale: CurrencyDollarIcon,
      construction: WrenchScrewdriverIcon,
      document: DocumentTextIcon,
      payment: ExclamationTriangleIcon,
    };
    return icons[type] || CheckCircleIcon;
  };

  const getEventColor = (type: string, status?: string) => {
    if (status === 'warning') return 'bg-red-500';
    if (status === 'pending') return 'bg-amber-500';
    const colors: Record<string, string> = {
      milestone: 'bg-purple-500',
      sale: 'bg-green-500',
      construction: 'bg-blue-500',
      document: 'bg-indigo-500',
      payment: 'bg-red-500',
    };
    return colors[type] || 'bg-gray-500';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: 'var(--color-primary)' }}></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>Proyecto no encontrado</h3>
        <Link to="/projects" className="mt-4 inline-flex items-center" style={{ color: 'var(--color-primary)' }}>
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Volver a proyectos
        </Link>
      </div>
    );
  }

  // ── Missing required fields per tab ──
  const getMissingCount = (tabKey: string): number => {
    if (!project) return 0;
    switch (tabKey) {
      case 'info': {
        const required = ['address', 'city', 'description', 'total_floors', 'estimated_budget', 'start_date'] as const;
        return required.filter(f => !(project as any)[f]).length;
      }
      case 'historia': {
        // Count missing fields for current stage + previous stages
        const stageOrder = ['pre_proyecto', 'proyecto', 'construccion', 'entrega', 'completado'];
        const currentIdx = stageOrder.indexOf(project.status || 'pre_proyecto');
        const stagesData = (project as any).stages_data || {};
        let missing = 0;
        for (let i = 0; i <= currentIdx; i++) {
          const key = stageOrder[i];
          const def = STAGE_DEFINITIONS[key];
          if (!def) continue;
          const data = stagesData[key] || {};
          missing += def.fields.filter(f => f.key !== 'notas' && !data[f.key]).length;
        }
        return missing;
      }
      default:
        return 0;
    }
  };

  const tabs = [
    { key: 'info', label: 'Info', icon: DocumentTextIcon },
    { key: 'units', label: 'Unidades', icon: BuildingOffice2Icon },
    { key: 'sales', label: 'Ventas', icon: CurrencyDollarIcon },
    { key: 'construction', label: 'Obra', icon: WrenchScrewdriverIcon },
    { key: 'documents', label: 'Documentos', icon: PaperClipIcon },
  ];

  const handleTabChange = (tab: string) => {
    setActiveTab(tab as any);
    if (tab === 'documents' && project) {
      loadDocuments(project.id);
    }
  };

  const handleStageExpand = (stageKey: string) => {
    if (expandedStage === stageKey) {
      setExpandedStage(null);
    } else {
      setExpandedStage(stageKey);
      // Cargar datos existentes del stage
      const stagesData = project?.stages_data || {};
      setStageFormData(stagesData[stageKey] || {});
    }
  };

  const handleStageFieldChange = (key: string, value: string) => {
    setStageFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSaveStage = async (stageKey: string) => {
    if (!project) return;
    setSavingStage(true);
    try {
      const currentStagesData = project.stages_data || {};
      const updatedStagesData = {
        ...currentStagesData,
        [stageKey]: stageFormData
      };
      await projectsAPI.update(project.id, { stages_data: updatedStagesData });
      setProject({ ...project, stages_data: updatedStagesData });
      setExpandedStage(null);
    } catch (error) {
      console.error('Error saving stage:', error);
    } finally {
      setSavingStage(false);
    }
  };

  const getStageStatus = (stageKey: string): 'completed' | 'current' | 'pending' => {
    const stageOrder = ['pre_proyecto', 'proyecto', 'construccion', 'entrega', 'completado'];
    const currentIdx = stageOrder.indexOf(project?.status || 'pre_proyecto');
    const thisIdx = stageOrder.indexOf(stageKey);
    if (thisIdx < currentIdx) return 'completed';
    if (thisIdx === currentIdx) return 'current';
    return 'pending';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/projects"
          className="p-2 rounded-lg transition-colors"
          style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
        >
          <ArrowLeftIcon className="h-5 w-5" style={{ color: 'var(--color-text)' }} />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>{project.name}</h1>
            {getStatusBadge(project.status)}
          </div>
          <p className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>{project.code}</p>
        </div>
        <button
          onClick={() => setShowDataWizard(true)}
          className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-300 active:scale-95 flex-shrink-0"
          style={{
            background: `linear-gradient(135deg, ${config.primary}, ${config.primaryHover})`,
            color: config.primaryForeground,
            boxShadow: buttonPulse ? `0 4px 28px ${config.primary}70` : `0 4px 12px ${config.primary}30`,
            transform: buttonPulse ? 'scale(1.1)' : 'scale(1)',
          }}
        >
          <ChartBarIcon className="h-4 w-4" /> Completar Datos
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl p-4 shadow" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <BuildingOffice2Icon className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Unidades</p>
              <p className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>{project.total_units}</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl p-4 shadow" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100">
              <UserGroupIcon className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Vendidas</p>
              <p className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>
                {Math.floor(project.total_units * 0.6)} <span className="text-sm font-normal" style={{ color: 'var(--color-text-secondary)' }}>({Math.floor(60)}%)</span>
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl p-4 shadow" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-100">
              <ChartBarIcon className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Avance Obra</p>
              <p className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>{project.progress_percentage}%</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl p-4 shadow" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-100">
              <MapPinIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Ubicacion</p>
              <p className="text-lg font-medium" style={{ color: 'var(--color-text)' }}>{project.city || 'Sin definir'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Historia - Sección colapsable separada */}
      <div className="rounded-xl shadow overflow-hidden" style={{ backgroundColor: 'var(--color-card)' }}>
        <button
          onClick={() => setShowHistoria(!showHistoria)}
          className="w-full flex items-center justify-between px-6 py-4 transition-colors"
          style={{ borderBottom: showHistoria ? '1px solid var(--color-border)' : 'none' }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-sidebar-hover)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
        >
          <div className="flex items-center gap-3">
            <ClockIcon className="h-5 w-5" style={{ color: 'var(--color-primary)' }} />
            <span className="font-semibold" style={{ color: 'var(--color-text)' }}>Historia del Proyecto</span>
            {(() => {
              const stageOrder = ['pre_proyecto', 'proyecto', 'construccion', 'entrega', 'completado'];
              const currentIdx = stageOrder.indexOf(project.status || 'pre_proyecto');
              const currentStage = STAGE_DEFINITIONS[stageOrder[currentIdx]];
              const totalStages = stageOrder.length;
              const completedStages = stageOrder.filter((_, i) => i < currentIdx).length;
              return (
                <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: `${config.primary}15`, color: config.primary }}>
                  {currentStage && <currentStage.icon className="h-3.5 w-3.5 inline" />} {currentStage?.name} — {completedStages}/{totalStages}
                </span>
              );
            })()}
            {getMissingCount('historia') > 0 && (
              <span
                className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[10px] font-bold text-white"
                style={{ backgroundColor: config.warning }}
              >
                {getMissingCount('historia')}
              </span>
            )}
          </div>
          <ChevronDownIcon
            className="h-5 w-5 transition-transform duration-200"
            style={{
              color: 'var(--color-text-secondary)',
              transform: showHistoria ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          />
        </button>

        {showHistoria && (
          <div className="p-6">
            <div className="space-y-4">
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                Toca cada etapa para editar
              </p>

              {/* Etapas Timeline */}
              <div className="relative">
                {Object.entries(STAGE_DEFINITIONS).map(([stageKey, stage], idx) => {
                  const status = getStageStatus(stageKey);
                  const isExpanded = expandedStage === stageKey;
                  const stageData = (project?.stages_data as Record<string, any>)?.[stageKey] || {};
                  const hasData = Object.keys(stageData).filter(k => k !== 'files' && stageData[k]).length > 0;

                  return (
                    <div key={stageKey} className="relative">
                      {idx < Object.keys(STAGE_DEFINITIONS).length - 1 && (
                        <div
                          className="absolute left-4 sm:left-5 top-10 sm:top-12 w-0.5 h-full -ml-px hidden sm:block"
                          style={{ backgroundColor: status === 'completed' ? 'var(--color-primary)' : 'var(--color-border)' }}
                        />
                      )}

                      <div className="relative pb-4 sm:pb-6">
                        <button
                          onClick={() => handleStageExpand(stageKey)}
                          className="w-full flex items-start gap-3 sm:gap-4 p-2 sm:p-3 rounded-xl transition-all hover:bg-opacity-50"
                          style={{ backgroundColor: isExpanded ? 'var(--color-sidebar-hover)' : 'transparent' }}
                        >
                          <div
                            className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                              status === 'completed' ? 'bg-green-500' :
                              status === 'current' ? stage.color :
                              'bg-gray-300'
                            }`}
                          >
                            {status === 'completed' ? (
                              <CheckCircleIcon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                            ) : (
                              <stage.icon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                            )}
                          </div>
                          <div className="flex-1 text-left min-w-0">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                              <p className="font-semibold text-sm sm:text-base" style={{ color: 'var(--color-text)' }}>
                                {stage.name}
                              </p>
                              <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
                                {status === 'current' && (
                                  <span className="px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-medium bg-amber-100 text-amber-800">
                                    Actual
                                  </span>
                                )}
                                {hasData && (
                                  <span className="px-1.5 sm:px-2 py-0.5 rounded text-[10px] sm:text-xs font-medium bg-blue-100 text-blue-800">
                                    Con datos
                                  </span>
                                )}
                              </div>
                            </div>
                            {hasData && !isExpanded && (
                              <p className="text-xs sm:text-sm mt-1 truncate" style={{ color: 'var(--color-text-secondary)' }}>
                                {Object.entries(stageData)
                                  .filter(([k, v]) => k !== 'files' && k !== 'notas' && v)
                                  .slice(0, 2)
                                  .map(([k, v]) => `${stage.fields.find(f => f.key === k)?.label || k}: ${v}`)
                                  .join(' • ')}
                              </p>
                            )}
                          </div>
                        </button>

                        {isExpanded && (
                          <div
                            className="ml-0 sm:ml-11 md:ml-14 mt-2 p-3 sm:p-4 rounded-xl border"
                            style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                              {stage.fields.map((field) => (
                                <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
                                  <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                                    {field.label}
                                  </label>
                                  {field.type === 'select' ? (
                                    <select
                                      value={stageFormData[field.key] || ''}
                                      onChange={(e) => handleStageFieldChange(field.key, e.target.value)}
                                      className="w-full px-3 py-2 rounded-lg border text-sm"
                                      style={{
                                        backgroundColor: 'var(--color-background)',
                                        borderColor: 'var(--color-border)',
                                        color: 'var(--color-text)'
                                      }}
                                    >
                                      <option value="">Seleccionar...</option>
                                      {field.options?.map(opt => (
                                        <option key={opt} value={opt}>{opt}</option>
                                      ))}
                                    </select>
                                  ) : field.type === 'textarea' ? (
                                    <textarea
                                      value={stageFormData[field.key] || ''}
                                      onChange={(e) => handleStageFieldChange(field.key, e.target.value)}
                                      placeholder={field.placeholder}
                                      rows={2}
                                      className="w-full px-3 py-2 rounded-lg border text-sm resize-none"
                                      style={{
                                        backgroundColor: 'var(--color-background)',
                                        borderColor: 'var(--color-border)',
                                        color: 'var(--color-text)'
                                      }}
                                    />
                                  ) : field.type === 'provider' ? (
                                    <Autocomplete
                                      value={stageFormData[field.key] || ''}
                                      onChange={(value) => handleStageFieldChange(field.key, value)}
                                      fetchOptions={async (query) => {
                                        if (query.length < 2) return [];
                                        try {
                                          const params: any = { search: query };
                                          if (field.providerType) params.provider_type = field.providerType;
                                          const response = await providersAPI.list(params);
                                          return response.data.map((p: any) =>
                                            p.company_name ? `${p.name} - ${p.company_name}` : p.name
                                          );
                                        } catch {
                                          return [];
                                        }
                                      }}
                                      placeholder={field.placeholder}
                                      debounceMs={300}
                                    />
                                  ) : (
                                    <input
                                      type={field.type}
                                      value={stageFormData[field.key] || ''}
                                      onChange={(e) => handleStageFieldChange(field.key, e.target.value)}
                                      placeholder={field.placeholder}
                                      className="w-full px-3 py-2 rounded-lg border text-sm"
                                      style={{
                                        backgroundColor: 'var(--color-background)',
                                        borderColor: 'var(--color-border)',
                                        color: 'var(--color-text)'
                                      }}
                                    />
                                  )}
                                </div>
                              ))}
                            </div>
                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 mt-4 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                              <button
                                onClick={() => setExpandedStage(null)}
                                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg text-sm font-medium"
                                style={{ color: 'var(--color-text-secondary)' }}
                              >
                                Cancelar
                              </button>
                              <button
                                onClick={() => handleSaveStage(stageKey)}
                                disabled={savingStage}
                                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg text-sm font-medium disabled:opacity-50"
                                style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
                              >
                                {savingStage ? 'Guardando...' : 'Guardar'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="rounded-xl shadow overflow-hidden" style={{ backgroundColor: 'var(--color-card)' }}>
        <div className="border-b overflow-x-auto" style={{ borderColor: 'var(--color-border)' }}>
          <nav className="flex -mb-px min-w-max">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              const missing = getMissingCount(tab.key);
              return (
                <button
                  key={tab.key}
                  onClick={() => handleTabChange(tab.key)}
                  className="relative flex items-center gap-2 px-4 sm:px-6 py-3 sm:py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap"
                  style={{
                    borderColor: isActive ? 'var(--color-primary)' : 'transparent',
                    color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  }}
                >
                  <Icon className="h-5 w-5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  {missing > 0 && (
                    <span
                      className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-[10px] font-bold text-white"
                      style={{ backgroundColor: config.warning }}
                    >
                      {missing}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'info' && (
            <div className="space-y-6">
              {/* Project Basic Info */}
              <div>
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>
                  Información del Proyecto
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--color-sidebar-hover)', borderColor: 'var(--color-border)' }}>
                    <p className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Código</p>
                    <p className="font-semibold" style={{ color: 'var(--color-text)' }}>{project.code}</p>
                  </div>
                  <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--color-sidebar-hover)', borderColor: 'var(--color-border)' }}>
                    <p className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Tipo</p>
                    <p className="font-semibold capitalize" style={{ color: 'var(--color-text)' }}>{project.project_type?.replace('_', ' ') || 'No definido'}</p>
                  </div>
                  <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--color-sidebar-hover)', borderColor: 'var(--color-border)' }}>
                    <p className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Estado</p>
                    {getStatusBadge(project.status)}
                  </div>
                  <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--color-sidebar-hover)', borderColor: 'var(--color-border)' }}>
                    <p className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Unidades Totales</p>
                    <p className="font-semibold" style={{ color: 'var(--color-text)' }}>{project.total_units}</p>
                  </div>
                  <div
                    className="p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md group"
                    style={{ backgroundColor: 'var(--color-sidebar-hover)', borderColor: 'var(--color-border)' }}
                    onClick={() => openWizardTo('info_general', 'total_floors')}
                  >
                    <p className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                      Pisos
                      <PencilSquareIcon className="h-3 w-3 opacity-0 group-hover:opacity-100 inline ml-1.5 transition-opacity" style={{ color: config.primary }} />
                    </p>
                    <p className="font-semibold" style={{ color: project.total_floors ? 'var(--color-text)' : config.warning }}>{project.total_floors || 'No definido'}</p>
                  </div>
                  <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--color-sidebar-hover)', borderColor: 'var(--color-border)' }}>
                    <p className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Avance</p>
                    <p className="font-semibold" style={{ color: 'var(--color-text)' }}>{project.progress_percentage || 0}%</p>
                  </div>
                </div>
              </div>

              {/* Location Info */}
              <div>
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>
                  Ubicación
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div
                    className="p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md group"
                    style={{ backgroundColor: 'var(--color-sidebar-hover)', borderColor: 'var(--color-border)' }}
                    onClick={() => openWizardTo('info_general', 'address')}
                  >
                    <p className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                      Dirección
                      <PencilSquareIcon className="h-3 w-3 opacity-0 group-hover:opacity-100 inline ml-1.5 transition-opacity" style={{ color: config.primary }} />
                    </p>
                    <p className="font-semibold" style={{ color: project.address ? 'var(--color-text)' : config.warning }}>{project.address || 'No definida'}</p>
                  </div>
                  <div
                    className="p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md group"
                    style={{ backgroundColor: 'var(--color-sidebar-hover)', borderColor: 'var(--color-border)' }}
                    onClick={() => openWizardTo('info_general', 'city')}
                  >
                    <p className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                      Ciudad
                      <PencilSquareIcon className="h-3 w-3 opacity-0 group-hover:opacity-100 inline ml-1.5 transition-opacity" style={{ color: config.primary }} />
                    </p>
                    <p className="font-semibold" style={{ color: project.city ? 'var(--color-text)' : config.warning }}>{project.city || 'No definida'}</p>
                  </div>
                  <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--color-sidebar-hover)', borderColor: 'var(--color-border)' }}>
                    <p className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Provincia</p>
                    <p className="font-semibold" style={{ color: 'var(--color-text)' }}>{project.province || 'No definida'}</p>
                  </div>
                  <div
                    className="p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md group"
                    style={{ backgroundColor: 'var(--color-sidebar-hover)', borderColor: 'var(--color-border)' }}
                    onClick={() => openWizardTo('info_general', 'neighborhood')}
                  >
                    <p className="text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                      Barrio
                      <PencilSquareIcon className="h-3 w-3 opacity-0 group-hover:opacity-100 inline ml-1.5 transition-opacity" style={{ color: config.primary }} />
                    </p>
                    <p className="font-semibold" style={{ color: project.neighborhood ? 'var(--color-text)' : config.warning }}>{project.neighborhood || 'No definido'}</p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>
                  Descripción
                </h3>
                <div
                  className="p-4 rounded-xl border cursor-pointer transition-all duration-200 hover:shadow-md group"
                  style={{ backgroundColor: 'var(--color-sidebar-hover)', borderColor: 'var(--color-border)' }}
                  onClick={() => openWizardTo('info_general', 'description')}
                >
                  {project.description ? (
                    <p style={{ color: 'var(--color-text)' }}>{project.description}</p>
                  ) : (
                    <p className="italic" style={{ color: config.warning }}>
                      Sin descripción — click para agregar
                      <PencilSquareIcon className="h-3 w-3 opacity-0 group-hover:opacity-100 inline ml-1.5 transition-opacity" style={{ color: config.primary }} />
                    </p>
                  )}
                </div>
              </div>

            </div>
          )}

          {activeTab === 'units' && (
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>
                Unidades del Proyecto
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                {Array.from({ length: project.total_units }, (_, i) => {
                  const status = i < project.total_units * 0.4 ? 'vendida' : i < project.total_units * 0.6 ? 'reservada' : 'disponible';
                  const colors = {
                    vendida: 'bg-green-500 text-white',
                    reservada: 'bg-amber-500 text-white',
                    disponible: 'bg-gray-100 text-gray-800',
                  };
                  return (
                    <button
                      key={i}
                      className={`p-3 rounded-lg text-center text-sm font-medium ${colors[status]} hover:opacity-80 transition-opacity`}
                    >
                      {String(i + 101).padStart(3, '0')}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-6 mt-6 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-500"></div>
                  <span style={{ color: 'var(--color-text-secondary)' }}>Vendida</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-amber-500"></div>
                  <span style={{ color: 'var(--color-text-secondary)' }}>Reservada</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-gray-200"></div>
                  <span style={{ color: 'var(--color-text-secondary)' }}>Disponible</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'sales' && (
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>
                Ventas y Reservas
              </h3>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                Proximamente: detalle de ventas y reservas del proyecto
              </p>
            </div>
          )}

          {activeTab === 'construction' && (
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>
                Avance de Obra
              </h3>
              <div className="mb-6">
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Progreso General</span>
                  <span className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>{project.progress_percentage}%</span>
                </div>
                <div className="w-full h-4 rounded-full" style={{ backgroundColor: 'var(--color-border)' }}>
                  <div
                    className="h-4 rounded-full transition-all"
                    style={{ width: `${project.progress_percentage}%`, backgroundColor: 'var(--color-primary)' }}
                  />
                </div>
              </div>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                Proximamente: detalle de certificados y bitacora de obra
              </p>
            </div>
          )}

          {activeTab === 'documents' && (
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>
                Documentos del Proyecto
              </h3>
              {loadingDocs ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: 'var(--color-primary)' }}></div>
                </div>
              ) : (
                <DocumentUpload
                  entityType="project"
                  entityId={project.id}
                  documents={documents}
                  onDocumentsChange={() => loadDocuments(project.id)}
                  documentTypes={[
                    { value: 'plano', label: 'Plano' },
                    { value: 'permiso', label: 'Permiso' },
                    { value: 'certificado', label: 'Certificado' },
                    { value: 'contrato', label: 'Contrato' },
                    { value: 'presupuesto', label: 'Presupuesto' },
                    { value: 'foto', label: 'Foto' },
                    { value: 'otro', label: 'Otro' },
                  ]}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Side Modal for Timeline Event Details */}
      <Transition.Root show={!!selectedEvent} as={Fragment}>
        <div className="relative z-50">
          {/* Backdrop */}
          <Transition.Child
            as={Fragment}
            enter="ease-in-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in-out duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div
              className="fixed inset-0 bg-black bg-opacity-50"
              onClick={() => setSelectedEvent(null)}
            />
          </Transition.Child>

          {/* Side Panel */}
          <div className="fixed inset-0 overflow-hidden">
            <div className="absolute inset-0 overflow-hidden">
              <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
                <Transition.Child
                  as={Fragment}
                  enter="transform transition ease-in-out duration-300"
                  enterFrom="translate-x-full"
                  enterTo="translate-x-0"
                  leave="transform transition ease-in-out duration-300"
                  leaveFrom="translate-x-0"
                  leaveTo="translate-x-full"
                >
                  <div
                    className="pointer-events-auto w-screen max-w-md shadow-2xl overflow-hidden flex flex-col h-full"
                    style={{ backgroundColor: 'var(--color-card)' }}
                  >
                    {/* Header */}
                    {selectedEvent && (
                      <>
                        <div
                          className="flex items-center justify-between p-4 border-b"
                          style={{ borderColor: 'var(--color-border)' }}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`h-10 w-10 rounded-full flex items-center justify-center ${getEventColor(selectedEvent.type, selectedEvent.status)}`}>
                              {(() => {
                                const Icon = getEventIcon(selectedEvent.type);
                                return <Icon className="h-5 w-5 text-white" />;
                              })()}
                            </div>
                            <div>
                              <h2 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                                {selectedEvent.title}
                              </h2>
                              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                                {new Date(selectedEvent.date).toLocaleDateString('es-AR', {
                                  weekday: 'long',
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric'
                                })}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setSelectedEvent(null)}
                            className="p-2 rounded-lg transition-colors"
                            style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
                          >
                            <XMarkIcon className="h-5 w-5" style={{ color: 'var(--color-text)' }} />
                          </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-6">
                          {/* Status Badge */}
                          {selectedEvent.status && (
                            <div>
                              {selectedEvent.status === 'completed' && (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                                  <CheckCircleIcon className="h-4 w-4 mr-1" />
                                  Completado
                                </span>
                              )}
                              {selectedEvent.status === 'pending' && (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800">
                                  <ClockIcon className="h-4 w-4 mr-1" />
                                  En progreso
                                </span>
                              )}
                              {selectedEvent.status === 'warning' && (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                                  <ExclamationTriangleIcon className="h-4 w-4 mr-1" />
                                  Requiere atencion
                                </span>
                              )}
                            </div>
                          )}

                          {/* Description */}
                          <div>
                            <h3 className="text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                              Descripcion
                            </h3>
                            <p style={{ color: 'var(--color-text)' }}>{selectedEvent.description}</p>
                          </div>

                          {/* Client Info */}
                          {selectedEvent.details?.client && (
                            <div
                              className="rounded-lg p-4"
                              style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
                            >
                              <h3 className="text-sm font-medium mb-3 flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                                <UserIcon className="h-4 w-4" />
                                Cliente
                              </h3>
                              <div className="space-y-2">
                                <p className="font-medium" style={{ color: 'var(--color-text)' }}>
                                  {selectedEvent.details.client.name}
                                </p>
                                <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                                  <EnvelopeIcon className="h-4 w-4" />
                                  <a href={`mailto:${selectedEvent.details.client.email}`} className="hover:underline" style={{ color: 'var(--color-primary)' }}>
                                    {selectedEvent.details.client.email}
                                  </a>
                                </div>
                                <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                                  <PhoneIcon className="h-4 w-4" />
                                  <a href={`tel:${selectedEvent.details.client.phone}`} className="hover:underline" style={{ color: 'var(--color-primary)' }}>
                                    {selectedEvent.details.client.phone}
                                  </a>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Unit Info */}
                          {selectedEvent.details?.unit && (
                            <div
                              className="rounded-lg p-4"
                              style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
                            >
                              <h3 className="text-sm font-medium mb-3 flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                                <BuildingOffice2Icon className="h-4 w-4" />
                                Unidad
                              </h3>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Codigo</p>
                                  <p className="font-semibold" style={{ color: 'var(--color-text)' }}>{selectedEvent.details.unit.code}</p>
                                </div>
                                <div>
                                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Piso</p>
                                  <p className="font-semibold" style={{ color: 'var(--color-text)' }}>{selectedEvent.details.unit.floor}</p>
                                </div>
                                <div>
                                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Superficie</p>
                                  <p className="font-semibold" style={{ color: 'var(--color-text)' }}>{selectedEvent.details.unit.area} m²</p>
                                </div>
                                <div>
                                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>Precio</p>
                                  <p className="font-semibold" style={{ color: 'var(--color-primary)' }}>USD {selectedEvent.details.unit.price.toLocaleString()}</p>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Amount */}
                          {selectedEvent.details?.amount && (
                            <div className="flex items-center justify-between p-4 rounded-lg" style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
                              <div className="flex items-center gap-2">
                                <BanknotesIcon className="h-5 w-5" style={{ color: 'var(--color-text-secondary)' }} />
                                <span style={{ color: 'var(--color-text-secondary)' }}>Monto</span>
                              </div>
                              <span className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>
                                USD {selectedEvent.details.amount.toLocaleString()}
                              </span>
                            </div>
                          )}

                          {/* Progress Percentage */}
                          {selectedEvent.details?.percentage !== undefined && (
                            <div>
                              <div className="flex justify-between mb-2">
                                <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Avance de obra</span>
                                <span className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>{selectedEvent.details.percentage}%</span>
                              </div>
                              <div className="w-full h-3 rounded-full" style={{ backgroundColor: 'var(--color-border)' }}>
                                <div
                                  className="h-3 rounded-full transition-all"
                                  style={{ width: `${selectedEvent.details.percentage}%`, backgroundColor: 'var(--color-primary)' }}
                                />
                              </div>
                            </div>
                          )}

                          {/* Responsible */}
                          {selectedEvent.details?.responsible && (
                            <div>
                              <h3 className="text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                                Responsable
                              </h3>
                              <p className="font-medium" style={{ color: 'var(--color-text)' }}>{selectedEvent.details.responsible}</p>
                            </div>
                          )}

                          {/* Notes */}
                          {selectedEvent.details?.notes && (
                            <div>
                              <h3 className="text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                                Notas
                              </h3>
                              <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text)' }}>{selectedEvent.details.notes}</p>
                            </div>
                          )}

                          {/* Documents */}
                          {selectedEvent.details?.documents && selectedEvent.details.documents.length > 0 && (
                            <div>
                              <h3 className="text-sm font-medium mb-3 flex items-center gap-2" style={{ color: 'var(--color-text-secondary)' }}>
                                <PaperClipIcon className="h-4 w-4" />
                                Documentos adjuntos
                              </h3>
                              <div className="space-y-2">
                                {selectedEvent.details.documents.map((doc, idx) => (
                                  <a
                                    key={idx}
                                    href={doc.url}
                                    className="flex items-center gap-3 p-3 rounded-lg transition-colors"
                                    style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
                                  >
                                    <DocumentTextIcon className="h-5 w-5" style={{ color: 'var(--color-primary)' }} />
                                    <span className="text-sm flex-1" style={{ color: 'var(--color-text)' }}>{doc.name}</span>
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </>
                    )}

                    {/* Footer */}
                    <div
                      className="p-4 border-t"
                      style={{ borderColor: 'var(--color-border)' }}
                    >
                      <button
                        onClick={() => setSelectedEvent(null)}
                        className="w-full py-2 px-4 rounded-lg font-medium transition-colors"
                        style={{
                          backgroundColor: 'var(--color-primary)',
                          color: 'white',
                        }}
                      >
                        Cerrar
                      </button>
                    </div>
                  </div>
                </Transition.Child>
              </div>
            </div>
          </div>
        </div>
      </Transition.Root>

      {/* Dynamic Data Wizard */}
      {project && (
        <ProjectDataWizard
          isOpen={showDataWizard}
          onClose={() => { setShowDataWizard(false); setWizardTarget(null); }}
          project={project}
          onSaved={(updated) => setProject(updated)}
          initialTarget={wizardTarget || undefined}
        />
      )}
    </div>
  );
}
