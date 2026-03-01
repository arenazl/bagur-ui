import { useEffect, useState, Fragment } from 'react';
import { Transition } from '@headlessui/react';
import {
  PlusIcon,
  MapPinIcon,
  BuildingOffice2Icon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { zonificacionAPI } from '../services/api';
import { toast } from 'sonner';
import { useAuth } from '../contexts/AuthContext';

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
        toast.success('Zonificación actualizada');
      } else {
        await zonificacionAPI.create(zonificacionForm);
        toast.success('Zonificación creada');
      }
      setShowZonificacionModal(false);
      resetZonificacionForm();
      fetchZonificaciones(selectedMunicipio || undefined);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al guardar zonificación');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMunicipio = async (id: number) => {
    if (!confirm('¿Eliminar este municipio? Se eliminarán todas sus zonificaciones.')) return;
    try {
      await zonificacionAPI.deleteMunicipio(id);
      toast.success('Municipio eliminado');
      fetchMunicipios();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar municipio');
    }
  };

  const handleDeleteZonificacion = async (id: number) => {
    if (!confirm('¿Eliminar esta zonificación?')) return;
    try {
      await zonificacionAPI.delete(id);
      toast.success('Zonificación eliminada');
      fetchZonificaciones(selectedMunicipio || undefined);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar zonificación');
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
            Zonificación
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Administración de municipios y códigos de zonificación
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="shadow rounded-lg overflow-hidden" style={{ backgroundColor: 'var(--color-card)' }}>
        <div className="border-b" style={{ borderColor: 'var(--color-border)' }}>
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('municipios')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'municipios' ? 'border-current' : 'border-transparent'
              }`}
              style={{
                color: activeTab === 'municipios' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                borderColor: activeTab === 'municipios' ? 'var(--color-primary)' : 'transparent',
              }}
            >
              <div className="flex items-center gap-2">
                <BuildingOffice2Icon className="h-5 w-5" />
                Municipios
              </div>
            </button>
            <button
              onClick={() => setActiveTab('zonificaciones')}
              className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'zonificaciones' ? 'border-current' : 'border-transparent'
              }`}
              style={{
                color: activeTab === 'zonificaciones' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                borderColor: activeTab === 'zonificaciones' ? 'var(--color-primary)' : 'transparent',
              }}
            >
              <div className="flex items-center gap-2">
                <MapPinIcon className="h-5 w-5" />
                Zonificaciones
              </div>
            </button>
          </nav>
        </div>

        <div className="p-6">
          {/* Municipios Tab */}
          {activeTab === 'municipios' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                  Municipios ({municipios.length})
                </h3>
                {hasRole(['admin']) && (
                  <button
                    onClick={() => { resetMunicipioForm(); setShowMunicipioModal(true); }}
                    className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold text-white"
                    style={{ backgroundColor: 'var(--color-primary)' }}
                  >
                    <PlusIcon className="h-5 w-5 mr-1" />
                    Nuevo Municipio
                  </button>
                )}
              </div>

              {municipios.length === 0 ? (
                <div className="text-center py-12">
                  <BuildingOffice2Icon className="mx-auto h-12 w-12" style={{ color: 'var(--color-text-secondary)' }} />
                  <h3 className="mt-2 text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                    No hay municipios
                  </h3>
                  <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    Comienza agregando un municipio para cargar zonificaciones.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {municipios.map((mun) => (
                    <div
                      key={mun.id}
                      className="p-4 rounded-lg border transition-all hover:shadow-md"
                      style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)' }}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold" style={{ color: 'var(--color-text)' }}>{mun.nombre}</h4>
                          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>{mun.provincia}</p>
                          {mun.codigo_postal && (
                            <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>
                              CP: {mun.codigo_postal}
                            </p>
                          )}
                        </div>
                        {mun.tiene_api && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                            API
                          </span>
                        )}
                      </div>
                      {hasRole(['admin']) && (
                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() => openEditMunicipio(mun)}
                            className="p-1.5 rounded-md transition-colors"
                            style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
                          >
                            <PencilIcon className="h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
                          </button>
                          <button
                            onClick={() => handleDeleteMunicipio(mun.id)}
                            className="p-1.5 rounded-md transition-colors hover:bg-red-100"
                          >
                            <TrashIcon className="h-4 w-4 text-red-500" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Zonificaciones Tab */}
          {activeTab === 'zonificaciones' && (
            <div>
              <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <div className="flex items-center gap-4">
                  <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                    Zonificaciones ({zonificaciones.length})
                  </h3>
                  <select
                    value={selectedMunicipio || ''}
                    onChange={(e) => setSelectedMunicipio(e.target.value ? parseInt(e.target.value) : null)}
                    className="px-3 py-1.5 rounded-md text-sm"
                    style={{
                      backgroundColor: 'var(--color-background)',
                      border: '1px solid var(--color-border)',
                      color: 'var(--color-text)',
                    }}
                  >
                    <option value="">Todos los municipios</option>
                    {municipios.map((mun) => (
                      <option key={mun.id} value={mun.id}>{mun.nombre}</option>
                    ))}
                  </select>
                </div>
                {hasRole(['admin']) && (
                  <button
                    onClick={openNewZonificacion}
                    className="inline-flex items-center px-3 py-2 rounded-md text-sm font-semibold text-white"
                    style={{ backgroundColor: 'var(--color-primary)' }}
                    disabled={municipios.length === 0}
                  >
                    <PlusIcon className="h-5 w-5 mr-1" />
                    Nueva Zonificación
                  </button>
                )}
              </div>

              {zonificaciones.length === 0 ? (
                <div className="text-center py-12">
                  <MapPinIcon className="mx-auto h-12 w-12" style={{ color: 'var(--color-text-secondary)' }} />
                  <h3 className="mt-2 text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                    No hay zonificaciones
                  </h3>
                  <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    {municipios.length === 0
                      ? 'Primero debes crear un municipio.'
                      : 'Agrega zonificaciones para este municipio.'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y" style={{ borderColor: 'var(--color-border)' }}>
                    <thead>
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase" style={{ color: 'var(--color-text-secondary)' }}>Código</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase" style={{ color: 'var(--color-text-secondary)' }}>Nombre</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase" style={{ color: 'var(--color-text-secondary)' }}>Municipio</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase" style={{ color: 'var(--color-text-secondary)' }}>FOT/FOS</th>
                        <th className="px-4 py-3 text-left text-xs font-medium uppercase" style={{ color: 'var(--color-text-secondary)' }}>Usos</th>
                        <th className="px-4 py-3 text-right text-xs font-medium uppercase" style={{ color: 'var(--color-text-secondary)' }}>Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
                      {zonificaciones.map((zon) => (
                        <tr key={zon.id} className="hover:bg-opacity-50" style={{ backgroundColor: 'transparent' }}>
                          <td className="px-4 py-3">
                            <span className="font-mono font-semibold" style={{ color: 'var(--color-primary)' }}>{zon.codigo}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span style={{ color: 'var(--color-text)' }}>{zon.nombre}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                              {zon.municipio?.nombre || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                              {zon.fot || '-'} / {zon.fos || '-'}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1">
                              {zon.uso_residencial && <span className="px-1.5 py-0.5 text-xs rounded bg-blue-100 text-blue-700">Res</span>}
                              {zon.uso_comercial && <span className="px-1.5 py-0.5 text-xs rounded bg-green-100 text-green-700">Com</span>}
                              {zon.uso_industrial && <span className="px-1.5 py-0.5 text-xs rounded bg-amber-100 text-amber-700">Ind</span>}
                              {zon.uso_mixto && <span className="px-1.5 py-0.5 text-xs rounded bg-purple-100 text-purple-700">Mix</span>}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {hasRole(['admin']) && (
                              <div className="flex justify-end gap-2">
                                <button
                                  onClick={() => openEditZonificacion(zon)}
                                  className="p-1.5 rounded-md transition-colors"
                                  style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
                                >
                                  <PencilIcon className="h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
                                </button>
                                <button
                                  onClick={() => handleDeleteZonificacion(zon.id)}
                                  className="p-1.5 rounded-md transition-colors hover:bg-red-100"
                                >
                                  <TrashIcon className="h-4 w-4 text-red-500" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Municipio Modal */}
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
              <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setShowMunicipioModal(false)} />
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
                  <button onClick={() => setShowMunicipioModal(false)} className="p-2 rounded-lg" style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
                    <XMarkIcon className="h-5 w-5" style={{ color: 'var(--color-text)' }} />
                  </button>
                </div>

                <form onSubmit={handleSaveMunicipio} className="p-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Nombre *</label>
                    <input
                      type="text"
                      required
                      value={municipioForm.nombre}
                      onChange={(e) => setMunicipioForm({ ...municipioForm, nombre: e.target.value })}
                      placeholder="Ej: Vicente López"
                      className="w-full px-3 py-2 rounded-md text-sm"
                      style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Provincia *</label>
                    <select
                      required
                      value={municipioForm.provincia}
                      onChange={(e) => setMunicipioForm({ ...municipioForm, provincia: e.target.value })}
                      className="w-full px-3 py-2 rounded-md text-sm"
                      style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                    >
                      <option value="">Seleccionar...</option>
                      {PROVINCIAS.map((prov) => (
                        <option key={prov} value={prov}>{prov}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Código Postal</label>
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
                      className="w-full px-3 py-2 rounded-md text-sm"
                      style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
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
                      Tiene integración con API externa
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
                        className="w-full px-3 py-2 rounded-md text-sm"
                        style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowMunicipioModal(false)}
                      className="flex-1 py-2 rounded-md text-sm font-medium"
                      style={{ backgroundColor: 'var(--color-sidebar-hover)', color: 'var(--color-text)' }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex-1 py-2 rounded-md text-sm font-medium text-white disabled:opacity-50"
                      style={{ backgroundColor: 'var(--color-primary)' }}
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

      {/* Zonificación Modal */}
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
              <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setShowZonificacionModal(false)} />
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
              <div className="relative w-full max-w-2xl rounded-xl shadow-xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: 'var(--color-card)' }}>
                <div className="sticky top-0 flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-card)' }}>
                  <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                    {editingZonificacion ? 'Editar Zonificación' : 'Nueva Zonificación'}
                  </h3>
                  <button onClick={() => setShowZonificacionModal(false)} className="p-2 rounded-lg" style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
                    <XMarkIcon className="h-5 w-5" style={{ color: 'var(--color-text)' }} />
                  </button>
                </div>

                <form onSubmit={handleSaveZonificacion} className="p-4 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Código *</label>
                      <input
                        type="text"
                        required
                        value={zonificacionForm.codigo}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, codigo: e.target.value })}
                        placeholder="Ej: R2b, C3, U31"
                        className="w-full px-3 py-2 rounded-md text-sm"
                        style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Municipio *</label>
                      <select
                        required
                        value={zonificacionForm.municipio_id}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, municipio_id: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 rounded-md text-sm"
                        style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      >
                        <option value="">Seleccionar...</option>
                        {municipios.map((mun) => (
                          <option key={mun.id} value={mun.id}>{mun.nombre}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Nombre *</label>
                    <input
                      type="text"
                      required
                      value={zonificacionForm.nombre}
                      onChange={(e) => setZonificacionForm({ ...zonificacionForm, nombre: e.target.value })}
                      placeholder="Ej: Residencial de densidad media"
                      className="w-full px-3 py-2 rounded-md text-sm"
                      style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Descripción</label>
                    <textarea
                      rows={2}
                      value={zonificacionForm.descripcion}
                      onChange={(e) => setZonificacionForm({ ...zonificacionForm, descripcion: e.target.value })}
                      className="w-full px-3 py-2 rounded-md text-sm"
                      style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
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
                        className="w-full px-3 py-2 rounded-md text-sm"
                        style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>FOS</label>
                      <input
                        type="text"
                        value={zonificacionForm.fos}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, fos: e.target.value })}
                        placeholder="Ej: 0.6"
                        className="w-full px-3 py-2 rounded-md text-sm"
                        style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Altura máx.</label>
                      <input
                        type="text"
                        value={zonificacionForm.altura_maxima}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, altura_maxima: e.target.value })}
                        placeholder="Ej: 24m"
                        className="w-full px-3 py-2 rounded-md text-sm"
                        style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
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
                        className="w-full px-3 py-2 rounded-md text-sm"
                        style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Retiro fondo</label>
                      <input
                        type="text"
                        value={zonificacionForm.retiro_fondo}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, retiro_fondo: e.target.value })}
                        placeholder="Ej: 4m"
                        className="w-full px-3 py-2 rounded-md text-sm"
                        style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>Retiro lateral</label>
                      <input
                        type="text"
                        value={zonificacionForm.retiro_lateral}
                        onChange={(e) => setZonificacionForm({ ...zonificacionForm, retiro_lateral: e.target.value })}
                        placeholder="Ej: 2m"
                        className="w-full px-3 py-2 rounded-md text-sm"
                        style={{ backgroundColor: 'var(--color-background)', border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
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
                      className="flex-1 py-2 rounded-md text-sm font-medium"
                      style={{ backgroundColor: 'var(--color-sidebar-hover)', color: 'var(--color-text)' }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex-1 py-2 rounded-md text-sm font-medium text-white disabled:opacity-50"
                      style={{ backgroundColor: 'var(--color-primary)' }}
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
    </div>
  );
}
