import { useState, useEffect, useCallback } from 'react';
import {
  XMarkIcon,
  CheckIcon,
  BuildingOffice2Icon,
  MapPinIcon,
  CubeIcon,
  DocumentTextIcon,
  SparklesIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline';
import { zonificacionAPI, aiAPI, providersAPI } from '../services/api';
import { georefAPI, GeoRefProvincia, GeoRefDepartamento, GeoRefLocalidad } from '../services/georef';
import { PROJECT_STATUS } from '../types';
import { toast } from 'sonner';
import Autocomplete from './Autocomplete';

interface Municipio {
  id: number;
  nombre: string;
  provincia: string;
}

interface Zonificacion {
  id: number;
  codigo: string;
  nombre: string;
  fot?: string;
  fos?: string;
  altura_maxima?: string;
  municipio_id: number;
}

// Stage-specific data - dynamic fields per stage
interface StageFormData {
  [key: string]: string | File[];
}

// File attachment for stages
interface StageFile {
  name: string;
  size: number;
  type: string;
}

interface ProjectFormData {
  code: string;
  name: string;
  description: string;
  provincia: string;
  city: string;
  barrio: string;
  address: string;
  land_location: string;
  total_units: number;
  status: string;
  municipio_id?: number;
  zonificacion_id?: number;
  // Stage configurations
  stages: Record<string, StageFormData>;
}

interface ProjectWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: ProjectFormData) => Promise<void>;
}

const STEPS = [
  { id: 1, name: 'Información Básica', icon: DocumentTextIcon, description: 'Nombre y código del proyecto' },
  { id: 2, name: 'Ubicación', icon: MapPinIcon, description: 'Dirección y zonificación' },
  { id: 3, name: 'Detalles', icon: CubeIcon, description: 'Unidades y estado' },
  { id: 4, name: 'Resumen', icon: BuildingOffice2Icon, description: 'Confirmar datos' },
];

// Default empty stage data
const createEmptyStage = (): StageFormData => ({
  files: [],
});

// Stage definitions with specific fields per stage
const STAGE_DEFINITIONS: Record<string, {
  name: string;
  description: string;
  icon: string;
  fields: { key: string; label: string; type: 'text' | 'date' | 'number' | 'select' | 'textarea' | 'provider'; placeholder?: string; options?: string[]; colSpan?: number; providerType?: string }[];
}> = {
  'pre_proyecto': {
    name: 'Pre-Proyecto',
    description: 'Evaluación inicial, análisis de mercado y factibilidad del proyecto.',
    icon: '📋',
    fields: [
      { key: 'estudio_mercado', label: 'Estudio de Mercado', type: 'select', options: ['Pendiente', 'En curso', 'Completado'], colSpan: 1 },
      { key: 'factibilidad', label: 'Factibilidad Económica', type: 'select', options: ['Pendiente', 'Aprobada', 'Rechazada'], colSpan: 1 },
      { key: 'valor_terreno', label: 'Valor del Terreno (USD)', type: 'number', placeholder: '150000', colSpan: 1 },
      { key: 'superficie_terreno', label: 'Superficie (m²)', type: 'number', placeholder: '500', colSpan: 1 },
      { key: 'consultor', label: 'Consultor / Desarrollador', type: 'provider', placeholder: 'Buscar consultor...', colSpan: 2, providerType: 'consultor' },
      { key: 'notas', label: 'Observaciones', type: 'textarea', placeholder: 'Notas sobre la evaluación inicial...', colSpan: 2 },
    ]
  },
  'proyecto': {
    name: 'Proyecto',
    description: 'Diseño arquitectónico, planos y trámites de permisos.',
    icon: '📐',
    fields: [
      { key: 'arquitecto', label: 'Arquitecto', type: 'provider', placeholder: 'Buscar arquitecto...', colSpan: 1, providerType: 'arquitecto' },
      { key: 'estudio', label: 'Estudio de Arquitectura', type: 'provider', placeholder: 'Buscar estudio...', colSpan: 1, providerType: 'estudio_arquitectura' },
      { key: 'fecha_planos', label: 'Fecha Entrega Planos', type: 'date', colSpan: 1 },
      { key: 'estado_planos', label: 'Estado Planos', type: 'select', options: ['Pendiente', 'En diseño', 'En revisión', 'Aprobados'], colSpan: 1 },
      { key: 'permiso_municipal', label: 'Permiso Municipal', type: 'select', options: ['No iniciado', 'En trámite', 'Observado', 'Aprobado'], colSpan: 1 },
      { key: 'expediente', label: 'Nº Expediente', type: 'text', placeholder: 'EXP-2024-XXXX', colSpan: 1 },
      { key: 'costo_proyecto', label: 'Costo Proyecto (USD)', type: 'number', placeholder: '25000', colSpan: 1 },
      { key: 'fecha_aprobacion', label: 'Fecha Aprobación Est.', type: 'date', colSpan: 1 },
      { key: 'notas', label: 'Observaciones', type: 'textarea', placeholder: 'Detalles del proyecto...', colSpan: 2 },
    ]
  },
  'construccion': {
    name: 'Construcción',
    description: 'Ejecución de obra, control de avance y gestión de contratistas.',
    icon: '🏗️',
    fields: [
      { key: 'contratista', label: 'Contratista Principal', type: 'provider', placeholder: 'Buscar contratista...', colSpan: 1, providerType: 'contratista' },
      { key: 'director_obra', label: 'Director de Obra', type: 'provider', placeholder: 'Buscar director...', colSpan: 1, providerType: 'director_obra' },
      { key: 'fecha_inicio', label: 'Inicio de Obra', type: 'date', colSpan: 1 },
      { key: 'fecha_fin_est', label: 'Fin Estimado', type: 'date', colSpan: 1 },
      { key: 'presupuesto_obra', label: 'Presupuesto (USD)', type: 'number', placeholder: '500000', colSpan: 1 },
      { key: 'avance_actual', label: 'Avance Actual (%)', type: 'number', placeholder: '0', colSpan: 1 },
      { key: 'etapa_actual', label: 'Etapa Actual', type: 'select', options: ['Excavación', 'Fundaciones', 'Estructura', 'Mampostería', 'Instalaciones', 'Terminaciones', 'Detalles finales'], colSpan: 2 },
      { key: 'notas', label: 'Notas de Obra', type: 'textarea', placeholder: 'Observaciones de avance...', colSpan: 2 },
    ]
  },
  'entrega': {
    name: 'Entrega',
    description: 'Habilitación, escrituración y entrega de unidades.',
    icon: '🔑',
    fields: [
      { key: 'fecha_habilitacion', label: 'Fecha Habilitación', type: 'date', colSpan: 1 },
      { key: 'estado_habilitacion', label: 'Estado Habilitación', type: 'select', options: ['Pendiente', 'En trámite', 'Aprobada'], colSpan: 1 },
      { key: 'escribano', label: 'Escribano', type: 'provider', placeholder: 'Buscar escribano...', colSpan: 1, providerType: 'escribano' },
      { key: 'registro', label: 'Nº Registro', type: 'text', placeholder: 'Registro notarial', colSpan: 1 },
      { key: 'fecha_inicio_entregas', label: 'Inicio Entregas', type: 'date', colSpan: 1 },
      { key: 'fecha_fin_entregas', label: 'Fin Entregas Est.', type: 'date', colSpan: 1 },
      { key: 'unidades_entregadas', label: 'Unidades Entregadas', type: 'number', placeholder: '0', colSpan: 1 },
      { key: 'unidades_pendientes', label: 'Unidades Pendientes', type: 'number', placeholder: '0', colSpan: 1 },
      { key: 'notas', label: 'Observaciones', type: 'textarea', placeholder: 'Detalles de entregas...', colSpan: 2 },
    ]
  },
  'completado': {
    name: 'Completado',
    description: 'Proyecto finalizado, garantías y cierre administrativo.',
    icon: '✅',
    fields: [
      { key: 'fecha_cierre', label: 'Fecha de Cierre', type: 'date', colSpan: 1 },
      { key: 'garantia_hasta', label: 'Garantía Hasta', type: 'date', colSpan: 1 },
      { key: 'total_vendido', label: 'Total Vendido (USD)', type: 'number', placeholder: '0', colSpan: 1 },
      { key: 'rentabilidad', label: 'Rentabilidad (%)', type: 'number', placeholder: '0', colSpan: 1 },
      { key: 'documentacion', label: 'Documentación', type: 'select', options: ['Incompleta', 'En proceso', 'Completa'], colSpan: 2 },
      { key: 'notas', label: 'Notas Finales', type: 'textarea', placeholder: 'Resumen del proyecto...', colSpan: 2 },
    ]
  }
};

const initialFormData: ProjectFormData = {
  code: '',
  name: '',
  description: '',
  provincia: '',
  city: '',
  barrio: '',
  address: '',
  land_location: '',
  total_units: 1,
  status: 'pre_proyecto',
  municipio_id: undefined,
  zonificacion_id: undefined,
  stages: {
    'pre_proyecto': createEmptyStage(),
    'proyecto': createEmptyStage(),
    'construccion': createEmptyStage(),
    'entrega': createEmptyStage(),
    'completado': createEmptyStage(),
  },
};

export default function ProjectWizard({ isOpen, onClose, onSubmit }: ProjectWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<ProjectFormData>(initialFormData);
  const [saving, setSaving] = useState(false);
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [zonificaciones, setZonificaciones] = useState<Zonificacion[]>([]);
  const [selectedZonificacion, setSelectedZonificacion] = useState<Zonificacion | null>(null);

  // GeoRef API state
  const [provincias, setProvincias] = useState<GeoRefProvincia[]>([]);
  const [departamentos, setDepartamentos] = useState<GeoRefDepartamento[]>([]);
  const [localidades, setLocalidades] = useState<GeoRefLocalidad[]>([]);
  const [geoLoading, setGeoLoading] = useState({ provincias: false, departamentos: false, localidades: false });

  // AI Assistant state
  const [aiSuggestion, setAiSuggestion] = useState<string>('');
  const [aiLoading, setAiLoading] = useState(false);
  const [lastAiContext, setLastAiContext] = useState('');

  // Stage tab state
  const [activeStageTab, setActiveStageTab] = useState<string>('pre_proyecto');

  // Reset form when wizard opens
  useEffect(() => {
    if (isOpen) {
      setFormData(initialFormData);
      setCurrentStep(1);
      setAiSuggestion('');
      fetchMunicipios();
      fetchProvincias();
    }
  }, [isOpen]);

  // Fetch provincias from GeoRef API
  const fetchProvincias = async () => {
    setGeoLoading(prev => ({ ...prev, provincias: true }));
    try {
      const data = await georefAPI.getProvincias();
      setProvincias(data);
    } catch (error) {
      console.error('Error fetching provincias:', error);
    } finally {
      setGeoLoading(prev => ({ ...prev, provincias: false }));
    }
  };

  // Check if selected province is CABA
  const isCABA = formData.provincia?.toLowerCase().includes('ciudad') ||
                 formData.provincia?.toLowerCase().includes('buenos aires') &&
                 formData.provincia?.toLowerCase().includes('autónoma');

  // Fetch departamentos/barrios when provincia changes
  useEffect(() => {
    if (formData.provincia) {
      const fetchData = async () => {
        setGeoLoading(prev => ({ ...prev, departamentos: true }));
        try {
          // For CABA, fetch localidades (barrios) directly instead of departamentos
          if (formData.provincia.toLowerCase().includes('ciudad autónoma')) {
            const data = await georefAPI.getLocalidades({ provinciaId: formData.provincia, max: 50 });
            // Convert localidades to departamentos format for consistent display
            setDepartamentos(data.map(l => ({ id: l.id, nombre: l.nombre, provincia: { id: '', nombre: formData.provincia } })));
          } else {
            const data = await georefAPI.getDepartamentos(formData.provincia);
            setDepartamentos(data);
          }
        } catch (error) {
          console.error('Error fetching departamentos:', error);
          setDepartamentos([]);
        } finally {
          setGeoLoading(prev => ({ ...prev, departamentos: false }));
        }
      };
      fetchData();
    } else {
      setDepartamentos([]);
      setLocalidades([]);
    }
  }, [formData.provincia]);

  // Fetch localidades when city (departamento) changes - skip for CABA since barrios are already in departamentos
  useEffect(() => {
    // Skip for CABA - barrios are already loaded in departamentos field
    if (formData.provincia?.toLowerCase().includes('ciudad autónoma')) {
      setLocalidades([]);
      return;
    }

    if (formData.city && formData.provincia) {
      const fetchLocalidadesData = async () => {
        setGeoLoading(prev => ({ ...prev, localidades: true }));
        try {
          // Find the departamento ID from the selected city name
          const depto = departamentos.find(d => d.nombre === formData.city);
          if (depto) {
            const data = await georefAPI.getLocalidades({
              provinciaId: formData.provincia,
              departamentoId: depto.id
            });
            setLocalidades(data);
          }
        } catch (error) {
          console.error('Error fetching localidades:', error);
          setLocalidades([]);
        } finally {
          setGeoLoading(prev => ({ ...prev, localidades: false }));
        }
      };
      fetchLocalidadesData();
    } else {
      setLocalidades([]);
    }
  }, [formData.city, formData.provincia, departamentos]);

  // Fetch zonificaciones when municipio changes
  useEffect(() => {
    if (formData.municipio_id) {
      fetchZonificaciones(formData.municipio_id);
    } else {
      setZonificaciones([]);
      setSelectedZonificacion(null);
    }
  }, [formData.municipio_id]);

  // Update selected zonificacion details
  useEffect(() => {
    if (formData.zonificacion_id) {
      const zon = zonificaciones.find(z => z.id === formData.zonificacion_id);
      setSelectedZonificacion(zon || null);
    } else {
      setSelectedZonificacion(null);
    }
  }, [formData.zonificacion_id, zonificaciones]);

  // AI suggestion based on current step and data
  const generateAiSuggestion = useCallback(async () => {
    const contextKey = `${currentStep}-${formData.name}-${formData.city}-${formData.total_units}-${formData.description}`;
    if (contextKey === lastAiContext) return;
    if (!formData.name || formData.name.length < 3) {
      setAiSuggestion('');
      return;
    }

    setAiLoading(true);
    setLastAiContext(contextKey);

    try {
      let context = '';
      let question = '';

      switch (currentStep) {
        case 1:
          context = `Proyecto inmobiliario llamado "${formData.name}"${formData.description ? `. Descripción actual: ${formData.description}` : ' sin descripción aún'}`;
          question = 'En máximo 2 oraciones, sugiere cómo mejorar o completar la descripción de este proyecto para hacerlo atractivo.';
          break;
        case 2:
          context = `Proyecto "${formData.name}" ubicado en ${formData.city || 'ciudad no definida'}${formData.address ? `, dirección: ${formData.address}` : ''}`;
          question = 'En máximo 2 oraciones, menciona qué aspectos de esta ubicación podrían ser atractivos para compradores.';
          break;
        case 3:
          context = `Proyecto "${formData.name}" con ${formData.total_units} unidades planificadas`;
          question = 'En máximo 2 oraciones, sugiere amenities o características ideales para un proyecto de este tamaño.';
          break;
        case 4:
          context = `Proyecto "${formData.name}" en ${formData.city || 'ubicación pendiente'} con ${formData.total_units} unidades`;
          question = 'En máximo 2 oraciones, indica los próximos pasos recomendados después de crear este proyecto.';
          break;
      }

      if (context && question) {
        const response = await aiAPI.chat(question, context);
        console.log('AI Response:', response.data); // Debug
        // API returns { success: true, data: { answer: "..." } }
        if (response.data?.success && response.data?.data?.answer) {
          setAiSuggestion(response.data.data.answer);
        } else if (response.data?.error) {
          console.error('AI Error:', response.data.error);
          setAiSuggestion('');
        } else {
          setAiSuggestion('');
        }
      }
    } catch (error) {
      console.error('Error getting AI suggestion:', error);
      setAiSuggestion('');
    } finally {
      setAiLoading(false);
    }
  }, [currentStep, formData.name, formData.city, formData.total_units, formData.description, lastAiContext]);

  // Debounced AI suggestion
  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.name) {
        generateAiSuggestion();
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [currentStep, formData.name, formData.city, formData.total_units, generateAiSuggestion]);

  const fetchMunicipios = async () => {
    try {
      let response = await zonificacionAPI.listMunicipios();
      if (response.data.length === 0) {
        await zonificacionAPI.initDefaults();
        response = await zonificacionAPI.listMunicipios();
      }
      setMunicipios(response.data);
      if (response.data.length > 0 && !formData.municipio_id) {
        setFormData(prev => ({ ...prev, municipio_id: response.data[0].id }));
      }
    } catch (error) {
      console.error('Error fetching municipios:', error);
    }
  };

  const fetchZonificaciones = async (municipioId: number) => {
    try {
      const response = await zonificacionAPI.list({ municipio_id: municipioId });
      setZonificaciones(response.data);
      if (response.data.length > 0) {
        setFormData(prev => ({ ...prev, zonificacion_id: response.data[0].id }));
      }
    } catch (error) {
      console.error('Error fetching zonificaciones:', error);
    }
  };

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await onSubmit(formData);
      toast.success('Proyecto creado exitosamente');
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al crear proyecto');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: keyof ProjectFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Handle stage-specific field changes
  const handleStageChange = (stageKey: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      stages: {
        ...prev.stages,
        [stageKey]: {
          ...prev.stages[stageKey],
          [field]: value
        }
      }
    }));
  };

  // Handle file upload for stages
  const handleStageFileAdd = (stageKey: string, files: FileList | null) => {
    if (!files) return;
    const currentFiles = (formData.stages[stageKey]?.files as File[]) || [];
    const newFiles = Array.from(files);
    setFormData(prev => ({
      ...prev,
      stages: {
        ...prev.stages,
        [stageKey]: {
          ...prev.stages[stageKey],
          files: [...currentFiles, ...newFiles]
        }
      }
    }));
  };

  // Remove file from stage
  const handleStageFileRemove = (stageKey: string, index: number) => {
    const currentFiles = (formData.stages[stageKey]?.files as File[]) || [];
    setFormData(prev => ({
      ...prev,
      stages: {
        ...prev.stages,
        [stageKey]: {
          ...prev.stages[stageKey],
          files: currentFiles.filter((_, i) => i !== index)
        }
      }
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Wizard Container - Centrado y responsivo */}
      <div
        className="relative w-full max-w-5xl h-[95vh] sm:h-[90vh] max-h-[700px] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        style={{ backgroundColor: 'var(--color-card)' }}
      >
          {/* Header - Compacto */}
          <div className="flex items-center justify-between px-4 py-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-2">
              <div
                className="p-1.5 rounded-lg"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                <BuildingOffice2Icon className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>
                  Nuevo Proyecto
                </h2>
                <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  Paso {currentStep} de {STEPS.length}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <XMarkIcon className="h-5 w-5" style={{ color: 'var(--color-text-secondary)' }} />
            </button>
          </div>

          {/* Progress Steps - Compacto */}
          <div className="px-4 py-2 border-b" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-background)' }}>
            <div className="flex items-center justify-between max-w-xl mx-auto">
              {STEPS.map((step, index) => {
                const StepIcon = step.icon;
                const isCompleted = currentStep > step.id;
                const isCurrent = currentStep === step.id;

                return (
                  <div key={step.id} className="flex items-center">
                    <button
                      onClick={() => setCurrentStep(step.id)}
                      className={`flex flex-col items-center transition-all duration-300 ${
                        isCurrent ? 'scale-105' : ''
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                          isCompleted
                            ? 'bg-green-500 text-white'
                            : isCurrent
                              ? 'ring-2 ring-opacity-30'
                              : ''
                        }`}
                        style={{
                          backgroundColor: isCompleted ? undefined : isCurrent ? 'var(--color-primary)' : 'var(--color-card)',
                          color: isCompleted || isCurrent ? 'white' : 'var(--color-text-secondary)',
                          ringColor: isCurrent ? 'var(--color-primary)' : undefined,
                          border: !isCompleted && !isCurrent ? '2px solid var(--color-border)' : undefined,
                        }}
                      >
                        {isCompleted ? (
                          <CheckIcon className="h-4 w-4" />
                        ) : (
                          <StepIcon className="h-4 w-4" />
                        )}
                      </div>
                      <span
                        className={`mt-1 text-[10px] font-medium hidden sm:block ${isCurrent ? 'font-bold' : ''}`}
                        style={{ color: isCurrent ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}
                      >
                        {step.name}
                      </span>
                    </button>
                    {index < STEPS.length - 1 && (
                      <div
                        className={`w-10 md:w-16 h-0.5 mx-1.5 rounded-full transition-all duration-300`}
                        style={{
                          backgroundColor: currentStep > step.id ? 'var(--color-primary)' : 'var(--color-border)'
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-hidden flex">
            {/* Step 3: Left Sidebar for Stage Navigation - Compacto */}
            {currentStep === 3 && (
              <div
                className="w-40 lg:w-44 flex-shrink-0 border-r overflow-y-auto"
                style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-background)' }}
              >
                <div className="p-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider mb-2 px-2" style={{ color: 'var(--color-text-secondary)' }}>
                    Etapas
                  </p>
                  <nav className="space-y-0.5">
                    {Object.entries(STAGE_DEFINITIONS).map(([key, stage]) => {
                      const isActive = activeStageTab === key;
                      const stageKeys = Object.keys(STAGE_DEFINITIONS);
                      const currentIndex = stageKeys.indexOf(formData.status);
                      const thisIndex = stageKeys.indexOf(key);
                      const isPast = thisIndex < currentIndex;
                      const isCurrent = formData.status === key;

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setActiveStageTab(key);
                            handleInputChange('status', key);
                          }}
                          className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-left transition-all duration-200 ${
                            isActive ? 'shadow-sm' : 'hover:bg-opacity-50'
                          }`}
                          style={{
                            backgroundColor: isActive ? 'var(--color-card)' : 'transparent',
                            borderLeft: isActive ? '2px solid var(--color-primary)' : '2px solid transparent',
                          }}
                        >
                          <div
                            className={`w-6 h-6 rounded flex items-center justify-center flex-shrink-0 transition-all ${
                              isPast ? 'bg-green-500' : isCurrent ? '' : ''
                            }`}
                            style={{
                              backgroundColor: isPast ? undefined : isActive ? 'var(--color-primary)' : 'var(--color-sidebar-hover)',
                            }}
                          >
                            {isPast ? (
                              <CheckIcon className="h-3 w-3 text-white" />
                            ) : (
                              <span className="text-xs">{stage.icon}</span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p
                              className={`text-xs truncate ${isActive ? 'font-semibold' : 'font-medium'}`}
                              style={{ color: isActive ? 'var(--color-primary)' : 'var(--color-text)' }}
                            >
                              {stage.name}
                            </p>
                            {isCurrent && (
                              <p className="text-[9px] text-green-500 font-medium">
                                Actual
                              </p>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </nav>
                </div>
              </div>
            )}

            {/* Form Section */}
            <div className="flex-1 overflow-y-auto p-3">
              <div className={currentStep === 3 ? 'w-full' : 'max-w-lg mx-auto'}>
                {/* Step 1: Basic Info */}
                {currentStep === 1 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div>
                      <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--color-text)' }}>
                        Información Básica
                      </h3>
                      <p className="text-sm mb-6" style={{ color: 'var(--color-text-secondary)' }}>
                        Comienza definiendo el nombre y código de tu proyecto
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
                        Código del Proyecto
                      </label>
                      <input
                        type="text"
                        value={formData.code}
                        onChange={(e) => handleInputChange('code', e.target.value)}
                        placeholder="Ej: PROJ-001"
                        className="w-full px-4 py-3 rounded-xl border-2 focus:outline-none transition-all duration-200"
                        style={{
                          backgroundColor: 'var(--color-background)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text)'
                        }}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
                        Nombre del Proyecto *
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder="Ej: Torre Mirador"
                        className="w-full px-4 py-3 rounded-xl border-2 focus:outline-none transition-all duration-200 text-lg"
                        style={{
                          backgroundColor: 'var(--color-background)',
                          borderColor: formData.name ? 'var(--color-primary)' : 'var(--color-border)',
                          color: 'var(--color-text)'
                        }}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
                        Descripción
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) => handleInputChange('description', e.target.value)}
                        placeholder="Describe tu proyecto: características, amenities, público objetivo..."
                        rows={4}
                        className="w-full px-4 py-3 rounded-xl border-2 focus:outline-none transition-all duration-200 resize-none"
                        style={{
                          backgroundColor: 'var(--color-background)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text)'
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Step 2: Location */}
                {currentStep === 2 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div>
                      <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--color-text)' }}>
                        Ubicación del Proyecto
                      </h3>
                      <p className="text-sm mb-6" style={{ color: 'var(--color-text-secondary)' }}>
                        Define la ubicación y zonificación del terreno
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <Autocomplete
                        label="Provincia"
                        value={formData.provincia}
                        onChange={(value) => {
                          handleInputChange('provincia', value);
                          // Clear city and barrio when province changes
                          if (value !== formData.provincia) {
                            handleInputChange('city', '');
                            handleInputChange('barrio', '');
                          }
                        }}
                        options={provincias.map(p => p.nombre)}
                        placeholder={geoLoading.provincias ? 'Cargando...' : 'Ej: Buenos Aires'}
                        loading={geoLoading.provincias}
                      />
                      <Autocomplete
                        label={formData.provincia?.toLowerCase().includes('ciudad autónoma') ? 'Barrio' : 'Partido / Departamento'}
                        value={formData.city}
                        onChange={(value) => {
                          handleInputChange('city', value);
                          // Clear barrio when city changes
                          if (value !== formData.city) {
                            handleInputChange('barrio', '');
                          }
                        }}
                        options={departamentos.map(d => d.nombre)}
                        placeholder={geoLoading.departamentos ? 'Cargando...' : formData.provincia ? (formData.provincia.toLowerCase().includes('ciudad autónoma') ? 'Selecciona barrio' : 'Selecciona partido') : 'Primero selecciona provincia'}
                        disabled={!formData.provincia}
                        loading={geoLoading.departamentos}
                      />
                    </div>

                    <div className={`grid gap-4 ${formData.provincia?.toLowerCase().includes('ciudad autónoma') ? 'grid-cols-1' : 'grid-cols-2'}`}>
                      {/* Hide Localidad field for CABA since barrios are already shown above */}
                      {!formData.provincia?.toLowerCase().includes('ciudad autónoma') && (
                        <Autocomplete
                          label="Localidad"
                          value={formData.barrio}
                          onChange={(value) => handleInputChange('barrio', value)}
                          options={localidades.map(l => l.nombre)}
                          placeholder={geoLoading.localidades ? 'Cargando...' : formData.city ? 'Selecciona localidad' : 'Primero selecciona partido'}
                          disabled={!formData.city}
                          loading={geoLoading.localidades}
                        />
                      )}
                      <Autocomplete
                        label="Dirección"
                        value={formData.address}
                        onChange={(value) => handleInputChange('address', value)}
                        fetchOptions={async (query) => {
                          if (query.length < 3) return [];
                          const results = await georefAPI.buscarDirecciones(
                            query,
                            formData.provincia || undefined,
                            formData.city || undefined
                          );
                          return results.map(r => r.nomenclatura);
                        }}
                        placeholder="Ej: Av. Libertador 1234"
                        debounceMs={400}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
                        Municipio
                      </label>
                      <select
                        value={formData.municipio_id || ''}
                        onChange={(e) => handleInputChange('municipio_id', e.target.value ? Number(e.target.value) : undefined)}
                        className="w-full px-4 py-3 rounded-xl border-2 focus:outline-none transition-all"
                        style={{
                          backgroundColor: 'var(--color-background)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text)'
                        }}
                      >
                        <option value="">Seleccionar municipio</option>
                        {municipios.map(m => (
                          <option key={m.id} value={m.id}>{m.nombre} - {m.provincia}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
                        Zonificación
                      </label>
                      <select
                        value={formData.zonificacion_id || ''}
                        onChange={(e) => handleInputChange('zonificacion_id', e.target.value ? Number(e.target.value) : undefined)}
                        className="w-full px-4 py-3 rounded-xl border-2 focus:outline-none transition-all"
                        style={{
                          backgroundColor: 'var(--color-background)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text)'
                        }}
                        disabled={!formData.municipio_id}
                      >
                        <option value="">Seleccionar zonificación</option>
                        {zonificaciones.map(z => (
                          <option key={z.id} value={z.id}>{z.codigo} - {z.nombre}</option>
                        ))}
                      </select>
                    </div>

                    {/* Zonificacion Details Card */}
                    {selectedZonificacion && (
                      <div
                        className="p-4 rounded-xl border-2 animate-fadeIn"
                        style={{ borderColor: 'var(--color-primary)', backgroundColor: 'var(--color-sidebar-hover)' }}
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <CubeIcon className="h-5 w-5" style={{ color: 'var(--color-primary)' }} />
                          <span className="font-medium" style={{ color: 'var(--color-text)' }}>
                            Parámetros Urbanísticos
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span style={{ color: 'var(--color-text-secondary)' }}>FOT:</span>
                            <span className="ml-2 font-semibold" style={{ color: 'var(--color-text)' }}>
                              {selectedZonificacion.fot || '-'}
                            </span>
                          </div>
                          <div>
                            <span style={{ color: 'var(--color-text-secondary)' }}>FOS:</span>
                            <span className="ml-2 font-semibold" style={{ color: 'var(--color-text)' }}>
                              {selectedZonificacion.fos || '-'}
                            </span>
                          </div>
                          <div>
                            <span style={{ color: 'var(--color-text-secondary)' }}>Altura:</span>
                            <span className="ml-2 font-semibold" style={{ color: 'var(--color-text)' }}>
                              {selectedZonificacion.altura_maxima || '-'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
                        Ubicación del Terreno (opcional)
                      </label>
                      <input
                        type="text"
                        value={formData.land_location}
                        onChange={(e) => handleInputChange('land_location', e.target.value)}
                        placeholder="Detalles adicionales de ubicación..."
                        className="w-full px-4 py-3 rounded-xl border-2 focus:outline-none transition-all"
                        style={{
                          backgroundColor: 'var(--color-background)',
                          borderColor: 'var(--color-border)',
                          color: 'var(--color-text)'
                        }}
                      />
                    </div>
                  </div>
                )}

                {/* Step 3: Details with Stage Content - Full Width - Compacto */}
                {currentStep === 3 && (
                  <div className="animate-fadeIn w-full flex flex-col h-full">
                    {/* Sticky Header - Compacto */}
                    <div
                      className="sticky top-0 z-10 pb-2 -mx-3 px-3 pt-0"
                      style={{ backgroundColor: 'var(--color-card)' }}
                    >
                      {/* Dynamic header based on active stage */}
                      <div className="flex items-center gap-2 mb-2">
                        <div
                          className="w-7 h-7 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: 'var(--color-primary)' }}
                        >
                          <span className="text-sm">{STAGE_DEFINITIONS[activeStageTab]?.icon}</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                            {STAGE_DEFINITIONS[activeStageTab]?.name}
                          </h3>
                          <p className="text-[10px]" style={{ color: 'var(--color-text-secondary)' }}>
                            {STAGE_DEFINITIONS[activeStageTab]?.description}
                          </p>
                        </div>
                      </div>

                      {/* Units - Más Compacto */}
                      <div className="flex items-center gap-2">
                        <label className="text-xs font-medium whitespace-nowrap" style={{ color: 'var(--color-text)' }}>
                          Unidades:
                        </label>
                        <input
                          type="range"
                          min="1"
                          max="200"
                          value={formData.total_units}
                          onChange={(e) => handleInputChange('total_units', Number(e.target.value))}
                          className="flex-1 h-1.5 rounded-lg appearance-none cursor-pointer"
                          style={{ accentColor: 'var(--color-primary)' }}
                        />
                        <input
                          type="number"
                          min="1"
                          value={formData.total_units}
                          onChange={(e) => handleInputChange('total_units', Math.max(1, Number(e.target.value)))}
                          className="w-14 px-1.5 py-0.5 rounded border text-center font-bold text-xs"
                          style={{
                            backgroundColor: 'var(--color-background)',
                            borderColor: 'var(--color-primary)',
                            color: 'var(--color-text)'
                          }}
                        />
                      </div>

                      {/* Bottom border */}
                      <div
                        className="absolute bottom-0 left-0 right-0 h-px"
                        style={{ backgroundColor: 'var(--color-border)' }}
                      />
                    </div>

                    {/* Stage Content */}
                    <div
                      className="rounded-lg border w-full mt-2"
                      style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-background)' }}
                    >
                      <div className="p-2 w-full">
                        {Object.entries(STAGE_DEFINITIONS).map(([key, stage]) => {
                          if (activeStageTab !== key) return null;
                          const stageData = formData.stages[key] || {};
                          const stageFiles = (stageData.files as File[]) || [];

                          return (
                            <div key={key} className="space-y-2 animate-fadeIn w-full">
                              {/* Dynamic Form Fields based on stage definition */}
                              <div className="grid grid-cols-2 gap-2 w-full">
                                {stage.fields.map((field) => {
                                  const colSpanClass = field.colSpan === 2 ? 'col-span-2' : '';
                                  const fieldValue = (stageData[field.key] as string) || '';

                                  if (field.type === 'select') {
                                    return (
                                      <div key={field.key} className={colSpanClass}>
                                        <label className="block text-xs mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                                          {field.label}
                                        </label>
                                        <select
                                          value={fieldValue}
                                          onChange={(e) => handleStageChange(key, field.key, e.target.value)}
                                          className="w-full px-2 py-1.5 rounded-lg border text-sm"
                                          style={{
                                            backgroundColor: 'var(--color-card)',
                                            borderColor: 'var(--color-border)',
                                            color: 'var(--color-text)'
                                          }}
                                        >
                                          <option value="">Seleccionar...</option>
                                          {field.options?.map(opt => (
                                            <option key={opt} value={opt}>{opt}</option>
                                          ))}
                                        </select>
                                      </div>
                                    );
                                  }

                                  if (field.type === 'textarea') {
                                    return (
                                      <div key={field.key} className={colSpanClass}>
                                        <label className="block text-xs mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                                          {field.label}
                                        </label>
                                        <textarea
                                          value={fieldValue}
                                          onChange={(e) => handleStageChange(key, field.key, e.target.value)}
                                          placeholder={field.placeholder}
                                          rows={2}
                                          className="w-full px-2 py-1.5 rounded-lg border text-sm resize-none"
                                          style={{
                                            backgroundColor: 'var(--color-card)',
                                            borderColor: 'var(--color-border)',
                                            color: 'var(--color-text)'
                                          }}
                                        />
                                      </div>
                                    );
                                  }

                                  // Provider autocomplete
                                  if (field.type === 'provider') {
                                    return (
                                      <div key={field.key} className={colSpanClass}>
                                        <Autocomplete
                                          label={field.label}
                                          value={fieldValue}
                                          onChange={(value) => handleStageChange(key, field.key, value)}
                                          fetchOptions={async (query) => {
                                            if (query.length < 2) return [];
                                            try {
                                              const params: any = { search: query };
                                              if (field.providerType) {
                                                params.provider_type = field.providerType;
                                              }
                                              const response = await providersAPI.list(params);
                                              return response.data.map((p: any) =>
                                                p.company_name ? `${p.name} - ${p.company_name}` : p.name
                                              );
                                            } catch (error) {
                                              return [];
                                            }
                                          }}
                                          placeholder={field.placeholder}
                                          debounceMs={300}
                                        />
                                      </div>
                                    );
                                  }

                                  // text, date, number inputs
                                  return (
                                    <div key={field.key} className={colSpanClass}>
                                      <label className="block text-xs mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                                        {field.label}
                                      </label>
                                      <input
                                        type={field.type}
                                        value={fieldValue}
                                        onChange={(e) => handleStageChange(key, field.key, e.target.value)}
                                        placeholder={field.placeholder}
                                        className="w-full px-2 py-1.5 rounded-lg border text-sm"
                                        style={{
                                          backgroundColor: 'var(--color-card)',
                                          borderColor: 'var(--color-border)',
                                          color: 'var(--color-text)'
                                        }}
                                      />
                                    </div>
                                  );
                                })}
                              </div>

                              {/* File Upload Section - Compacto */}
                              <div className="pt-2 mt-2" style={{ borderTop: '1px solid var(--color-border)' }}>
                                <div className="flex items-center gap-2">
                                  <label className="text-[10px] font-medium" style={{ color: 'var(--color-text)' }}>
                                    Archivos:
                                  </label>
                                  <div
                                    className="flex-1 border border-dashed rounded px-2 py-1 text-center cursor-pointer hover:border-opacity-70 transition-all flex items-center justify-center gap-1"
                                    style={{ borderColor: 'var(--color-border)' }}
                                    onClick={() => document.getElementById(`file-input-${key}`)?.click()}
                                  >
                                    <input
                                      id={`file-input-${key}`}
                                      type="file"
                                      multiple
                                      className="hidden"
                                      onChange={(e) => handleStageFileAdd(key, e.target.files)}
                                    />
                                    <span className="text-sm">📎</span>
                                    <span className="text-[10px]" style={{ color: 'var(--color-text-secondary)' }}>
                                      Click para agregar
                                    </span>
                                  </div>
                                </div>

                                {/* File List - Compacto */}
                                {stageFiles.length > 0 && (
                                  <div className="mt-1 flex flex-wrap gap-1">
                                    {stageFiles.map((file, idx) => (
                                      <div
                                        key={idx}
                                        className="flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px]"
                                        style={{ backgroundColor: 'var(--color-card)' }}
                                      >
                                        <span>
                                          {file.type.includes('image') ? '🖼️' :
                                           file.type.includes('pdf') ? '📄' : '📎'}
                                        </span>
                                        <span className="max-w-[80px] truncate" style={{ color: 'var(--color-text)' }}>
                                          {file.name}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => handleStageFileRemove(key, idx)}
                                          className="hover:text-red-500"
                                        >
                                          <XMarkIcon className="h-3 w-3" />
                                        </button>
                                      </div>
                                    ))}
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

                {/* Step 4: Summary */}
                {currentStep === 4 && (
                  <div className="space-y-6 animate-fadeIn">
                    <div>
                      <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--color-text)' }}>
                        Resumen del Proyecto
                      </h3>
                      <p className="text-sm mb-6" style={{ color: 'var(--color-text-secondary)' }}>
                        Revisa la información antes de crear el proyecto
                      </p>
                    </div>

                    <div
                      className="p-6 rounded-2xl space-y-4"
                      style={{ backgroundColor: 'var(--color-background)' }}
                    >
                      {/* Project Name Hero */}
                      <div className="text-center pb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                        <div
                          className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-3"
                          style={{ backgroundColor: 'var(--color-primary)' }}
                        >
                          <BuildingOffice2Icon className="h-8 w-8 text-white" />
                        </div>
                        <h4 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                          {formData.name || 'Sin nombre'}
                        </h4>
                        {formData.code && (
                          <span
                            className="inline-block mt-2 px-3 py-1 rounded-full text-sm"
                            style={{ backgroundColor: 'var(--color-sidebar-hover)', color: 'var(--color-text-secondary)' }}
                          >
                            {formData.code}
                          </span>
                        )}
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-2 gap-4 pt-2">
                        <div>
                          <span className="text-xs uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
                            Ubicación
                          </span>
                          <p className="font-medium" style={{ color: 'var(--color-text)' }}>
                            {[formData.barrio, formData.city, formData.provincia].filter(Boolean).join(', ') || 'No especificada'}
                          </p>
                          {formData.address && (
                            <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                              {formData.address}
                            </p>
                          )}
                        </div>
                        <div>
                          <span className="text-xs uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
                            Unidades
                          </span>
                          <p className="font-medium" style={{ color: 'var(--color-text)' }}>
                            {formData.total_units}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
                            Estado
                          </span>
                          <p className="font-medium" style={{ color: 'var(--color-text)' }}>
                            {PROJECT_STATUS.find(s => s.value === formData.status)?.label}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
                            Zonificación
                          </span>
                          <p className="font-medium" style={{ color: 'var(--color-text)' }}>
                            {selectedZonificacion?.codigo || 'No seleccionada'}
                          </p>
                        </div>
                      </div>

                      {formData.description && (
                        <div className="pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                          <span className="text-xs uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>
                            Descripción
                          </span>
                          <p className="mt-1 text-sm" style={{ color: 'var(--color-text)' }}>
                            {formData.description}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                </div>
              </div>

            {/* AI Sidebar Panel - Oculto en step 3 para maximizar espacio */}
            <div
              className={`w-48 border-l overflow-y-auto p-3 flex-shrink-0 ${currentStep === 3 ? 'hidden' : 'hidden lg:block'}`}
              style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-background)' }}
            >
              <div className="flex items-center gap-2 mb-4">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  <SparklesIcon className="h-3.5 w-3.5 text-white" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>
                    Asistente IA
                  </h4>
                </div>
              </div>

              {!formData.name || formData.name.length < 3 ? (
                <div
                  className="p-3 rounded-xl text-center"
                  style={{ backgroundColor: 'var(--color-card)' }}
                >
                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    Ingresa el nombre del proyecto para recibir sugerencias
                  </p>
                </div>
              ) : aiLoading ? (
                <div
                  className="p-3 rounded-xl"
                  style={{ backgroundColor: 'var(--color-card)' }}
                >
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full border-2 border-t-transparent animate-spin flex-shrink-0" style={{ borderColor: 'var(--color-primary)' }} />
                    <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                      Analizando...
                    </span>
                  </div>
                </div>
              ) : aiSuggestion ? (
                <div
                  className="p-3 rounded-xl"
                  style={{ backgroundColor: 'var(--color-card)' }}
                >
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text)' }}>
                    {aiSuggestion}
                  </p>
                </div>
              ) : (
                <div
                  className="p-3 rounded-xl text-center"
                  style={{ backgroundColor: 'var(--color-card)' }}
                >
                  <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    Completa más datos para recibir sugerencias
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer - Compacto */}
          <div
            className="flex items-center justify-between px-4 py-2 border-t"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <button
              onClick={handleBack}
              disabled={currentStep === 1}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                currentStep === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
              style={{ color: 'var(--color-text-secondary)' }}
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Anterior
            </button>

            <div className="flex items-center gap-1.5">
              {STEPS.map((step) => (
                <div
                  key={step.id}
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                    currentStep === step.id ? 'w-4' : ''
                  }`}
                  style={{
                    backgroundColor: currentStep >= step.id ? 'var(--color-primary)' : 'var(--color-border)',
                  }}
                />
              ))}
            </div>

            {currentStep < STEPS.length ? (
              <button
                onClick={handleNext}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium text-white transition-all duration-200 hover:opacity-90"
                style={{ backgroundColor: 'var(--color-primary)' }}
              >
                Continuar
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={saving}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium text-white transition-all duration-200 hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: '#10B981' }}
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    Creando...
                  </>
                ) : (
                  <>
                    <CheckIcon className="h-4 w-4" />
                    Crear Proyecto
                  </>
                )}
              </button>
            )}
          </div>

          <style>{`
            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(10px); }
              to { opacity: 1; transform: translateY(0); }
            }
            .animate-fadeIn {
              animation: fadeIn 0.3s ease-out;
            }
          `}</style>
        </div>
      </div>
  );
}
