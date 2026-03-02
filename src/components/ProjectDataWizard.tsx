import React, { useState, useEffect, useRef } from 'react';
import {
  XMarkIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PencilIcon,
  ClipboardDocumentListIcon,
  PencilSquareIcon,
  WrenchScrewdriverIcon,
  KeyIcon,
  CheckBadgeIcon,
  DocumentTextIcon,
  ChartBarIcon,
  CpuChipIcon,
  SparklesIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';
import { projectsAPI, providersAPI } from '../services/api';
import { useTheme } from '../contexts/ThemeContext';
import { Project, PROJECT_STATUS } from '../types';
import { toast } from 'sonner';
import Autocomplete from './Autocomplete';

// ─── Stage definitions with fields ──────────────────────────────────────────

interface StageField {
  key: string;
  label: string;
  type: 'text' | 'date' | 'number' | 'select' | 'textarea' | 'provider';
  placeholder?: string;
  options?: string[];
  providerType?: string;
  important?: boolean; // Fields that should trigger warnings when empty
}

interface StageDef {
  id: string;
  name: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  desc: string;
  fields: StageField[];
}

const STAGE_DEFS: StageDef[] = [
  {
    id: 'pre_proyecto', name: 'Pre-Proyecto', icon: ClipboardDocumentListIcon,
    desc: 'Evaluación inicial, análisis de mercado y factibilidad',
    fields: [
      { key: 'estudio_mercado', label: 'Estudio de Mercado', type: 'select', options: ['Pendiente', 'En curso', 'Completado'], important: true },
      { key: 'factibilidad', label: 'Factibilidad Económica', type: 'select', options: ['Pendiente', 'Aprobada', 'Rechazada'], important: true },
      { key: 'valor_terreno', label: 'Valor del Terreno (USD)', type: 'number', placeholder: '150000', important: true },
      { key: 'superficie_terreno', label: 'Superficie (m²)', type: 'number', placeholder: '500' },
      { key: 'consultor', label: 'Consultor / Desarrollador', type: 'provider', placeholder: 'Buscar consultor...', providerType: 'consultor' },
      { key: 'notas', label: 'Observaciones', type: 'textarea', placeholder: 'Notas sobre la evaluación inicial...' },
    ],
  },
  {
    id: 'proyecto', name: 'Proyecto', icon: PencilSquareIcon,
    desc: 'Diseño arquitectónico, planos y trámites de permisos',
    fields: [
      { key: 'arquitecto', label: 'Arquitecto', type: 'provider', placeholder: 'Buscar arquitecto...', providerType: 'arquitecto', important: true },
      { key: 'estudio', label: 'Estudio de Arquitectura', type: 'provider', placeholder: 'Buscar estudio...', providerType: 'estudio_arquitectura' },
      { key: 'fecha_planos', label: 'Fecha Entrega Planos', type: 'date' },
      { key: 'estado_planos', label: 'Estado Planos', type: 'select', options: ['Pendiente', 'En diseño', 'En revisión', 'Aprobados'], important: true },
      { key: 'permiso_municipal', label: 'Permiso Municipal', type: 'select', options: ['No iniciado', 'En trámite', 'Observado', 'Aprobado'], important: true },
      { key: 'expediente', label: 'Nº Expediente', type: 'text', placeholder: 'EXP-2024-XXXX' },
      { key: 'costo_proyecto', label: 'Costo Proyecto (USD)', type: 'number', placeholder: '25000' },
      { key: 'fecha_aprobacion', label: 'Fecha Aprobación Est.', type: 'date' },
      { key: 'notas', label: 'Observaciones', type: 'textarea', placeholder: 'Detalles del proyecto...' },
    ],
  },
  {
    id: 'construccion', name: 'Construcción', icon: WrenchScrewdriverIcon,
    desc: 'Ejecución de obra, control de avance y gestión de contratistas',
    fields: [
      { key: 'contratista', label: 'Contratista Principal', type: 'provider', placeholder: 'Buscar contratista...', providerType: 'contratista', important: true },
      { key: 'director_obra', label: 'Director de Obra', type: 'provider', placeholder: 'Buscar director...', providerType: 'director_obra', important: true },
      { key: 'fecha_inicio', label: 'Inicio de Obra', type: 'date', important: true },
      { key: 'fecha_fin_est', label: 'Fin Estimado', type: 'date', important: true },
      { key: 'presupuesto_obra', label: 'Presupuesto (USD)', type: 'number', placeholder: '500000', important: true },
      { key: 'avance_actual', label: 'Avance Actual (%)', type: 'number', placeholder: '0' },
      { key: 'etapa_actual', label: 'Etapa Actual', type: 'select', options: ['Excavación', 'Fundaciones', 'Estructura', 'Mampostería', 'Instalaciones', 'Terminaciones', 'Detalles finales'] },
      { key: 'notas', label: 'Notas de Obra', type: 'textarea', placeholder: 'Observaciones de avance...' },
    ],
  },
  {
    id: 'entrega', name: 'Entrega', icon: KeyIcon,
    desc: 'Habilitación, escrituración y entrega de unidades',
    fields: [
      { key: 'fecha_habilitacion', label: 'Fecha Habilitación', type: 'date', important: true },
      { key: 'estado_habilitacion', label: 'Estado Habilitación', type: 'select', options: ['Pendiente', 'En trámite', 'Aprobada'], important: true },
      { key: 'escribano', label: 'Escribano', type: 'provider', placeholder: 'Buscar escribano...', providerType: 'escribano' },
      { key: 'registro', label: 'Nº Registro', type: 'text', placeholder: 'Registro notarial' },
      { key: 'fecha_inicio_entregas', label: 'Inicio Entregas', type: 'date' },
      { key: 'unidades_entregadas', label: 'Unidades Entregadas', type: 'number', placeholder: '0' },
      { key: 'notas', label: 'Observaciones', type: 'textarea', placeholder: 'Detalles de entregas...' },
    ],
  },
  {
    id: 'completado', name: 'Completado', icon: CheckBadgeIcon,
    desc: 'Proyecto finalizado, garantías y cierre administrativo',
    fields: [
      { key: 'fecha_cierre', label: 'Fecha de Cierre', type: 'date', important: true },
      { key: 'garantia_hasta', label: 'Garantía Hasta', type: 'date' },
      { key: 'total_vendido', label: 'Total Vendido (USD)', type: 'number', placeholder: '0', important: true },
      { key: 'rentabilidad', label: 'Rentabilidad (%)', type: 'number', placeholder: '0' },
      { key: 'documentacion', label: 'Documentación', type: 'select', options: ['Incompleta', 'En proceso', 'Completa'], important: true },
      { key: 'notas', label: 'Notas Finales', type: 'textarea', placeholder: 'Resumen del proyecto...' },
    ],
  },
];

const STAGE_ORDER = ['pre_proyecto', 'proyecto', 'construccion', 'entrega', 'completado'];

const INFO_STAGE: StageDef = {
  id: 'info_general', name: 'Datos Generales', icon: DocumentTextIcon,
  desc: 'Información básica, ubicación y fechas del proyecto',
  fields: [
    { key: 'address', label: 'Dirección', type: 'text', placeholder: 'Av. Libertador 1234', important: true },
    { key: 'city', label: 'Ciudad', type: 'text', placeholder: 'Buenos Aires', important: true },
    { key: 'neighborhood', label: 'Barrio', type: 'text', placeholder: 'Palermo' },
    { key: 'description', label: 'Descripción', type: 'textarea', placeholder: 'Descripción del proyecto...' },
    { key: 'total_floors', label: 'Pisos Totales', type: 'number', placeholder: '10' },
    { key: 'estimated_budget', label: 'Presupuesto Estimado (USD)', type: 'number', placeholder: '1000000', important: true },
    { key: 'start_date', label: 'Fecha Inicio', type: 'date', important: true },
    { key: 'estimated_end_date', label: 'Fecha Fin Estimada', type: 'date' },
  ],
};

// ─── Types ──────────────────────────────────────────────────────────────────

interface ProjectDataWizardProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  onSaved: (updated: Project) => void;
  initialTarget?: { stageId: string; fieldKey?: string };
}

type WizardMode = 'overview' | 'editing';

// ─── AI Messages ────────────────────────────────────────────────────────────

function getStageAIMessages(stageDef: StageDef, stageData: Record<string, any>, project: Project): { type: 'tip' | 'warning' | 'info'; text: string }[] {
  const messages: { type: 'tip' | 'warning' | 'info'; text: string }[] = [];
  const filled = stageDef.fields.filter(f => stageData[f.key]);
  const missing = stageDef.fields.filter(f => f.important && !stageData[f.key]);

  if (missing.length > 0) {
    messages.push({
      type: 'warning',
      text: `Faltan ${missing.length} campo${missing.length > 1 ? 's' : ''} importante${missing.length > 1 ? 's' : ''}: ${missing.map(f => f.label).join(', ')}.`,
    });
  }

  if (filled.length === stageDef.fields.length) {
    messages.push({ type: 'tip', text: '¡Todos los campos completos! Podés seguir con la siguiente etapa.' });
  } else if (filled.length > 0) {
    const pct = Math.round((filled.length / stageDef.fields.length) * 100);
    messages.push({ type: 'info', text: `${pct}% completado (${filled.length} de ${stageDef.fields.length} campos).` });
  }

  // Contextual tips
  if (stageDef.id === 'pre_proyecto') {
    if (!stageData.factibilidad || stageData.factibilidad === 'Pendiente') {
      messages.push({ type: 'tip', text: 'La factibilidad económica es clave antes de avanzar al diseño.' });
    }
  }
  if (stageDef.id === 'proyecto') {
    if (stageData.permiso_municipal === 'Observado') {
      messages.push({ type: 'warning', text: 'El permiso tiene observaciones. Verificá los requerimientos del municipio.' });
    }
  }
  if (stageDef.id === 'construccion') {
    if (stageData.avance_actual && parseInt(stageData.avance_actual) > 80 && !stageData.fecha_fin_est) {
      messages.push({ type: 'warning', text: 'Con más del 80% de avance, deberías definir la fecha estimada de fin.' });
    }
  }
  if (stageDef.id === 'entrega') {
    if (stageData.estado_habilitacion === 'Aprobada' && !stageData.escribano) {
      messages.push({ type: 'tip', text: 'Con la habilitación aprobada, es buen momento para asignar escribano.' });
    }
  }

  return messages;
}

// ─── Field-specific AI Tips ──────────────────────────────────────────────────

const FIELD_TIPS: Record<string, string> = {
  // info_general
  address: 'La dirección exacta mejora la geolocalización en reportes y mapas del proyecto.',
  city: 'La ciudad permite agrupar proyectos por zona geográfica en el dashboard.',
  neighborhood: 'El barrio ayuda a segmentar el mercado y comparar precios por m².',
  description: 'Una buena descripción facilita la comunicación con inversores y compradores.',
  total_floors: 'Los pisos totales permiten calcular superficies estimadas y costos por piso.',
  estimated_budget: 'El presupuesto estimado es clave para el módulo de salud financiera y desvíos.',
  start_date: 'La fecha de inicio se usa en cronogramas y proyecciones de cash-flow.',
  estimated_end_date: 'La fecha fin estimada permite calcular desviaciones en el timeline.',
  // pre_proyecto
  estudio_mercado: 'Un estudio de mercado sólido valida la demanda antes de invertir.',
  factibilidad: 'La factibilidad económica determina si el proyecto es viable financieramente.',
  valor_terreno: 'El valor del terreno es el punto de partida del análisis de costos.',
  superficie_terreno: 'La superficie define la capacidad constructiva del lote.',
  consultor: 'Un buen consultor puede identificar riesgos tempranos en el proyecto.',
  // proyecto
  arquitecto: 'Asignar arquitecto temprano agiliza el diseño y la tramitación de permisos.',
  estudio: 'El estudio coordina planos, renders y documentación técnica.',
  fecha_planos: 'Definir fecha de entrega de planos ayuda al seguimiento del cronograma.',
  estado_planos: 'El estado de planos indica si se puede avanzar con permisos municipales.',
  permiso_municipal: 'Sin permiso aprobado no se puede iniciar la obra legalmente.',
  expediente: 'El número de expediente permite hacer seguimiento en el municipio.',
  costo_proyecto: 'Registrar el costo del proyecto permite analizar su incidencia sobre el total.',
  fecha_aprobacion: 'La fecha de aprobación marca el inicio formal del permiso de obra.',
  // construccion
  contratista: 'El contratista principal es responsable de la ejecución y cumplimiento de plazos.',
  director_obra: 'El director de obra supervisa calidad y cumplimiento de planos.',
  fecha_inicio: 'La fecha de inicio de obra es clave para calcular el cronograma real.',
  fecha_fin_est: 'La fecha estimada de fin permite medir desvíos en tiempo de obra.',
  presupuesto_obra: 'El presupuesto de obra alimenta el módulo de salud financiera.',
  avance_actual: 'Mantené el avance actualizado para certificados y reportes de progreso.',
  etapa_actual: 'La etapa actual contextualiza el progreso general de la construcción.',
  // entrega
  fecha_habilitacion: 'Sin habilitación no se pueden iniciar las entregas formales a compradores.',
  estado_habilitacion: 'El estado de habilitación marca la viabilidad de escriturar unidades.',
  escribano: 'El escribano gestiona boletos y escrituras de cada unidad vendida.',
  registro: 'El número de registro identifica al escribano en actuación.',
  fecha_inicio_entregas: 'Definir inicio de entregas ayuda a coordinar con compradores.',
  unidades_entregadas: 'Registrar entregas permite medir el avance post-construcción.',
  // completado
  fecha_cierre: 'La fecha de cierre marca el fin administrativo del proyecto.',
  garantia_hasta: 'La garantía define el periodo de responsabilidad post-entrega.',
  total_vendido: 'El total vendido permite calcular la rentabilidad final del emprendimiento.',
  rentabilidad: 'La rentabilidad es el indicador clave para evaluar futuros proyectos.',
  documentacion: 'Documentación completa protege legalmente ante reclamos post-venta.',
  // generic
  notas: 'Las observaciones son útiles para registrar decisiones y contexto importantes.',
};

// ─── Helpers ────────────────────────────────────────────────────────────────

function getStageCompletion(stageDef: StageDef, stageData: Record<string, any>): { filled: number; total: number; pct: number } {
  const total = stageDef.fields.length;
  const filled = stageDef.fields.filter(f => stageData[f.key]).length;
  return { filled, total, pct: total > 0 ? Math.round((filled / total) * 100) : 0 };
}

function isStageRelevant(stageId: string, projectStatus: string): boolean {
  const currentIdx = STAGE_ORDER.indexOf(projectStatus);
  const stageIdx = STAGE_ORDER.indexOf(stageId);
  return stageIdx <= currentIdx;
}

function getOverviewAIMessages(project: Project, stages: StageDef[], stagesData: Record<string, Record<string, any>>): { type: 'tip' | 'warning' | 'info'; text: string }[] {
  const messages: { type: 'tip' | 'warning' | 'info'; text: string }[] = [];
  if (!(project as any).address || !(project as any).city) {
    messages.push({ type: 'warning', text: 'Completá la dirección y ciudad para ubicar el proyecto en reportes.' });
  }
  if (!(project as any).estimated_budget) {
    messages.push({ type: 'tip', text: 'Un presupuesto estimado permite comparar con costos reales.' });
  }
  if (!(project as any).start_date) {
    messages.push({ type: 'info', text: 'La fecha de inicio se usa para cronogramas y proyecciones.' });
  }
  const currentStage = stages.find(s => s.id === project.status);
  if (currentStage) {
    const data = stagesData[currentStage.id] || {};
    const missing = currentStage.fields.filter(f => f.important && !data[f.key]);
    if (missing.length > 0) {
      messages.push({ type: 'warning', text: `${currentStage.name}: ${missing.length} campo${missing.length > 1 ? 's' : ''} importante${missing.length > 1 ? 's' : ''} pendiente${missing.length > 1 ? 's' : ''}.` });
    }
  }
  if (messages.length === 0) {
    messages.push({ type: 'tip', text: '¡Excelente! Toda la información clave del proyecto está completa.' });
  }
  return messages;
}

// ─── Main Component ─────────────────────────────────────────────────────────

export default function ProjectDataWizard({ isOpen, onClose, project, onSaved, initialTarget }: ProjectDataWizardProps) {
  const { config } = useTheme();
  const [mode, setMode] = useState<WizardMode>('overview');
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [saving, setSaving] = useState(false);
  const [highlightField, setHighlightField] = useState<string | null>(null);
  const [highlightRing, setHighlightRing] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Get relevant stages (up to current project status) + info_general always first
  const relevantStages = STAGE_DEFS.filter(s => isStageRelevant(s.id, project.status));
  const allStages = [INFO_STAGE, ...relevantStages];

  // Build combined stages data (stages_data + base project fields for info_general)
  const rawStagesData: Record<string, Record<string, any>> = (project as any).stages_data || {};
  const infoData: Record<string, any> = {};
  INFO_STAGE.fields.forEach(f => { infoData[f.key] = (project as any)[f.key] || ''; });
  const allStagesData: Record<string, Record<string, any>> = { info_general: infoData, ...rawStagesData };

  // Find first stage with missing important data
  const getRecommendedStage = (): number => {
    for (let i = 0; i < allStages.length; i++) {
      const s = allStages[i];
      const data = allStagesData[s.id] || {};
      const hasMissing = s.fields.some(f => f.important && !data[f.key]);
      if (hasMissing) return i;
    }
    return 0;
  };

  // Reset state when opening (or jump to target)
  useEffect(() => {
    if (isOpen) {
      setHighlightField(null);
      setHighlightRing(null);
      if (initialTarget) {
        const idx = allStages.findIndex(s => s.id === initialTarget.stageId);
        if (idx >= 0) {
          setActiveStageIdx(idx);
          setMode('editing');
          if (initialTarget.fieldKey) {
            setHighlightField(initialTarget.fieldKey);
            setHighlightRing(initialTarget.fieldKey);
            setTimeout(() => {
              const el = document.getElementById(`wf-${initialTarget.fieldKey}`);
              el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              el?.querySelector<HTMLElement>('input,select,textarea')?.focus();
            }, 400);
            // Only auto-clear the ring animation, keep the AI tip
            setTimeout(() => setHighlightRing(null), 4000);
          }
          return;
        }
      }
      setMode('overview');
      setActiveStageIdx(0);
    }
  }, [isOpen]);

  // Load form data when entering edit mode or changing stage
  useEffect(() => {
    if (mode === 'editing') {
      const stage = allStages[activeStageIdx];
      if (stage) {
        if (stage.id === 'info_general') {
          const data: Record<string, any> = {};
          stage.fields.forEach(f => { data[f.key] = (project as any)[f.key] || ''; });
          setFormData(data);
        } else {
          setFormData(rawStagesData[stage.id] || {});
        }
      }
    }
  }, [mode, activeStageIdx]);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [mode, activeStageIdx]);

  const handleFieldChange = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    const stage = allStages[activeStageIdx];
    if (!stage) return;
    setSaving(true);
    try {
      if (stage.id === 'info_general') {
        const payload: Record<string, any> = {};
        stage.fields.forEach(f => { payload[f.key] = formData[f.key] || null; });
        await projectsAPI.update(project.id, payload);
        onSaved({ ...project, ...payload } as any);
      } else {
        const currentStagesData = (project as any).stages_data || {};
        const updatedStagesData = { ...currentStagesData, [stage.id]: formData };
        await projectsAPI.update(project.id, { stages_data: updatedStagesData });
        onSaved({ ...project, stages_data: updatedStagesData } as any);
      }
      toast.success(`Datos de ${stage.name} guardados`);
      if (activeStageIdx < allStages.length - 1) {
        setActiveStageIdx(activeStageIdx + 1);
      } else {
        setMode('overview');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleStartEditing = (idx: number) => {
    setActiveStageIdx(idx);
    setMode('editing');
  };

  const handleStartGuided = () => {
    setActiveStageIdx(getRecommendedStage());
    setMode('editing');
  };

  if (!isOpen) return null;

  // Inject highlight animation keyframes (uses CSS custom properties set on the element)
  const highlightStyle = highlightField ? (
    <style>{`
      @keyframes fieldHighlightPulse {
        0%, 100% {
          box-shadow: 0 0 0 2px var(--hl-color), 0 0 12px var(--hl-glow);
          background-color: var(--hl-bg-soft);
        }
        50% {
          box-shadow: 0 0 0 3px var(--hl-color), 0 0 30px var(--hl-glow);
          background-color: var(--hl-bg-strong);
        }
      }
    `}</style>
  ) : null;

  const stageColors: Record<string, string> = {
    info_general: config.primary,
    pre_proyecto: config.primary,
    proyecto: '#8b5cf6',
    construccion: config.warning,
    entrega: config.success,
    completado: config.success,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
      {highlightStyle}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div
        className="relative w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        style={{ backgroundColor: 'var(--color-card)', height: 'min(90vh, 780px)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3 flex-shrink-0" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${config.primary}, ${config.primaryHover})` }}
            >
              <ChartBarIcon className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>
                {mode === 'overview' ? 'Estado del Proyecto' : `Completar: ${allStages[activeStageIdx]?.name}`}
              </h1>
              <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                {project.name} · {PROJECT_STATUS.find(s => s.value === project.status)?.label}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {mode === 'editing' && (
              <button
                type="button"
                onClick={() => setMode('overview')}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
                style={{ backgroundColor: 'var(--color-background)', color: 'var(--color-text-secondary)', border: '1px solid var(--color-border)' }}
              >
                Ver resumen
              </button>
            )}
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:opacity-70 transition-opacity">
              <XMarkIcon className="h-5 w-5" style={{ color: 'var(--color-text-secondary)' }} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div ref={contentRef} className="flex-1 min-h-0 overflow-y-auto">
          {mode === 'overview' ? (
            <OverviewMode
              stages={allStages}
              stagesData={allStagesData}
              project={project}
              config={config}
              stageColors={stageColors}
              onEditStage={handleStartEditing}
              onStartGuided={handleStartGuided}
            />
          ) : (
            <EditMode
              stage={allStages[activeStageIdx]}
              stageIdx={activeStageIdx}
              totalStages={allStages.length}
              formData={formData}
              project={project}
              config={config}
              stageColor={stageColors[allStages[activeStageIdx]?.id] || config.primary}
              highlightField={highlightField}
              highlightRing={highlightRing}
              onFieldChange={handleFieldChange}
              onSave={handleSave}
              saving={saving}
              onPrev={() => setActiveStageIdx(Math.max(0, activeStageIdx - 1))}
              onNext={() => setActiveStageIdx(Math.min(allStages.length - 1, activeStageIdx + 1))}
              onBack={() => setMode('overview')}
            />
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Overview Mode ──────────────────────────────────────────────────────────

function OverviewMode({ stages, stagesData, project, config, stageColors, onEditStage, onStartGuided }: {
  stages: StageDef[];
  stagesData: Record<string, Record<string, any>>;
  project: Project;
  config: any;
  stageColors: Record<string, string>;
  onEditStage: (idx: number) => void;
  onStartGuided: () => void;
}) {
  // Calculate overall completion
  const totalFields = stages.reduce((sum, s) => sum + s.fields.length, 0);
  const totalFilled = stages.reduce((sum, s) => {
    const data = stagesData[s.id] || {};
    return sum + s.fields.filter(f => data[f.key]).length;
  }, 0);
  const overallPct = totalFields > 0 ? Math.round((totalFilled / totalFields) * 100) : 0;

  // Count important missing fields
  const totalMissing = stages.reduce((sum, s) => {
    const data = stagesData[s.id] || {};
    return sum + s.fields.filter(f => f.important && !data[f.key]).length;
  }, 0);

  return (
    <div className="p-6 space-y-6">
      {/* Overall progress card */}
      <div
        className="rounded-xl p-5 flex items-center justify-between"
        style={{
          background: `linear-gradient(135deg, ${config.primary}12, ${config.primary}06)`,
          border: `1px solid ${config.primary}25`,
        }}
      >
        <div className="flex items-center gap-4">
          {/* Circular progress */}
          <div className="relative w-16 h-16">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="28" fill="none" stroke="var(--color-border)" strokeWidth="4" />
              <circle
                cx="32" cy="32" r="28" fill="none"
                stroke={config.primary}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${overallPct * 1.76} 176`}
                className="transition-all duration-700"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold" style={{ color: 'var(--color-text)' }}>
              {overallPct}%
            </span>
          </div>
          <div>
            <h3 className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>Completitud del Proyecto</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
              {totalFilled} de {totalFields} campos completados
              {totalMissing > 0 && (
                <span style={{ color: config.warning }}> · {totalMissing} importante{totalMissing > 1 ? 's' : ''} faltante{totalMissing > 1 ? 's' : ''}</span>
              )}
            </p>
          </div>
        </div>
        {totalMissing > 0 && (
          <button
            type="button"
            onClick={onStartGuided}
            className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-95"
            style={{
              background: `linear-gradient(135deg, ${config.primary}, ${config.primaryHover})`,
              color: config.primaryForeground,
              boxShadow: `0 4px 16px ${config.primary}40`,
            }}
          >
            <PencilIcon className="h-4 w-4" /> Completar lo que falta
          </button>
        )}
      </div>

      {/* AI Assistant */}
      {(() => {
        const aiMsgs = getOverviewAIMessages(project, stages, stagesData);
        const iconMap: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = { tip: SparklesIcon, warning: ExclamationTriangleIcon, info: InformationCircleIcon };
        return (
          <div
            className="rounded-xl p-4 flex items-start gap-3"
            style={{ backgroundColor: `${config.primary}08`, border: `1px solid ${config.primary}20` }}
          >
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${config.primary}, #3b82f6)` }}
            >
              <CpuChipIcon className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>Asistente</span>
              <div className="space-y-1.5 mt-1.5">
                {aiMsgs.map((msg, i) => {
                  const MsgIcon = iconMap[msg.type];
                  return (
                  <p key={i} className="text-xs leading-relaxed flex items-start gap-1" style={{ color: 'var(--color-text-secondary)' }}>
                    {MsgIcon && <MsgIcon className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />} {msg.text}
                  </p>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Stages list */}
      <div className="space-y-3">
        {stages.map((stage, idx) => {
          const data = stagesData[stage.id] || {};
          const { filled, total, pct } = getStageCompletion(stage, data);
          const color = stageColors[stage.id] || config.primary;
          const missingImportant = stage.fields.filter(f => f.important && !data[f.key]);
          const isComplete = filled === total;

          return (
            <div
              key={stage.id}
              className="rounded-xl overflow-hidden transition-all duration-200 hover:shadow-md"
              style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)' }}
            >
              {/* Stage header */}
              <div className="flex items-center gap-4 p-4">
                {/* Icon */}
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{
                    backgroundColor: isComplete ? `${config.success}20` : `${color}15`,
                    border: `1.5px solid ${isComplete ? `${config.success}40` : `${color}30`}`,
                  }}
                >
                  {isComplete ? <CheckCircleIcon className="h-5 w-5" style={{ color: config.success }} /> : <stage.icon className="h-5 w-5" style={{ color }} />}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{stage.name}</span>
                    {isComplete && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium" style={{ backgroundColor: `${config.success}20`, color: config.success }}>
                        Completo
                      </span>
                    )}
                    {!isComplete && missingImportant.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium" style={{ backgroundColor: `${config.warning}20`, color: config.warning }}>
                        {missingImportant.length} pendiente{missingImportant.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>{stage.desc}</p>

                  {/* Mini progress bar */}
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex-1 h-1.5 rounded-full" style={{ backgroundColor: 'var(--color-border)' }}>
                      <div
                        className="h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, backgroundColor: isComplete ? config.success : color }}
                      />
                    </div>
                    <span className="text-[10px] font-medium flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }}>
                      {filled}/{total}
                    </span>
                  </div>

                  {/* Summary of filled fields */}
                  {filled > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {stage.fields.filter(f => data[f.key]).slice(0, 4).map(f => (
                        <span
                          key={f.key}
                          className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px]"
                          style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}
                        >
                          {f.label}: <span className="font-medium ml-1" style={{ color: 'var(--color-text)' }}>{String(data[f.key]).slice(0, 20)}</span>
                        </span>
                      ))}
                      {filled > 4 && (
                        <span className="text-[10px] px-1" style={{ color: 'var(--color-text-secondary)' }}>+{filled - 4} más</span>
                      )}
                    </div>
                  )}
                </div>

                {/* Edit button */}
                <button
                  type="button"
                  onClick={() => onEditStage(idx)}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-all duration-200 active:scale-95 flex-shrink-0"
                  style={{
                    backgroundColor: isComplete ? 'var(--color-card)' : `${color}15`,
                    border: `1px solid ${isComplete ? 'var(--color-border)' : `${color}30`}`,
                    color: isComplete ? 'var(--color-text-secondary)' : color,
                  }}
                >
                  <PencilIcon className="h-3.5 w-3.5" />
                  {isComplete ? 'Editar' : 'Completar'}
                </button>
              </div>

              {/* Missing important fields warning */}
              {missingImportant.length > 0 && (
                <div
                  className="px-4 py-2 flex items-start gap-2 text-xs"
                  style={{ backgroundColor: `${config.warning}08`, borderTop: `1px solid ${config.warning}15` }}
                >
                  <ExclamationTriangleIcon className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" style={{ color: config.warning }} />
                  <span style={{ color: config.warning }}>
                    Falta: {missingImportant.map(f => f.label).join(', ')}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Edit Mode ──────────────────────────────────────────────────────────────

function EditMode({ stage, stageIdx, totalStages, formData, project, config, stageColor, highlightField, highlightRing, onFieldChange, onSave, saving, onPrev, onNext, onBack }: {
  stage: StageDef;
  stageIdx: number;
  totalStages: number;
  formData: Record<string, any>;
  project: Project;
  config: any;
  stageColor: string;
  highlightField: string | null;
  highlightRing: string | null;
  onFieldChange: (key: string, value: string) => void;
  onSave: () => void;
  saving: boolean;
  onPrev: () => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const aiMessages = getStageAIMessages(stage, formData, project);
  const [visibleMsgs, setVisibleMsgs] = useState<number[]>([]);

  useEffect(() => {
    setVisibleMsgs([]);
    aiMessages.forEach((_, i) => {
      setTimeout(() => setVisibleMsgs(prev => [...prev, i]), 300 + i * 350);
    });
  }, [stageIdx, JSON.stringify(Object.keys(formData).filter(k => formData[k]))]);

  const { filled, total, pct } = getStageCompletion(stage, formData);

  const iconMap2: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = { tip: SparklesIcon, warning: ExclamationTriangleIcon, info: InformationCircleIcon };
  const colorMap: Record<string, string> = {
    tip: config.success,
    warning: config.warning,
    info: '#8b5cf6',
  };

  return (
    <div className="flex h-full">
      {/* Main form area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Stage step dots */}
        <div className="flex items-center justify-center gap-2 py-3 flex-shrink-0" style={{ borderBottom: '1px solid var(--color-border)' }}>
          {Array.from({ length: totalStages }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => i < stageIdx ? onPrev() : i > stageIdx ? onNext() : undefined}
              className="h-2 rounded-full transition-all duration-300"
              style={{
                width: i === stageIdx ? 24 : 8,
                backgroundColor: i === stageIdx ? stageColor : i < stageIdx ? config.success : 'var(--color-border)',
              }}
            />
          ))}
        </div>

        {/* Form content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6">
          {/* Stage header */}
          <div className="mb-5">
            <div className="flex items-center gap-3 mb-1">
              <stage.icon className="h-7 w-7" style={{ color: stageColor }} />
              <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>{stage.name}</h2>
            </div>
            <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{stage.desc}</p>

            {/* Completion bar */}
            <div className="flex items-center gap-3 mt-3">
              <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: 'var(--color-border)' }}>
                <div
                  className="h-2 rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: pct === 100 ? config.success : stageColor }}
                />
              </div>
              <span className="text-xs font-medium flex-shrink-0" style={{ color: pct === 100 ? config.success : 'var(--color-text-secondary)' }}>
                {filled}/{total} {pct === 100 && <CheckIcon className="h-3.5 w-3.5 inline ml-0.5" />}
              </span>
            </div>
          </div>

          {/* Form fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {stage.fields.map(field => {
              const isFilled = !!formData[field.key];
              const isImportant = field.important && !isFilled;
              const hasRing = highlightRing === field.key;
              const hasTip = highlightField === field.key;

              return (
                <div
                  key={field.key}
                  id={`wf-${field.key}`}
                  className={`${field.type === 'textarea' ? 'sm:col-span-2' : ''} rounded-lg transition-all duration-500 ${hasRing ? 'p-3 -m-3' : ''}`}
                  style={hasRing ? {
                    '--hl-color': stageColor,
                    '--hl-glow': `${stageColor}40`,
                    '--hl-bg-soft': `${stageColor}10`,
                    '--hl-bg-strong': `${stageColor}20`,
                    animation: 'fieldHighlightPulse 1.2s ease-in-out 3',
                  } as any : undefined}
                >
                  <label className="flex items-center gap-1 text-xs font-medium mb-1.5" style={{ color: hasTip ? stageColor : 'var(--color-text-secondary)' }}>
                    {field.label}
                    {field.important && <span style={{ color: config.danger }}>*</span>}
                    {isFilled && <CheckIcon className="h-3 w-3 ml-auto" style={{ color: config.success }} />}
                  </label>

                  {field.type === 'select' ? (
                    <select
                      value={formData[field.key] || ''}
                      onChange={e => onFieldChange(field.key, e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg text-sm outline-none transition-all duration-200 cursor-pointer focus:ring-2"
                      style={{
                        backgroundColor: 'var(--color-card)',
                        border: `1px solid ${isImportant ? `${config.warning}60` : 'var(--color-border)'}`,
                        color: formData[field.key] ? 'var(--color-text)' : 'var(--color-text-secondary)',
                      }}
                    >
                      <option value="">Seleccionar...</option>
                      {field.options?.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      value={formData[field.key] || ''}
                      onChange={e => onFieldChange(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      rows={2}
                      className="w-full px-3.5 py-2.5 rounded-lg text-sm outline-none resize-y transition-all duration-200 font-[inherit] focus:ring-2"
                      style={{
                        backgroundColor: 'var(--color-card)',
                        border: '1px solid var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    />
                  ) : field.type === 'provider' ? (
                    <Autocomplete
                      value={formData[field.key] || ''}
                      onChange={value => onFieldChange(field.key, value)}
                      fetchOptions={async (query) => {
                        if (query.length < 2) return [];
                        try {
                          const params: any = { search: query };
                          if (field.providerType) params.provider_type = field.providerType;
                          const response = await providersAPI.list(params);
                          return response.data.map((p: any) => p.company_name ? `${p.name} - ${p.company_name}` : p.name);
                        } catch { return []; }
                      }}
                      placeholder={field.placeholder}
                      debounceMs={300}
                    />
                  ) : (
                    <input
                      type={field.type}
                      value={formData[field.key] || ''}
                      onChange={e => onFieldChange(field.key, e.target.value)}
                      placeholder={field.placeholder}
                      className="w-full px-3.5 py-2.5 rounded-lg text-sm outline-none transition-all duration-200 focus:ring-2"
                      style={{
                        backgroundColor: 'var(--color-card)',
                        border: `1px solid ${isImportant ? `${config.warning}60` : 'var(--color-border)'}`,
                        color: 'var(--color-text)',
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer navigation */}
        <div
          className="flex items-center justify-between px-6 py-3 flex-shrink-0"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          <button
            type="button"
            onClick={stageIdx > 0 ? onPrev : onBack}
            className="flex items-center gap-1.5 text-sm font-medium transition-all duration-200"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <ArrowLeftIcon className="h-4 w-4" /> {stageIdx > 0 ? 'Anterior' : 'Resumen'}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-95 disabled:opacity-60"
              style={{
                background: `linear-gradient(135deg, ${config.success}, ${config.success}dd)`,
                color: '#fff',
                boxShadow: `0 4px 16px ${config.success}40`,
              }}
            >
              {saving ? 'Guardando...' : <><CheckIcon className="h-4 w-4" /> Guardar</>}
            </button>
            {stageIdx < totalStages - 1 && (
              <button
                type="button"
                onClick={() => { onSave(); }}
                disabled={saving}
                className="flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200 active:scale-95 disabled:opacity-60"
                style={{
                  backgroundColor: `${stageColor}15`,
                  border: `1px solid ${stageColor}30`,
                  color: stageColor,
                }}
              >
                Guardar y siguiente <ArrowRightIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* AI Assistant sidebar */}
      <div
        className="w-56 flex-shrink-0 p-4 flex flex-col gap-2 overflow-y-auto hidden lg:flex"
        style={{ borderLeft: '1px solid var(--color-border)', backgroundColor: 'var(--color-background)' }}
      >
        <div className="flex items-center gap-2 mb-2">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center"
            style={{ background: `linear-gradient(135deg, ${config.primary}, #3b82f6)` }}
          >
            <CpuChipIcon className="h-4 w-4 text-white" />
          </div>
          <span className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>Asistente</span>
        </div>

        {/* Field-specific tip (when navigated to a specific field) */}
        {highlightField && FIELD_TIPS[highlightField] && (
          <div
            className="rounded-lg px-3 py-2.5 text-[11px] leading-relaxed"
            style={{
              backgroundColor: `${stageColor}15`,
              border: `1.5px solid ${stageColor}40`,
              color: 'var(--color-text)',
            }}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <span>🎯</span>
              <span className="font-semibold text-[10px]" style={{ color: stageColor }}>
                {stage.fields.find(f => f.key === highlightField)?.label || highlightField}
              </span>
            </div>
            {FIELD_TIPS[highlightField]}
          </div>
        )}

        {aiMessages.map((msg, i) => (
          <div
            key={`${stageIdx}-${i}`}
            className="rounded-lg px-3 py-2.5 text-[11px] leading-relaxed transition-all duration-400"
            style={{
              backgroundColor: `${colorMap[msg.type]}12`,
              border: `1px solid ${colorMap[msg.type]}25`,
              color: 'var(--color-text-secondary)',
              opacity: visibleMsgs.includes(i) ? 1 : 0,
              transform: visibleMsgs.includes(i) ? 'translateY(0)' : 'translateY(8px)',
            }}
          >
            {(() => { const I = iconMap2[msg.type]; return I ? <I className="h-3.5 w-3.5 inline mr-1" /> : null; })()}
            {msg.text}
          </div>
        ))}

        {/* Quick summary of other stages */}
        <div className="mt-auto pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
          <span className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
            Otras etapas
          </span>
          <div className="flex flex-col gap-1 mt-2">
            {STAGE_DEFS.filter(s => isStageRelevant(s.id, project.status) && s.id !== stage.id).map(s => {
              const sData = ((project as any).stages_data || {})[s.id] || {};
              const { pct: sPct } = getStageCompletion(s, sData);
              return (
                <div key={s.id} className="flex items-center gap-2">
                  <s.icon className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }} />
                  <div className="flex-1 h-1 rounded-full" style={{ backgroundColor: 'var(--color-border)' }}>
                    <div className="h-1 rounded-full" style={{ width: `${sPct}%`, backgroundColor: sPct === 100 ? config.success : 'var(--color-text-secondary)' }} />
                  </div>
                  <span className="text-[9px]" style={{ color: 'var(--color-text-secondary)' }}>{sPct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
