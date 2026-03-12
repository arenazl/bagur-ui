import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  XMarkIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  BuildingOffice2Icon,
  HomeModernIcon,
  HomeIcon,
  BuildingStorefrontIcon,
  WrenchScrewdriverIcon,
  ClipboardDocumentListIcon,
  PencilSquareIcon,
  KeyIcon,
  MapPinIcon,
  ArrowPathIcon,
  CheckBadgeIcon,
  LightBulbIcon,
  SparklesIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  CpuChipIcon,
} from '@heroicons/react/24/outline';
import { zonificacionAPI, aiAPI } from '../services/api';
import { georefAPI, GeoRefProvincia, GeoRefDepartamento, GeoRefLocalidad } from '../services/georef';
import { useTheme } from '../contexts/ThemeContext';
import { toast } from 'sonner';

// ─── Constants ──────────────────────────────────────────────────────────────

const PROJECT_TYPES = [
  { value: 'edificio', label: 'Edificio', icon: BuildingOffice2Icon },
  { value: 'barrio_cerrado', label: 'Barrio Cerrado', icon: HomeModernIcon },
  { value: 'housing', label: 'Housing', icon: HomeIcon },
  { value: 'comercial', label: 'Comercial', icon: BuildingStorefrontIcon },
  { value: 'mixto', label: 'Mixto', icon: WrenchScrewdriverIcon },
];

const STAGES = [
  { id: 'pre_proyecto', label: 'Pre-Proyecto', icon: ClipboardDocumentListIcon, desc: 'Evaluación inicial, análisis de mercado y factibilidad' },
  { id: 'proyecto', label: 'Proyecto', icon: PencilSquareIcon, desc: 'Diseño arquitectónico, planos y trámites de permisos' },
  { id: 'construccion', label: 'Construcción', icon: WrenchScrewdriverIcon, desc: 'Ejecución de obra, control de avance y gestión de contratistas' },
  { id: 'entrega', label: 'Entrega', icon: KeyIcon, desc: 'Habilitación, escrituración y entrega de unidades' },
];

const UNIT_TYPES = [
  { id: 'monoambiente', label: 'Monoambiente', defaultM2: 35 },
  { id: '2amb', label: '2 Ambientes', defaultM2: 50 },
  { id: '3amb', label: '3 Ambientes', defaultM2: 75 },
  { id: '4amb', label: '4 Ambientes', defaultM2: 100 },
  { id: 'local', label: 'Local Comercial', defaultM2: 60 },
  { id: 'cochera', label: 'Cochera', defaultM2: 15 },
  { id: 'oficina', label: 'Oficina', defaultM2: 40 },
  { id: 'duplex', label: 'Dúplex', defaultM2: 120 },
  { id: 'ph', label: 'PH', defaultM2: 90 },
  { id: 'lote', label: 'Lote', defaultM2: 300 },
];

const WIZARD_STEPS = [
  { label: 'Info Básica', icon: ClipboardDocumentListIcon },
  { label: 'Ubicación', icon: MapPinIcon },
  { label: 'Unidades', icon: HomeIcon },
  { label: 'Estado', icon: ArrowPathIcon },
  { label: 'Resumen', icon: CheckBadgeIcon },
];

// ─── Types ──────────────────────────────────────────────────────────────────

interface UnitDef {
  typeId: string;
  label: string;
  qty: number;
  m2: number;
}

interface WizardData {
  name: string;
  code: string;
  type: string;
  description: string;
  // Location
  province: string;
  partido: string;
  localidad: string;
  address: string;
  // Zoning
  municipio_id?: number;
  zonificacion_id?: number;
  fot: string;
  fos: string;
  alturaMax: string;
  superfTerr: string;
  superfConst: string;
  // Units
  units: UnitDef[];
  // Stage
  currentStage: string;
  // Stage-specific fields (flat)
  estudioMercado: string;
  factibilidad: string;
  valorTerreno: string;
  consultor: string;
  obsPreProy: string;
  arquitecto: string;
  estudio: string;
  fechaPlanos: string;
  permisoMunicipal: string;
  expediente: string;
  costoProyecto: string;
  contratista: string;
  directorObra: string;
  inicioObra: string;
  finEstimado: string;
  presupuesto: string;
  etapaObra: string;
  fechaHab: string;
  estadoHab: string;
  escribano: string;
  nroRegistro: string;
  inicioEntregas: string;
  finEntregas: string;
}

interface ProjectWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => Promise<void>;
}

const initialData: WizardData = {
  name: '', code: '', type: '', description: '',
  province: '', partido: '', localidad: '', address: '',
  municipio_id: undefined, zonificacion_id: undefined,
  fot: '', fos: '', alturaMax: '', superfTerr: '', superfConst: '',
  units: [],
  currentStage: '',
  estudioMercado: '', factibilidad: '', valorTerreno: '', consultor: '', obsPreProy: '',
  arquitecto: '', estudio: '', fechaPlanos: '', permisoMunicipal: '', expediente: '', costoProyecto: '',
  contratista: '', directorObra: '', inicioObra: '', finEstimado: '', presupuesto: '', etapaObra: '',
  fechaHab: '', estadoHab: '', escribano: '', nroRegistro: '', inicioEntregas: '', finEntregas: '',
};

// ─── Sub-components ─────────────────────────────────────────────────────────

function WizardInput({ label, placeholder, value, onChange, type = 'text', required, hint }: {
  label: string; placeholder?: string; value: string; onChange: (v: string) => void;
  type?: string; required?: boolean; hint?: string | null;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
        {label}{required && <span className="ml-0.5" style={{ color: 'var(--color-danger)' }}>*</span>}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        className="rounded-lg px-3.5 py-2.5 text-sm outline-none transition-all duration-200 focus:ring-2"
        style={{
          backgroundColor: 'var(--color-background)',
          border: '1px solid var(--color-border)',
          color: 'var(--color-text)',
        }}
      />
      {hint && <span className="text-[11px]" style={{ color: 'var(--color-text-secondary)' }}>{hint}</span>}
    </div>
  );
}

function WizardSelect({ label, value, onChange, options, placeholder, required }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; placeholder?: string; required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
        {label}{required && <span className="ml-0.5" style={{ color: 'var(--color-danger)' }}>*</span>}
      </label>
      <select
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        className="rounded-lg px-3.5 py-2.5 text-sm outline-none transition-all duration-200 cursor-pointer focus:ring-2"
        style={{
          backgroundColor: 'var(--color-background)',
          border: '1px solid var(--color-border)',
          color: value ? 'var(--color-text)' : 'var(--color-text-secondary)',
        }}
      >
        <option value="">{placeholder || 'Seleccionar...'}</option>
        {options.map((o, i) => (
          <option key={`${o.value}-${i}`} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function WizardTextArea({ label, placeholder, value, onChange, rows = 3 }: {
  label: string; placeholder?: string; value: string; onChange: (v: string) => void; rows?: number;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>{label}</label>
      <textarea
        placeholder={placeholder}
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        rows={rows}
        className="rounded-lg px-3.5 py-2.5 text-sm outline-none transition-all duration-200 resize-y font-[inherit] focus:ring-2"
        style={{
          backgroundColor: 'var(--color-background)',
          border: '1px solid var(--color-border)',
          color: 'var(--color-text)',
        }}
      />
    </div>
  );
}

// ─── AI Assistant ───────────────────────────────────────────────────────────

interface AIMessage {
  type: 'hint' | 'tip' | 'info' | 'warning';
  text: string;
}

function getAIMessages(step: number, data: WizardData): AIMessage[] {
  const messages: AIMessage[] = [];

  if (step === 0) {
    if (!data.name) {
      messages.push({ type: 'hint', text: 'Ingresá el nombre del proyecto para recibir sugerencias personalizadas.' });
    } else {
      messages.push({ type: 'tip', text: `"${data.name}" — buen nombre. Asegurate de que el código sea único para identificar el proyecto internamente.` });
      if (data.type === 'edificio') {
        messages.push({ type: 'info', text: 'Para edificios, verificá la altura máxima permitida en la zonificación del terreno.' });
      }
      if (data.type === 'barrio_cerrado') {
        messages.push({ type: 'info', text: 'Para barrios cerrados, considerá incluir lotes como tipología de unidad.' });
      }
    }
  }

  if (step === 1) {
    if (data.province === 'Ciudad Autónoma de Buenos Aires' || data.province === 'CABA') {
      messages.push({ type: 'tip', text: 'Detecté CABA como provincia. Puedo buscar la zonificación automáticamente si cargás la dirección.' });
    }
    if (data.address && !data.zonificacion_id) {
      messages.push({ type: 'warning', text: 'Cargaste dirección pero no seleccionaste zonificación. Verificá FOT y FOS antes de avanzar.' });
    }
    if (!data.province) {
      messages.push({ type: 'hint', text: 'Seleccioná la provincia para filtrar partidos y localidades disponibles.' });
    }
  }

  if (step === 2) {
    const totalUnits = data.units?.reduce((sum, u) => sum + u.qty, 0) || 0;
    if (totalUnits === 0) {
      messages.push({ type: 'hint', text: 'Definí las tipologías y cantidades. Esto es clave para contratos, entregas y comercialización.' });
    } else {
      const totalM2 = data.units?.reduce((sum, u) => sum + (u.qty * u.m2), 0) || 0;
      messages.push({ type: 'info', text: `${totalUnits} unidades · ${totalM2.toLocaleString('es-AR')} m² totales estimados.` });
      if (data.type === 'edificio' && !data.units?.some(u => u.typeId === 'cochera' && u.qty > 0)) {
        messages.push({ type: 'warning', text: 'No incluiste cocheras. Muchos municipios exigen un mínimo de cocheras por unidad funcional.' });
      }
    }
  }

  if (step === 3) {
    if (!data.currentStage) {
      messages.push({ type: 'hint', text: 'Seleccioná en qué etapa está el proyecto hoy. Solo te voy a pedir los datos de esa etapa.' });
    } else {
      const stage = STAGES.find(s => s.id === data.currentStage);
      messages.push({ type: 'tip', text: `Proyecto en etapa "${stage?.label}". Los datos de etapas posteriores los vas a completar cuando avance la obra.` });
    }
  }

  if (step === 4) {
    const warnings: string[] = [];
    if (!data.province) warnings.push('ubicación');
    if (!data.zonificacion_id && !data.fot) warnings.push('zonificación');
    const totalUnits = data.units?.reduce((sum, u) => sum + u.qty, 0) || 0;
    if (totalUnits === 0) warnings.push('unidades');
    if (warnings.length > 0) {
      messages.push({ type: 'warning', text: `Falta completar: ${warnings.join(', ')}. Podés agregarlos después desde el detalle del proyecto.` });
    } else {
      messages.push({ type: 'tip', text: '¡Todo listo! El proyecto tiene toda la info básica necesaria para arrancar.' });
    }
  }

  return messages;
}

function AIAssistant({ step, data }: { step: number; data: WizardData }) {
  const messages = getAIMessages(step, data);
  const [visible, setVisible] = useState<number[]>([]);
  const { config } = useTheme();

  const depsKey = `${step}-${data.name}-${data.type}-${data.province}-${data.address}-${data.currentStage}-${data.units?.map(u => u.qty).join(',')}`;

  useEffect(() => {
    setVisible([]);
    messages.forEach((_, i) => {
      setTimeout(() => setVisible(prev => [...prev, i]), 300 + i * 400);
    });
  }, [depsKey]);

  const iconMap: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = { hint: LightBulbIcon, tip: SparklesIcon, info: InformationCircleIcon, warning: ExclamationTriangleIcon };
  const colorMap: Record<string, string> = {
    hint: config.primary,
    tip: config.success,
    info: '#8b5cf6',
    warning: config.warning,
  };

  return (
    <div
      className="w-56 flex-shrink-0 flex flex-col gap-2 pl-4"
      style={{ borderLeft: '1px solid var(--color-border)' }}
    >
      <div className="flex items-center gap-2 mb-1">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-sm"
          style={{ background: `linear-gradient(135deg, ${config.primary}, #3b82f6)` }}
        >
          <CpuChipIcon className="h-4 w-4 text-white" />
        </div>
        <span className="text-xs font-semibold" style={{ color: 'var(--color-text)' }}>Asistente IA</span>
      </div>
      {messages.map((msg, i) => (
        <div
          key={`${step}-${i}-${msg.text.slice(0, 20)}`}
          className="rounded-lg px-3 py-2.5 text-xs leading-relaxed transition-all duration-400"
          style={{
            backgroundColor: `${colorMap[msg.type]}15`,
            border: `1px solid ${colorMap[msg.type]}30`,
            color: 'var(--color-text-secondary)',
            opacity: visible.includes(i) ? 1 : 0,
            transform: visible.includes(i) ? 'translateY(0)' : 'translateY(8px)',
          }}
        >
          {(() => { const I = iconMap[msg.type]; return I ? <I className="h-3.5 w-3.5 inline mr-1" /> : null; })()}
          {msg.text}
        </div>
      ))}
    </div>
  );
}

// ─── Step Indicator ─────────────────────────────────────────────────────────

function StepIndicator({ steps, current, onStepClick }: { steps: typeof WIZARD_STEPS; current: number; onStepClick: (i: number) => void }) {
  const { config } = useTheme();

  return (
    <div className="flex items-center justify-center py-5 select-none">
      {steps.map((s, i) => (
        <div key={i} className="flex items-center">
          <div
            className="flex flex-col items-center gap-1.5 cursor-pointer group"
            onClick={() => onStepClick(i)}
          >
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all duration-400 group-hover:scale-110"
              style={{
                background: i < current
                  ? `linear-gradient(135deg, ${config.success}, ${config.success}dd)`
                  : i === current
                    ? `linear-gradient(135deg, ${config.primary}, ${config.primaryHover})`
                    : 'var(--color-background)',
                border: i === current
                  ? `2px solid ${config.primary}`
                  : '2px solid var(--color-border)',
                color: i <= current ? 'white' : 'var(--color-text-secondary)',
                boxShadow: i === current ? `0 0 20px ${config.primary}40` : 'none',
              }}
            >
              {i < current ? <CheckIcon className="h-4 w-4" /> : <s.icon className="h-5 w-5" />}
            </div>
            <span
              className="text-[11px] hidden sm:block transition-colors duration-300"
              style={{
                fontWeight: i === current ? 600 : 400,
                color: i <= current ? 'var(--color-text)' : 'var(--color-text-secondary)',
              }}
            >
              {s.label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className="h-0.5 rounded-full mx-2 mb-5 transition-all duration-500"
              style={{
                width: 60,
                background: i < current
                  ? `linear-gradient(90deg, ${config.success}, ${config.primary})`
                  : 'var(--color-border)',
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Step 1: Info Básica ────────────────────────────────────────────────────

function Step1({ data, setData }: { data: WizardData; setData: (d: WizardData) => void }) {
  const { config } = useTheme();

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>Información Básica</h2>
        <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>Contanos sobre tu proyecto</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <WizardInput label="Nombre del Proyecto" placeholder="Ej: Torre Mirador" value={data.name}
          onChange={v => setData({ ...data, name: v })} required />
        <WizardInput label="Código" placeholder="Ej: PROJ-001" value={data.code}
          onChange={v => setData({ ...data, code: v })} hint="Identificador interno único" />
      </div>

      <div>
        <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--color-text-secondary)' }}>
          Tipo de Proyecto <span style={{ color: 'var(--color-danger)' }}>*</span>
        </label>
        <div className="flex flex-wrap gap-3">
          {PROJECT_TYPES.map(t => (
            <button
              key={t.value}
              type="button"
              onClick={() => setData({ ...data, type: t.value })}
              className="flex-1 min-w-28 flex flex-col items-center gap-1.5 rounded-lg py-3.5 px-2 cursor-pointer transition-all duration-200 active:scale-95"
              style={{
                backgroundColor: data.type === t.value ? `${config.primary}20` : 'var(--color-background)',
                border: `1.5px solid ${data.type === t.value ? `${config.primary}80` : 'var(--color-border)'}`,
                boxShadow: data.type === t.value ? `0 0 16px ${config.primary}20` : 'none',
              }}
            >
              <t.icon className="h-7 w-7" />
              <span className="text-xs font-medium" style={{
                color: data.type === t.value ? config.primary : 'var(--color-text-secondary)',
              }}>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <WizardTextArea label="Descripción" placeholder="Describe tu proyecto: características, amenities, público objetivo..."
        value={data.description} onChange={v => setData({ ...data, description: v })} />
    </div>
  );
}

// ─── Step 2: Ubicación ──────────────────────────────────────────────────────

function Step2({ data, setData }: { data: WizardData; setData: (d: WizardData) => void }) {
  const { config } = useTheme();
  const [provincias, setProvincias] = useState<GeoRefProvincia[]>([]);
  const [departamentos, setDepartamentos] = useState<GeoRefDepartamento[]>([]);
  const [localidades, setLocalidades] = useState<GeoRefLocalidad[]>([]);
  const [municipios, setMunicipios] = useState<{ id: number; nombre: string; provincia: string }[]>([]);
  const [zonificaciones, setZonificaciones] = useState<{ id: number; codigo: string; nombre: string; fot?: string; fos?: string; altura_maxima?: string }[]>([]);
  const [cabaSearching, setCabaSearching] = useState(false);

  // Load provincias on mount
  useEffect(() => {
    georefAPI.getProvincias().then(setProvincias).catch(() => {});
    zonificacionAPI.listMunicipios().then(r => {
      if (r.data.length === 0) {
        zonificacionAPI.initDefaults().then(() =>
          zonificacionAPI.listMunicipios().then(r2 => setMunicipios(r2.data))
        );
      } else {
        setMunicipios(r.data);
      }
    }).catch(() => {});
  }, []);

  // Load departamentos when province changes
  useEffect(() => {
    if (!data.province) { setDepartamentos([]); return; }
    if (data.province.toLowerCase().includes('ciudad autónoma')) {
      georefAPI.getLocalidades({ provinciaId: data.province, max: 50 })
        .then(locs => setDepartamentos(locs.map(l => ({ id: l.id, nombre: l.nombre, provincia: { id: '', nombre: data.province } }))))
        .catch(() => setDepartamentos([]));
    } else {
      georefAPI.getDepartamentos(data.province)
        .then(setDepartamentos)
        .catch(() => setDepartamentos([]));
    }
  }, [data.province]);

  // Load localidades when partido changes
  useEffect(() => {
    if (data.province?.toLowerCase().includes('ciudad autónoma') || !data.partido || !data.province) {
      setLocalidades([]);
      return;
    }
    const depto = departamentos.find(d => d.nombre === data.partido);
    if (depto) {
      georefAPI.getLocalidades({ provinciaId: data.province, departamentoId: depto.id })
        .then(setLocalidades)
        .catch(() => setLocalidades([]));
    }
  }, [data.partido, data.province, departamentos]);

  // Load zonificaciones when municipio changes
  useEffect(() => {
    if (!data.municipio_id) { setZonificaciones([]); return; }
    zonificacionAPI.list({ municipio_id: data.municipio_id })
      .then(r => setZonificaciones(r.data))
      .catch(() => setZonificaciones([]));
  }, [data.municipio_id]);

  // Auto-fill zoning info when zonificacion is selected
  useEffect(() => {
    if (data.zonificacion_id) {
      const zon = zonificaciones.find(z => z.id === data.zonificacion_id);
      if (zon) {
        setData({
          ...data,
          fot: zon.fot || data.fot,
          fos: zon.fos || data.fos,
          alturaMax: zon.altura_maxima || data.alturaMax,
        });
      }
    }
  }, [data.zonificacion_id]);

  const isCABA = data.province?.toLowerCase().includes('ciudad autónoma') || data.province === 'CABA';

  const handleCABASearch = async () => {
    if (!data.address) return;
    setCabaSearching(true);
    try {
      const response = await zonificacionAPI.buscarCABA(data.address);
      if (response.data?.zonificacion) {
        const z = response.data.zonificacion;
        setData({ ...data, fot: z.fot || '', fos: z.fos || '', alturaMax: z.altura_maxima || '' });
        toast.success('Zonificación encontrada');
      } else {
        toast.info('No se encontró zonificación para esa dirección');
      }
    } catch {
      toast.error('Error al buscar zonificación CABA');
    } finally {
      setCabaSearching(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>Ubicación del Proyecto</h2>
        <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>Definí la ubicación y zonificación del terreno</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <WizardSelect
          label="Provincia"
          value={data.province}
          required
          onChange={v => setData({ ...data, province: v, partido: '', localidad: '' })}
          options={provincias.map(p => ({ value: p.nombre, label: p.nombre }))}
          placeholder="Seleccionar provincia"
        />
        {departamentos.length > 0 ? (
          <WizardSelect
            label={isCABA ? 'Barrio' : 'Partido / Departamento'}
            value={data.partido}
            onChange={v => setData({ ...data, partido: v, localidad: '' })}
            options={departamentos.map(d => ({ value: d.nombre, label: d.nombre }))}
            placeholder={isCABA ? 'Seleccionar barrio' : 'Seleccionar partido'}
          />
        ) : (
          <WizardInput label="Partido / Departamento" placeholder="Ej: La Plata"
            value={data.partido} onChange={v => setData({ ...data, partido: v })} />
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {localidades.length > 0 ? (
          <WizardSelect
            label="Localidad"
            value={data.localidad}
            onChange={v => setData({ ...data, localidad: v })}
            options={localidades.map(l => ({ value: l.nombre, label: l.nombre }))}
            placeholder="Seleccionar localidad"
          />
        ) : (
          <WizardInput label="Localidad" placeholder="Ej: City Bell"
            value={data.localidad} onChange={v => setData({ ...data, localidad: v })} />
        )}
        <WizardInput label="Dirección" placeholder="Ej: Av. Libertador 1234"
          value={data.address} onChange={v => setData({ ...data, address: v })} />
      </div>

      {/* Zonificación */}
      <div className="rounded-xl p-4" style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)' }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Zonificación</span>
          <div className="flex items-center gap-2">
            {municipios.length > 0 && (
              <select
                value={data.municipio_id || ''}
                onChange={e => setData({ ...data, municipio_id: e.target.value ? Number(e.target.value) : undefined, zonificacion_id: undefined })}
                className="rounded-md px-2 py-1 text-xs"
                style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
              >
                <option value="">Municipio...</option>
                {municipios.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
              </select>
            )}
            {zonificaciones.length > 0 && (
              <select
                value={data.zonificacion_id || ''}
                onChange={e => setData({ ...data, zonificacion_id: e.target.value ? Number(e.target.value) : undefined })}
                className="rounded-md px-2 py-1 text-xs"
                style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
              >
                <option value="">Código zoning...</option>
                {zonificaciones.map(z => <option key={z.id} value={z.id}>{z.codigo} - {z.nombre}</option>)}
              </select>
            )}
            {isCABA && (
              <button
                type="button"
                onClick={handleCABASearch}
                disabled={cabaSearching || !data.address}
                className="rounded-md px-3 py-1 text-[11px] font-semibold text-white transition-all duration-200 active:scale-95 disabled:opacity-50"
                style={{ background: `linear-gradient(135deg, ${config.primary}, #3b82f6)` }}
              >
                {cabaSearching ? '...' : '🔍 Buscar en CABA'}
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <WizardInput label="FOT" placeholder="Ej: 3.5" value={data.fot}
            onChange={v => setData({ ...data, fot: v })} type="number" />
          <WizardInput label="FOS" placeholder="Ej: 0.6" value={data.fos}
            onChange={v => setData({ ...data, fos: v })} type="number" />
          <WizardInput label="Altura Máx. (m)" placeholder="Ej: 31" value={data.alturaMax}
            onChange={v => setData({ ...data, alturaMax: v })} type="number" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <WizardInput label="Superficie Terreno (m²)" placeholder="Ej: 500" value={data.superfTerr}
          onChange={v => setData({ ...data, superfTerr: v })} type="number" />
        <WizardInput label="Superficie Construible (m²)" placeholder="Ej: 1750" value={data.superfConst}
          onChange={v => setData({ ...data, superfConst: v })} type="number"
          hint={data.fot && data.superfTerr ? `FOT × Terreno = ${(parseFloat(data.fot) * parseFloat(data.superfTerr)).toLocaleString('es-AR')} m²` : null} />
      </div>
    </div>
  );
}

// ─── Step 3: Unidades ───────────────────────────────────────────────────────

function Step3({ data, setData }: { data: WizardData; setData: (d: WizardData) => void }) {
  const { config } = useTheme();
  const units = data.units || [];

  const addUnit = (typeId: string) => {
    const unitType = UNIT_TYPES.find(u => u.id === typeId);
    if (!unitType || units.some(u => u.typeId === typeId)) return;
    setData({ ...data, units: [...units, { typeId, label: unitType.label, qty: 1, m2: unitType.defaultM2 }] });
  };

  const removeUnit = (typeId: string) => {
    setData({ ...data, units: units.filter(u => u.typeId !== typeId) });
  };

  const updateUnit = (typeId: string, field: 'qty' | 'm2', value: string) => {
    setData({
      ...data,
      units: units.map(u => u.typeId === typeId ? { ...u, [field]: parseInt(value) || 0 } : u),
    });
  };

  const totalUnits = units.reduce((sum, u) => sum + u.qty, 0);
  const totalM2 = units.reduce((sum, u) => sum + (u.qty * u.m2), 0);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>Unidades del Proyecto</h2>
        <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>Definí las tipologías, cantidades y superficies</p>
      </div>

      {/* Chips */}
      <div>
        <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--color-text-secondary)' }}>
          Agregar tipología
        </label>
        <div className="flex flex-wrap gap-1.5">
          {UNIT_TYPES.map(t => {
            const added = units.some(u => u.typeId === t.id);
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => added ? removeUnit(t.id) : addUnit(t.id)}
                className="rounded-full px-3.5 py-1.5 text-xs cursor-pointer transition-all duration-200 active:scale-95"
                style={{
                  backgroundColor: added ? `${config.primary}20` : 'var(--color-background)',
                  border: `1px solid ${added ? `${config.primary}60` : 'var(--color-border)'}`,
                  color: added ? config.primary : 'var(--color-text-secondary)',
                  fontWeight: added ? 600 : 400,
                }}
              >
                {added ? '✕ ' : '+ '}{t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Table */}
      {units.length > 0 && (
        <div className="rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)' }}>
          {/* Header */}
          <div
            className="grid gap-4 px-4 py-2.5"
            style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr', borderBottom: '1px solid var(--color-border)' }}
          >
            {['Tipología', 'Cantidad', 'm² c/u', 'm² Total'].map(h => (
              <span key={h} className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>{h}</span>
            ))}
          </div>
          {/* Rows */}
          {units.map((u, i) => (
            <div
              key={u.typeId}
              className="grid gap-4 px-4 py-2.5 items-center animate-in fade-in slide-in-from-bottom-2 duration-300"
              style={{
                gridTemplateColumns: '2fr 1fr 1fr 1fr',
                borderBottom: i < units.length - 1 ? '1px solid var(--color-border)' : 'none',
              }}
            >
              <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{u.label}</span>
              <input
                type="number"
                min="1"
                value={u.qty}
                onChange={e => updateUnit(u.typeId, 'qty', e.target.value)}
                className="w-16 rounded-md px-2.5 py-1.5 text-sm text-center outline-none"
                style={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text)',
                }}
              />
              <input
                type="number"
                min="1"
                value={u.m2}
                onChange={e => updateUnit(u.typeId, 'm2', e.target.value)}
                className="w-20 rounded-md px-2.5 py-1.5 text-sm text-center outline-none"
                style={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text)',
                }}
              />
              <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                {(u.qty * u.m2).toLocaleString('es-AR')} m²
              </span>
            </div>
          ))}
          {/* Totals */}
          <div
            className="grid gap-4 px-4 py-3"
            style={{
              gridTemplateColumns: '2fr 1fr 1fr 1fr',
              backgroundColor: `${config.primary}10`,
              borderTop: `1px solid ${config.primary}25`,
            }}
          >
            <span className="text-xs font-bold" style={{ color: config.primary }}>TOTAL</span>
            <span className="text-sm font-bold" style={{ color: config.primary }}>{totalUnits}</span>
            <span></span>
            <span className="text-sm font-bold" style={{ color: config.primary }}>
              {totalM2.toLocaleString('es-AR')} m²
            </span>
          </div>
        </div>
      )}

      {units.length === 0 && (
        <div
          className="py-10 text-center rounded-xl"
          style={{ border: '1px dashed var(--color-border)', color: 'var(--color-text-secondary)' }}
        >
          <HomeIcon className="h-8 w-8 mx-auto mb-2" />
          <p className="text-sm">Seleccioná tipologías arriba para definir las unidades</p>
          <p className="text-xs mt-1 opacity-70">
            Esto es fundamental para contratos, entregas y comercialización
          </p>
        </div>
      )}
    </div>
  );
}

// ─── Step 4: Estado ─────────────────────────────────────────────────────────

function Step4({ data, setData }: { data: WizardData; setData: (d: WizardData) => void }) {
  const { config } = useTheme();
  const stageColors: Record<string, string> = {
    pre_proyecto: config.primary,
    proyecto: '#8b5cf6',
    construccion: config.warning,
    entrega: config.success,
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>Estado Actual</h2>
        <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>¿En qué etapa está el proyecto hoy?</p>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {STAGES.map(s => {
          const c = stageColors[s.id] || config.primary;
          const isActive = data.currentStage === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setData({ ...data, currentStage: s.id })}
              className="flex items-start gap-3 rounded-xl p-4 cursor-pointer text-left transition-all duration-250 active:scale-[0.98]"
              style={{
                backgroundColor: isActive ? `${c}15` : 'var(--color-background)',
                border: `1.5px solid ${isActive ? `${c}50` : 'var(--color-border)'}`,
                boxShadow: isActive ? `0 0 20px ${c}12` : 'none',
              }}
            >
              <s.icon className="h-6 w-6 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold" style={{ color: isActive ? 'var(--color-text)' : 'var(--color-text-secondary)' }}>
                  {s.label}
                </div>
                <div className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-secondary)' }}>
                  {s.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Contextual fields */}
      {data.currentStage && (
        <div
          className="rounded-xl p-5 animate-in fade-in slide-in-from-bottom-2 duration-300"
          style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)' }}
        >
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-1.5" style={{ color: 'var(--color-text)' }}>
            {(() => { const I = STAGES.find(s => s.id === data.currentStage)?.icon; return I ? <I className="h-4 w-4" /> : null; })()}
            Datos de {STAGES.find(s => s.id === data.currentStage)?.label}
          </h3>

          {data.currentStage === 'pre_proyecto' && (
            <div className="flex flex-col gap-3.5">
              <div className="grid grid-cols-2 gap-3.5">
                <WizardSelect label="Estudio de Mercado" value={data.estudioMercado}
                  onChange={v => setData({ ...data, estudioMercado: v })}
                  options={[
                    { value: 'pendiente', label: 'Pendiente' },
                    { value: 'en_curso', label: 'En Curso' },
                    { value: 'completado', label: 'Completado' },
                  ]} />
                <WizardSelect label="Factibilidad Económica" value={data.factibilidad}
                  onChange={v => setData({ ...data, factibilidad: v })}
                  options={[
                    { value: 'pendiente', label: 'Pendiente' },
                    { value: 'en_curso', label: 'En Curso' },
                    { value: 'aprobada', label: 'Aprobada' },
                    { value: 'rechazada', label: 'Rechazada' },
                  ]} />
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <WizardInput label="Valor del Terreno (USD)" placeholder="150000" type="number"
                  value={data.valorTerreno} onChange={v => setData({ ...data, valorTerreno: v })} />
                <WizardInput label="Consultor / Desarrollador" placeholder="Buscar consultor..."
                  value={data.consultor} onChange={v => setData({ ...data, consultor: v })} />
              </div>
              <WizardTextArea label="Observaciones" placeholder="Notas sobre la evaluación inicial..."
                value={data.obsPreProy} onChange={v => setData({ ...data, obsPreProy: v })} rows={2} />
            </div>
          )}

          {data.currentStage === 'proyecto' && (
            <div className="flex flex-col gap-3.5">
              <div className="grid grid-cols-2 gap-3.5">
                <WizardInput label="Arquitecto" placeholder="Buscar arquitecto..."
                  value={data.arquitecto} onChange={v => setData({ ...data, arquitecto: v })} />
                <WizardInput label="Estudio de Arquitectura" placeholder="Buscar estudio..."
                  value={data.estudio} onChange={v => setData({ ...data, estudio: v })} />
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <WizardInput label="Fecha Entrega Planos" type="date"
                  value={data.fechaPlanos} onChange={v => setData({ ...data, fechaPlanos: v })} />
                <WizardSelect label="Permiso Municipal" value={data.permisoMunicipal}
                  onChange={v => setData({ ...data, permisoMunicipal: v })}
                  options={[
                    { value: 'no_iniciado', label: 'No Iniciado' },
                    { value: 'en_tramite', label: 'En Trámite' },
                    { value: 'aprobado', label: 'Aprobado' },
                  ]} />
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <WizardInput label="Nº Expediente" placeholder="EXP-2024-XXXX"
                  value={data.expediente} onChange={v => setData({ ...data, expediente: v })} />
                <WizardInput label="Costo Proyecto (USD)" placeholder="25000" type="number"
                  value={data.costoProyecto} onChange={v => setData({ ...data, costoProyecto: v })} />
              </div>
            </div>
          )}

          {data.currentStage === 'construccion' && (
            <div className="flex flex-col gap-3.5">
              <div className="grid grid-cols-2 gap-3.5">
                <WizardInput label="Contratista Principal" placeholder="Buscar contratista..."
                  value={data.contratista} onChange={v => setData({ ...data, contratista: v })} />
                <WizardInput label="Director de Obra" placeholder="Buscar director..."
                  value={data.directorObra} onChange={v => setData({ ...data, directorObra: v })} />
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <WizardInput label="Inicio de Obra" type="date"
                  value={data.inicioObra} onChange={v => setData({ ...data, inicioObra: v })} />
                <WizardInput label="Fin Estimado" type="date"
                  value={data.finEstimado} onChange={v => setData({ ...data, finEstimado: v })} />
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <WizardInput label="Presupuesto (USD)" placeholder="500000" type="number"
                  value={data.presupuesto} onChange={v => setData({ ...data, presupuesto: v })} />
                <WizardSelect label="Etapa de Obra Actual" value={data.etapaObra}
                  onChange={v => setData({ ...data, etapaObra: v })}
                  options={[
                    { value: 'excavacion', label: 'Excavación' },
                    { value: 'fundaciones', label: 'Fundaciones' },
                    { value: 'estructura', label: 'Estructura' },
                    { value: 'mamposteria', label: 'Mampostería' },
                    { value: 'instalaciones', label: 'Instalaciones' },
                    { value: 'terminaciones', label: 'Terminaciones' },
                  ]} />
              </div>
            </div>
          )}

          {data.currentStage === 'entrega' && (
            <div className="flex flex-col gap-3.5">
              <div className="grid grid-cols-2 gap-3.5">
                <WizardInput label="Fecha Habilitación" type="date"
                  value={data.fechaHab} onChange={v => setData({ ...data, fechaHab: v })} />
                <WizardSelect label="Estado Habilitación" value={data.estadoHab}
                  onChange={v => setData({ ...data, estadoHab: v })}
                  options={[
                    { value: 'en_tramite', label: 'En Trámite' },
                    { value: 'aprobada', label: 'Aprobada' },
                  ]} />
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <WizardInput label="Escribano" placeholder="Buscar escribano..."
                  value={data.escribano} onChange={v => setData({ ...data, escribano: v })} />
                <WizardInput label="Nº Registro" placeholder="Registro notarial"
                  value={data.nroRegistro} onChange={v => setData({ ...data, nroRegistro: v })} />
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <WizardInput label="Inicio Entregas" type="date"
                  value={data.inicioEntregas} onChange={v => setData({ ...data, inicioEntregas: v })} />
                <WizardInput label="Fin Entregas Est." type="date"
                  value={data.finEntregas} onChange={v => setData({ ...data, finEntregas: v })} />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Step 5: Resumen ────────────────────────────────────────────────────────

function Step5({ data, goToStep }: { data: WizardData; goToStep: (s: number) => void }) {
  const { config } = useTheme();
  const totalUnits = data.units?.reduce((sum, u) => sum + u.qty, 0) || 0;
  const totalM2 = data.units?.reduce((sum, u) => sum + (u.qty * u.m2), 0) || 0;
  const stage = STAGES.find(s => s.id === data.currentStage);

  const Section = ({ title, icon, children, editStep }: {
    title: string; icon: React.ReactNode; children: React.ReactNode; editStep: number;
  }) => (
    <div className="rounded-lg p-4 mb-2.5" style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)' }}>
      <div className="flex justify-between items-center mb-2.5">
        <span className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--color-text-secondary)' }}>{icon} {title}</span>
        <button
          type="button"
          onClick={() => goToStep(editStep)}
          className="text-[11px] cursor-pointer hover:underline"
          style={{ color: config.primary }}
        >
          Editar (Paso {editStep + 1})
        </button>
      </div>
      {children}
    </div>
  );

  const Field = ({ label, value, warn }: { label: string; value?: string | number | null; warn?: boolean }) => (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] uppercase tracking-wide" style={{ color: 'var(--color-text-secondary)' }}>{label}</span>
      <span className="text-sm font-medium" style={{
        color: value ? 'var(--color-text)' : warn ? config.warning : 'var(--color-text-secondary)',
      }}>
        {value || (warn ? <span className="flex items-center gap-1"><ExclamationTriangleIcon className="h-3.5 w-3.5" /> No completado</span> : '—')}
      </span>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>Resumen del Proyecto</h2>
        <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>Revisá la información antes de crear</p>
      </div>

      {/* Hero card */}
      <div
        className="rounded-xl p-5 text-center"
        style={{
          background: `linear-gradient(135deg, ${config.primary}12, ${config.primary}08)`,
          border: `1px solid ${config.primary}25`,
        }}
      >
        <div className="mb-2 flex justify-center">
          {(() => { const I = PROJECT_TYPES.find(t => t.value === data.type)?.icon || WrenchScrewdriverIcon; return <I className="h-10 w-10" style={{ color: config.primary }} />; })()}
        </div>
        <h3 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>
          {data.name || 'Sin nombre'}
        </h3>
        <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{data.code || 'Sin código'}</span>
        <div className="flex justify-center gap-6 mt-4 pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
          <Field label="Tipo" value={PROJECT_TYPES.find(t => t.value === data.type)?.label} />
          <Field label="Etapa" value={stage?.label} warn />
          <Field label="Unidades" value={totalUnits > 0 ? totalUnits : null} warn />
          <Field label="m² Totales" value={totalM2 > 0 ? totalM2.toLocaleString('es-AR') : null} />
        </div>
      </div>

      <Section title="Ubicación" icon={<MapPinIcon className="h-4 w-4" />} editStep={1}>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Provincia" value={data.province} warn />
          <Field label="Localidad" value={data.localidad || data.partido} />
          <Field label="Dirección" value={data.address} />
        </div>
        {(data.fot || data.fos || data.alturaMax) && (
          <div className="grid grid-cols-3 gap-3 mt-3">
            <Field label="FOT" value={data.fot} />
            <Field label="FOS" value={data.fos} />
            <Field label="Altura Máx." value={data.alturaMax ? `${data.alturaMax} m` : null} />
          </div>
        )}
      </Section>

      <Section title="Unidades" icon={<HomeIcon className="h-4 w-4" />} editStep={2}>
        {totalUnits > 0 ? (
          <div className="flex flex-wrap gap-2">
            {data.units?.filter(u => u.qty > 0).map(u => (
              <span
                key={u.typeId}
                className="rounded-full px-3 py-1 text-xs"
                style={{
                  backgroundColor: `${config.primary}15`,
                  border: `1px solid ${config.primary}30`,
                  color: config.primary,
                }}
              >
                {u.qty}× {u.label} ({u.m2} m²)
              </span>
            ))}
          </div>
        ) : (
          <span className="text-xs flex items-center gap-1" style={{ color: config.warning }}><ExclamationTriangleIcon className="h-3.5 w-3.5" /> No se definieron unidades</span>
        )}
      </Section>

      {data.currentStage && (
        <Section title={`Estado: ${stage?.label}`} icon={(() => { const I = stage?.icon || ArrowPathIcon; return <I className="h-4 w-4" />; })()} editStep={3}>
          <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            Los datos de esta etapa se pueden completar y editar desde el detalle del proyecto.
          </span>
        </Section>
      )}
    </div>
  );
}

// ─── Main Wizard ────────────────────────────────────────────────────────────

export default function ProjectWizard({ isOpen, onClose, onSubmit }: ProjectWizardProps) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<WizardData>(initialData);
  const [saving, setSaving] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const { config } = useTheme();

  // Reset when wizard opens
  useEffect(() => {
    if (isOpen) {
      setData(initialData);
      setStep(0);
    }
  }, [isOpen]);

  // Scroll to top on step change
  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  const canNext = () => true;

  const canSubmit = () => !!data.name && !!data.type;

  // Build the payload matching the backend's expected format
  const handleSubmit = async () => {
    setSaving(true);
    try {
      const totalUnits = data.units?.reduce((sum, u) => sum + u.qty, 0) || 1;

      // Build stages data from flat fields
      const stageData: Record<string, any> = {};
      if (data.currentStage) {
        const stageMap: Record<string, Record<string, string>> = {
          pre_proyecto: {
            estudio_mercado: data.estudioMercado,
            factibilidad: data.factibilidad,
            valor_terreno: data.valorTerreno,
            consultor: data.consultor,
            notas: data.obsPreProy,
          },
          proyecto: {
            arquitecto: data.arquitecto,
            estudio: data.estudio,
            fecha_planos: data.fechaPlanos,
            permiso_municipal: data.permisoMunicipal,
            expediente: data.expediente,
            costo_proyecto: data.costoProyecto,
          },
          construccion: {
            contratista: data.contratista,
            director_obra: data.directorObra,
            fecha_inicio: data.inicioObra,
            fecha_fin_est: data.finEstimado,
            presupuesto_obra: data.presupuesto,
            etapa_actual: data.etapaObra,
          },
          entrega: {
            fecha_habilitacion: data.fechaHab,
            estado_habilitacion: data.estadoHab,
            escribano: data.escribano,
            registro: data.nroRegistro,
            fecha_inicio_entregas: data.inicioEntregas,
            fecha_fin_entregas: data.finEntregas,
          },
        };
        stageData[data.currentStage] = stageMap[data.currentStage] || {};
      }

      const payload = {
        name: data.name,
        code: data.code,
        description: data.description,
        project_type: data.type,
        provincia: data.province,
        city: data.partido || data.localidad,
        barrio: data.localidad || data.partido,
        address: data.address,
        total_units: totalUnits,
        status: data.currentStage || 'pre_proyecto',
        municipio_id: data.municipio_id,
        zonificacion_id: data.zonificacion_id,
        land_area: data.superfTerr ? parseFloat(data.superfTerr) : undefined,
        construction_area: data.superfConst ? parseFloat(data.superfConst) : undefined,
        // Extended data
        stages: stageData,
        units_config: data.units?.map(u => ({
          type: u.typeId,
          label: u.label,
          quantity: u.qty,
          area_m2: u.m2,
        })),
      };

      await onSubmit(payload);
      toast.success('Proyecto creado exitosamente');
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al crear proyecto');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Wizard Container */}
      <div
        className="relative w-full max-w-5xl rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        style={{
          backgroundColor: 'var(--color-card)',
          height: 'min(90vh, 740px)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-3 flex-shrink-0"
          style={{ borderBottom: '1px solid var(--color-border)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${config.primary}, #3b82f6)` }}
            >
              <BuildingOffice2Icon className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold" style={{ color: 'var(--color-text)' }}>Nuevo Proyecto</h1>
              <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                Paso {step + 1} de {WIZARD_STEPS.length}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg transition-colors duration-200 hover:opacity-70"
          >
            <XMarkIcon className="h-5 w-5" style={{ color: 'var(--color-text-secondary)' }} />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="flex-shrink-0" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <StepIndicator steps={WIZARD_STEPS} current={step} onStepClick={setStep} />
        </div>

        {/* Content */}
        <div ref={contentRef} className="flex-1 min-h-0 overflow-y-auto flex gap-0 px-6 pb-5 pt-1">
          <div className="flex-1 min-w-0">
            {step === 0 && <Step1 data={data} setData={setData} />}
            {step === 1 && <Step2 data={data} setData={setData} />}
            {step === 2 && <Step3 data={data} setData={setData} />}
            {step === 3 && <Step4 data={data} setData={setData} />}
            {step === 4 && <Step5 data={data} goToStep={setStep} />}
          </div>
          <AIAssistant step={step} data={data} />
        </div>

        {/* Footer */}
        <div
          className="flex items-center justify-between px-6 py-3 flex-shrink-0"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          <button
            type="button"
            onClick={() => step > 0 && setStep(step - 1)}
            disabled={step === 0}
            className="flex items-center gap-1.5 text-sm font-medium transition-all duration-200 disabled:opacity-30"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            <ArrowLeftIcon className="h-4 w-4" /> Anterior
          </button>

          {/* Dots */}
          <div className="flex gap-1.5">
            {WIZARD_STEPS.map((_, i) => (
              <div
                key={i}
                className="h-2 rounded-full transition-all duration-300 cursor-pointer hover:opacity-80"
                onClick={() => setStep(i)}
                style={{
                  width: i === step ? 20 : 8,
                  background: i === step
                    ? `linear-gradient(90deg, ${config.primary}, #3b82f6)`
                    : i < step ? config.success : 'var(--color-border)',
                }}
              />
            ))}
          </div>

          {step < WIZARD_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => canNext() && setStep(step + 1)}
              disabled={!canNext()}
              className="flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-95 disabled:opacity-40"
              style={{
                background: canNext() ? `linear-gradient(135deg, ${config.primary}, ${config.primaryHover})` : 'var(--color-background)',
                color: canNext() ? config.primaryForeground : 'var(--color-text-secondary)',
                boxShadow: canNext() ? `0 4px 16px ${config.primary}40` : 'none',
              }}
            >
              Continuar <ArrowRightIcon className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (!canSubmit()) {
                  toast.error('Completá al menos el nombre y tipo del proyecto (Paso 1)');
                  return;
                }
                handleSubmit();
              }}
              disabled={saving}
              className="flex items-center gap-1.5 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 active:scale-95 disabled:opacity-60"
              style={{
                background: canSubmit()
                  ? `linear-gradient(135deg, ${config.success}, ${config.success}dd)`
                  : 'var(--color-background)',
                color: canSubmit() ? 'white' : 'var(--color-text-secondary)',
                boxShadow: canSubmit() ? `0 4px 16px ${config.success}40` : 'none',
              }}
            >
              {saving ? 'Creando...' : <><CheckIcon className="h-4 w-4" /> Crear Proyecto</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
