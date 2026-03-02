import { useEffect, useState, Fragment } from 'react';
import { Transition } from '@headlessui/react';
import {
  MapPinIcon,
  BuildingOffice2Icon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { zonificacionAPI } from '../services/api';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';
import {
  ABMPage,
  ABMTable,
  ABMTableColumn,
  ABMTableAction,
  ABMCard,
  ABMCardActions,
} from '../components/ui/ABMPage';

interface Municipio {
  id: number;
  nombre: string;
  provincia: string;
  codigo_postal?: string;
  tiene_api: boolean;
  api_url?: string;
}

interface Zonificacion {
  id: number;
  codigo: string;
  nombre: string;
  descripcion?: string;
  fot?: string;
  fos?: string;
  altura_maxima?: string;
  densidad?: string;
  retiro_frente?: string;
  retiro_fondo?: string;
  retiro_lateral?: string;
  uso_residencial: boolean;
  uso_comercial: boolean;
  uso_industrial: boolean;
  uso_mixto: boolean;
  usos_permitidos?: string;
  municipio_id: number;
  municipio?: Municipio;
  activo: boolean;
}

const PROVINCIAS = [
  'Buenos Aires', 'CABA', 'Catamarca', 'Chaco', 'Chubut', 'Córdoba',
  'Corrientes', 'Entre Ríos', 'Formosa', 'Jujuy', 'La Pampa', 'La Rioja',
  'Mendoza', 'Misiones', 'Neuquén', 'Río Negro', 'Salta', 'San Juan',
  'San Luis', 'Santa Cruz', 'Santa Fe', 'Santiago del Estero',
  'Tierra del Fuego', 'Tucumán'
];

export default function ZonificacionPage() {
  const { hasRole } = useAuth();
  const [activeTab, setActiveTab] = useState<'municipios' | 'zonificaciones'>('municipios');
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [zonificaciones, setZonificaciones] = useState<Zonificacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMunicipioModal, setShowMunicipioModal] = useState(false);
  const [showZonificacionModal, setShowZonificacionModal] = useState(false);
  const [editingMunicipio, setEditingMunicipio] = useState<Municipio | null>(null);
  const [editingZonificacion, setEditingZonificacion] = useState<Zonificacion | null>(null);
  const [selectedMunicipio, setSelectedMunicipio] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [searchMunicipios, setSearchMunicipios] = useState('');
  const [searchZonificaciones, setSearchZonificaciones] = useState('');

  // Form states
  const [municipioForm, setMunicipioForm] = useState({
    nombre: '',
    provincia: '',
    codigo_postal: '',
    tiene_api: false,
    api_url: '',
  });

  const [zonificacionForm, setZonificacionForm] = useState({
    codigo: '',
    nombre: '',
    descripcion: '',
    fot: '',
    fos: '',
    altura_maxima: '',
    densidad: '',
    retiro_frente: '',
    retiro_fondo: '',
    retiro_lateral: '',
    uso_residencial: false,
    uso_comercial: false,
    uso_industrial: false,
    uso_mixto: false,
    usos_permitidos: '',
    municipio_id: 0,
  });

  useEffect(() => {
    fetchMunicipios();
  }, []);

  useEffect(() => {
    if (selectedMunicipio) {
      fetchZonificaciones(selectedMunicipio);
    } else {
      fetchZonificaciones();
    }
  }, [selectedMunicipio]);

  const fetchMunicipios = async () => {
    try {
      const response = await zonificacionAPI.listMunicipios();
      setMunicipios(response.data);
    } catch (error) {
      console.error('Error fetching municipios:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchZonificaciones = async (municipioId?: number) => {
    try {
      const params = municipioId ? { municipio_id: municipioId } : {};
      const response = await zonificacionAPI.list(params);
      setZonificaciones(response.data);
    } catch (error) {
      console.error('Error fetching zonificaciones:', error);
    }
  };

  const handleSaveMunicipio = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingMunicipio) {
        await zonificacionAPI.updateMunicipio(editingMunicipio.id, municipioForm);
        toast.success('Municipio actualizado');
      } else {
        await zonificacionAPI.createMunicipio(municipioForm);
        toast.success('Municipio creado');
      }
      setShowMunicipioModal(false);
      resetMunicipioForm();
      fetchMunicipios();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al guardar municipio');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveZonificacion = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingZonificacion) {
        await zonificacionAPI.update(editingZonificacion.id, zonificacionForm);
        toast.success('Zonificacion actualizada');
      } else {
        await zonificacionAPI.create(zonificacionForm);
        toast.success('Zonificacion creada');
      }
      setShowZonificacionModal(false);
      resetZonificacionForm();
      fetchZonificaciones(selectedMunicipio || undefined);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al guardar zonificacion');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMunicipio = async (id: number) => {
    try {
      await zonificacionAPI.deleteMunicipio(id);
      toast.success('Municipio eliminado');
      fetchMunicipios();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar municipio');
    }
  };

  const handleDeleteZonificacion = async (id: number) => {
    try {
      await zonificacionAPI.delete(id);
      toast.success('Zonificacion eliminada');
      fetchZonificaciones(selectedMunicipio || undefined);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar zonificacion');
    }
  };

  const openEditMunicipio = (municipio: Municipio) => {
    setEditingMunicipio(municipio);
    setMunicipioForm({
      nombre: municipio.nombre,
      provincia: municipio.provincia,
      codigo_postal: municipio.codigo_postal || '',
      tiene_api: municipio.tiene_api,
      api_url: municipio.api_url || '',
    });
    setShowMunicipioModal(true);
  };

  const openEditZonificacion = (zon: Zonificacion) => {
    setEditingZonificacion(zon);
    setZonificacionForm({
      codigo: zon.codigo,
      nombre: zon.nombre,
      descripcion: zon.descripcion || '',
      fot: zon.fot || '',
      fos: zon.fos || '',
      altura_maxima: zon.altura_maxima || '',
      densidad: zon.densidad || '',
      retiro_frente: zon.retiro_frente || '',
      retiro_fondo: zon.retiro_fondo || '',
      retiro_lateral: zon.retiro_lateral || '',
      uso_residencial: zon.uso_residencial,
      uso_comercial: zon.uso_comercial,
      uso_industrial: zon.uso_industrial,
      uso_mixto: zon.uso_mixto,
      usos_permitidos: zon.usos_permitidos || '',
      municipio_id: zon.municipio_id,
    });
    setShowZonificacionModal(true);
  };

  const resetMunicipioForm = () => {
    setEditingMunicipio(null);
    setMunicipioForm({
      nombre: '',
      provincia: '',
      codigo_postal: '',
      tiene_api: false,
      api_url: '',
    });
  };

  const resetZonificacionForm = () => {
    setEditingZonificacion(null);
    setZonificacionForm({
      codigo: '',
      nombre: '',
      descripcion: '',
      fot: '',
      fos: '',
      altura_maxima: '',
      densidad: '',
      retiro_frente: '',
      retiro_fondo: '',
      retiro_lateral: '',
      uso_residencial: false,
      uso_comercial: false,
      uso_industrial: false,
      uso_mixto: false,
      usos_permitidos: '',
      municipio_id: selectedMunicipio || 0,
    });
  };

  const openNewZonificacion = () => {
    resetZonificacionForm();
    if (selectedMunicipio) {
      setZonificacionForm(prev => ({ ...prev, municipio_id: selectedMunicipio }));
    }
    setShowZonificacionModal(true);
  };

  // ── Filtered data ──

  const filteredMunicipios = municipios.filter((mun) => {
    if (!searchMunicipios) return true;
    const q = searchMunicipios.toLowerCase();
    return (
      mun.nombre.toLowerCase().includes(q) ||
      mun.provincia.toLowerCase().includes(q) ||
      (mun.codigo_postal || '').toLowerCase().includes(q)
    );
  });

  const filteredZonificaciones = zonificaciones.filter((zon) => {
    if (!searchZonificaciones) return true;
    const q = searchZonificaciones.toLowerCase();
    return (
      zon.codigo.toLowerCase().includes(q) ||
      zon.nombre.toLowerCase().includes(q) ||
      (zon.municipio?.nombre || '').toLowerCase().includes(q)
    );
  });

  // ── Municipios table columns ──

  const municipioColumns: ABMTableColumn<Municipio>[] = [
    {
      key: 'nombre',
      header: 'Nombre',
      sortable: true,
      render: (mun) => (
        <span className="font-medium" style={{ color: 'var(--color-text)' }}>{mun.nombre}</span>
      ),
    },
    {
      key: 'provincia',
      header: 'Provincia',
      sortable: true,
      render: (mun) => (
        <span style={{ color: 'var(--color-text-secondary)' }}>{mun.provincia}</span>
      ),
    },
    {
      key: 'codigo_postal',
      header: 'CP',
      sortable: true,
      render: (mun) => (
        <span style={{ color: 'var(--color-text-secondary)' }}>
          {mun.codigo_postal || '-'}
        </span>
      ),
    },
    {
      key: 'tiene_api',
      header: 'API',
      sortable: true,
      sortValue: (mun) => (mun.tiene_api ? 1 : 0),
      render: (mun) =>
        mun.tiene_api ? (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/20 text-green-500">
            API
          </span>
        ) : (
          <span style={{ color: 'var(--color-text-secondary)', opacity: 0.5 }}>-</span>
        ),
    },
  ];

  // ── Zonificaciones table columns ──

  const zonificacionColumns: ABMTableColumn<Zonificacion>[] = [
    {
      key: 'codigo',
      header: 'Codigo',
      sortable: true,
      render: (zon) => (
        <span className="font-mono font-semibold" style={{ color: 'var(--color-primary)' }}>
          {zon.codigo}
        </span>
      ),
    },
    {
      key: 'nombre',
      header: 'Nombre',
      sortable: true,
      render: (zon) => (
        <span style={{ color: 'var(--color-text)' }}>{zon.nombre}</span>
      ),
    },
    {
      key: 'municipio',
      header: 'Municipio',
      sortable: true,
      sortValue: (zon) => zon.municipio?.nombre || '',
      render: (zon) => (
        <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {zon.municipio?.nombre || '-'}
        </span>
      ),
    },
    {
      key: 'fot_fos',
      header: 'FOT/FOS',
      sortable: false,
      render: (zon) => (
        <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {zon.fot || '-'} / {zon.fos || '-'}
        </span>
      ),
    },
    {
      key: 'usos',
      header: 'Usos',
      sortable: false,
      render: (zon) => (
        <div className="flex gap-1">
          {zon.uso_residencial && <span className="px-1.5 py-0.5 text-xs rounded bg-blue-500/20 text-blue-500">Res</span>}
          {zon.uso_comercial && <span className="px-1.5 py-0.5 text-xs rounded bg-green-500/20 text-green-500">Com</span>}
          {zon.uso_industrial && <span className="px-1.5 py-0.5 text-xs rounded bg-amber-500/20 text-amber-500">Ind</span>}
          {zon.uso_mixto && <span className="px-1.5 py-0.5 text-xs rounded bg-purple-500/20 text-purple-500">Mix</span>}
        </div>
      ),
    },
  ];

  // ── Municipio filter for zonificaciones tab ──

  const municipioFilterSelect = (
    <select
      value={selectedMunicipio || ''}
      onChange={(e) => setSelectedMunicipio(e.target.value ? parseInt(e.target.value) : null)}
      className="px-3 py-1.5 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
      style={{
        backgroundColor: 'var(--color-sidebar-hover)',
        border: '1px solid var(--color-border)',
        color: 'var(--color-text)',
      }}
    >
      <option value="">Todos los municipios</option>
      {municipios.map((mun) => (
        <option key={mun.id} value={mun.id}>{mun.nombre}</option>
      ))}
    </select>
  );

  // ── Tab navigation ──

  const tabNav = (
    <div
      className="flex rounded-xl overflow-hidden mb-1"
      style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}
    >
      <button
        onClick={() => setActiveTab('municipios')}
        className="flex-1 px-6 py-3 text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2"
        style={{
          color: activeTab === 'municipios' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
          backgroundColor: activeTab === 'municipios' ? 'var(--color-sidebar-hover)' : 'transparent',
          borderBottom: activeTab === 'municipios' ? '2px solid var(--color-primary)' : '2px solid transparent',
        }}
      >
        <BuildingOffice2Icon className="h-5 w-5" />
        Municipios
        <span
          className="ml-1 px-2 py-0.5 text-xs rounded-full font-semibold"
          style={{
            backgroundColor: activeTab === 'municipios' ? 'var(--color-primary)' : 'var(--color-sidebar-hover)',
            color: activeTab === 'municipios' ? 'var(--color-primary-foreground)' : 'var(--color-text-secondary)',
          }}
        >
          {municipios.length}
        </span>
      </button>
      <button
        onClick={() => setActiveTab('zonificaciones')}
        className="flex-1 px-6 py-3 text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2"
        style={{
          color: activeTab === 'zonificaciones' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
          backgroundColor: activeTab === 'zonificaciones' ? 'var(--color-sidebar-hover)' : 'transparent',
          borderBottom: activeTab === 'zonificaciones' ? '2px solid var(--color-primary)' : '2px solid transparent',
        }}
      >
        <MapPinIcon className="h-5 w-5" />
        Zonificaciones
        <span
          className="ml-1 px-2 py-0.5 text-xs rounded-full font-semibold"
          style={{
            backgroundColor: activeTab === 'zonificaciones' ? 'var(--color-primary)' : 'var(--color-sidebar-hover)',
            color: activeTab === 'zonificaciones' ? 'var(--color-primary-foreground)' : 'var(--color-text-secondary)',
          }}
        >
          {zonificaciones.length}
        </span>
      </button>
    </div>
  );

  return (
    <>
      {/* Tab navigation wrapper */}
      {tabNav}

      {/* ── Municipios Tab ── */}
      {activeTab === 'municipios' && (
        <ABMPage
          title="Municipios"
          icon={<BuildingOffice2Icon className="h-5 w-5" />}
          buttonLabel={hasRole(['admin']) ? 'Nuevo Municipio' : undefined}
          onAdd={hasRole(['admin']) ? () => { resetMunicipioForm(); setShowMunicipioModal(true); } : undefined}
          searchPlaceholder="Buscar por nombre, provincia o CP..."
          searchValue={searchMunicipios}
          onSearchChange={setSearchMunicipios}
          loading={loading}
          isEmpty={filteredMunicipios.length === 0}
          emptyMessage={municipios.length === 0 ? 'No hay municipios. Comienza agregando uno.' : 'No se encontraron municipios con ese criterio'}
          defaultViewMode="cards"
          tableView={
            <ABMTable
              data={filteredMunicipios}
              columns={municipioColumns}
              keyExtractor={(mun) => mun.id}
              defaultSortKey="nombre"
              defaultSortDirection="asc"
              actions={hasRole(['admin']) ? (mun) => (
                <>
                  <ABMTableAction
                    icon={<PencilSquareIcon className="h-4 w-4" />}
                    onClick={() => openEditMunicipio(mun)}
                    title="Editar"
                  />
                  <ABMTableAction
                    icon={<TrashIcon className="h-4 w-4" />}
                    onClick={() => handleDeleteMunicipio(mun.id)}
                    title="Eliminar"
                    variant="danger"
                  />
                </>
              ) : undefined}
            />
          }
        >
          {/* Card view */}
          {filteredMunicipios.map((mun, i) => (
            <ABMCard key={mun.id} index={i}>
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate" style={{ color: 'var(--color-text)' }}>
                    {mun.nombre}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                    {mun.provincia}
                  </p>
                  {mun.codigo_postal && (
                    <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                      CP: {mun.codigo_postal}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {mun.tiene_api && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/20 text-green-500">
                      API
                    </span>
                  )}
                </div>
              </div>
              {hasRole(['admin']) && (
                <div className="mt-3 flex justify-end">
                  <ABMCardActions
                    onEdit={() => openEditMunicipio(mun)}
                    onDelete={() => handleDeleteMunicipio(mun.id)}
                  />
                </div>
              )}
            </ABMCard>
          ))}
        </ABMPage>
      )}

      {/* ── Zonificaciones Tab ── */}
      {activeTab === 'zonificaciones' && (
        <ABMPage
          title="Zonificaciones"
          icon={<MapPinIcon className="h-5 w-5" />}
          buttonLabel={hasRole(['admin']) && municipios.length > 0 ? 'Nueva Zonificacion' : undefined}
          onAdd={hasRole(['admin']) && municipios.length > 0 ? openNewZonificacion : undefined}
          searchPlaceholder="Buscar por codigo, nombre o municipio..."
          searchValue={searchZonificaciones}
          onSearchChange={setSearchZonificaciones}
          loading={false}
          isEmpty={filteredZonificaciones.length === 0}
          emptyMessage={
            municipios.length === 0
              ? 'Primero debes crear un municipio.'
              : 'No se encontraron zonificaciones'
          }
          defaultViewMode="table"
          headerActions={municipioFilterSelect}
          tableView={
            <ABMTable
              data={filteredZonificaciones}
              columns={zonificacionColumns}
              keyExtractor={(zon) => zon.id}
              defaultSortKey="codigo"
              defaultSortDirection="asc"
              actions={hasRole(['admin']) ? (zon) => (
                <>
                  <ABMTableAction
                    icon={<PencilSquareIcon className="h-4 w-4" />}
                    onClick={() => openEditZonificacion(zon)}
                    title="Editar"
                  />
                  <ABMTableAction
                    icon={<TrashIcon className="h-4 w-4" />}
                    onClick={() => handleDeleteZonificacion(zon.id)}
                    title="Eliminar"
                    variant="danger"
                  />
                </>
              ) : undefined}
            />
          }
        >
          {/* Card view (mobile fallback) */}
          {filteredZonificaciones.map((zon, i) => (
            <ABMCard key={zon.id} index={i}>
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-sm" style={{ color: 'var(--color-primary)' }}>
                      {zon.codigo}
                    </span>
                  </div>
                  <p className="text-sm font-medium mt-0.5 truncate" style={{ color: 'var(--color-text)' }}>
                    {zon.nombre}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                    {zon.municipio?.nombre || '-'}
                  </p>
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {zon.uso_residencial && <span className="px-1.5 py-0.5 text-xs rounded bg-blue-500/20 text-blue-500">Res</span>}
                {zon.uso_comercial && <span className="px-1.5 py-0.5 text-xs rounded bg-green-500/20 text-green-500">Com</span>}
                {zon.uso_industrial && <span className="px-1.5 py-0.5 text-xs rounded bg-amber-500/20 text-amber-500">Ind</span>}
                {zon.uso_mixto && <span className="px-1.5 py-0.5 text-xs rounded bg-purple-500/20 text-purple-500">Mix</span>}
              </div>
              {(zon.fot || zon.fos) && (
                <p className="text-xs mt-2" style={{ color: 'var(--color-text-secondary)' }}>
                  FOT: {zon.fot || '-'} / FOS: {zon.fos || '-'}
                </p>
              )}
              {hasRole(['admin']) && (
                <div className="mt-3 flex justify-end">
                  <ABMCardActions
                    onEdit={() => openEditZonificacion(zon)}
                    onDelete={() => handleDeleteZonificacion(zon.id)}
                  />
                </div>
              )}
            </ABMCard>
          ))}
        </ABMPage>
      )}

      {/* ── Municipio Modal ── */}
      <Transition.Root show={showMunicipioModal} as={Fragment}>
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowMunicipioModal(false)} />
            </Transition.Child>

            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <div className="relative w-full max-w-md rounded-xl shadow-xl" style={{ backgroundColor: 'var(--color-card)' }}>
                <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                  <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                    {editingMunicipio ? 'Editar Municipio' : 'Nuevo Municipio'}
                  </h3>
                  <button
                    onClick={() => setShowMunicipioModal(false)}
                    className="p-2 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
                    style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
                  >
                    <XMarkIcon className="h-5 w-5" style={{ color: 'var(--color-text)' }} />
                  </button>
                </div>

                <form onSubmit={handleSaveMunicipio} className="p-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Nombre <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={municipioForm.nombre}
                      onChange={(e) => setMunicipioForm({ ...municipioForm, nombre: e.target.value })}
                      placeholder="Ej: Vicente Lopez"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                      style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Provincia <span className="text-red-400">*</span>
                    </label>
                    <select
                      required
                      value={municipioForm.provincia}
                      onChange={(e) => setMunicipioForm({ ...municipioForm, provincia: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                      style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                    >
                      <option value="">Seleccionar...</option>
                      {PROVINCIAS.map((prov) => (
                        <option key={prov} value={prov}>{prov}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Codigo Postal
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={municipioForm.codigo_postal}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '');
                        setMunicipioForm({ ...municipioForm, codigo_postal: value });
                      }}
                      placeholder="Ej: 1638"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                      style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="tiene_api"
                      checked={municipioForm.tiene_api}
                      onChange={(e) => setMunicipioForm({ ...municipioForm, tiene_api: e.target.checked })}
                      className="rounded"
                    />
                    <label htmlFor="tiene_api" className="text-sm" style={{ color: 'var(--color-text)' }}>
                      Tiene integracion con API externa
                    </label>
                  </div>

                  {municipioForm.tiene_api && (
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>URL de API</label>
                      <input
                        type="text"
                        value={municipioForm.api_url}
                        onChange={(e) => setMunicipioForm({ ...municipioForm, api_url: e.target.value })}
                        placeholder="https://..."
                        className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                        style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowMunicipioModal(false)}
                      className="flex-1 py-2 rounded-lg text-sm font-medium border transition-all duration-200 hover:scale-105 active:scale-95"
                      style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex-1 py-2 rounded-lg text-sm font-medium disabled:opacity-50 transition-all duration-200 hover:scale-105 active:scale-95"
                      style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
                    >
                      {saving ? 'Guardando...' : 'Guardar'}
                    </button>
                  </div>
                </form>
              </div>
            </Transition.Child>
          </div>
        </div>
      </Transition.Root>

      {/* ── Zonificacion Modal ── */}
      <Transition.Root show={showZonificacionModal} as={Fragment}>
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowZonificacionModal(false)} />
            </Transition.Child>

            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <div
                className="relative w-full max-w-2xl rounded-xl shadow-xl overflow-hidden"
                style={{ backgroundColor: 'var(--color-card)', maxHeight: '90vh' }}
              >
                <div
                  className="sticky top-0 z-10 flex items-center justify-between p-4 border-b"
                  style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-card)' }}
                >
                  <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                    {editingZonificacion ? 'Editar Zonificacion' : 'Nueva Zonificacion'}
                  </h3>
                  <button
                    onClick={() => setShowZonificacionModal(false)}
                    className="p-2 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
                    style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
                  >
                    <XMarkIcon className="h-5 w-5" style={{ color: 'var(--color-text)' }} />
                  </button>
                </div>

                <form onSubmit={handleSaveZonificacion} className="p-4 space-y-4 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 65px)' }}>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                        Codigo <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={zonificacionForm.codigo}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, codigo: e.target.value })}
                        placeholder="Ej: R2b, C3, U31"
                        className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                        style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                        Municipio <span className="text-red-400">*</span>
                      </label>
                      <select
                        required
                        value={zonificacionForm.municipio_id}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, municipio_id: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                        style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      >
                        <option value="">Seleccionar...</option>
                        {municipios.map((mun) => (
                          <option key={mun.id} value={mun.id}>{mun.nombre}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Nombre <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={zonificacionForm.nombre}
                      onChange={(e) => setZonificacionForm({ ...zonificacionForm, nombre: e.target.value })}
                      placeholder="Ej: Residencial de densidad media"
                      className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                      style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Descripcion</label>
                    <textarea
                      rows={2}
                      value={zonificacionForm.descripcion}
                      onChange={(e) => setZonificacionForm({ ...zonificacionForm, descripcion: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200 resize-none"
                      style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>FOT</label>
                      <input
                        type="text"
                        value={zonificacionForm.fot}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, fot: e.target.value })}
                        placeholder="Ej: 2.5"
                        className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                        style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>FOS</label>
                      <input
                        type="text"
                        value={zonificacionForm.fos}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, fos: e.target.value })}
                        placeholder="Ej: 0.6"
                        className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                        style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Altura max.</label>
                      <input
                        type="text"
                        value={zonificacionForm.altura_maxima}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, altura_maxima: e.target.value })}
                        placeholder="Ej: 24m"
                        className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                        style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Retiro frente</label>
                      <input
                        type="text"
                        value={zonificacionForm.retiro_frente}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, retiro_frente: e.target.value })}
                        placeholder="Ej: 3m"
                        className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                        style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Retiro fondo</label>
                      <input
                        type="text"
                        value={zonificacionForm.retiro_fondo}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, retiro_fondo: e.target.value })}
                        placeholder="Ej: 4m"
                        className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                        style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Retiro lateral</label>
                      <input
                        type="text"
                        value={zonificacionForm.retiro_lateral}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, retiro_lateral: e.target.value })}
                        placeholder="Ej: 2m"
                        className="w-full px-3 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                        style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>Usos permitidos</label>
                    <div className="flex flex-wrap gap-4">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={zonificacionForm.uso_residencial}
                          onChange={(e) => setZonificacionForm({ ...zonificacionForm, uso_residencial: e.target.checked })}
                          className="rounded"
                        />
                        <span className="text-sm" style={{ color: 'var(--color-text)' }}>Residencial</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={zonificacionForm.uso_comercial}
                          onChange={(e) => setZonificacionForm({ ...zonificacionForm, uso_comercial: e.target.checked })}
                          className="rounded"
                        />
                        <span className="text-sm" style={{ color: 'var(--color-text)' }}>Comercial</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={zonificacionForm.uso_industrial}
                          onChange={(e) => setZonificacionForm({ ...zonificacionForm, uso_industrial: e.target.checked })}
                          className="rounded"
                        />
                        <span className="text-sm" style={{ color: 'var(--color-text)' }}>Industrial</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={zonificacionForm.uso_mixto}
                          onChange={(e) => setZonificacionForm({ ...zonificacionForm, uso_mixto: e.target.checked })}
                          className="rounded"
                        />
                        <span className="text-sm" style={{ color: 'var(--color-text)' }}>Mixto</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowZonificacionModal(false)}
                      className="flex-1 py-2 rounded-lg text-sm font-medium border transition-all duration-200 hover:scale-105 active:scale-95"
                      style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex-1 py-2 rounded-lg text-sm font-medium disabled:opacity-50 transition-all duration-200 hover:scale-105 active:scale-95"
                      style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
                    >
                      {saving ? 'Guardando...' : 'Guardar'}
                    </button>
                  </div>
                </form>
              </div>
            </Transition.Child>
          </div>
        </div>
      </Transition.Root>
    </>
  );
}
