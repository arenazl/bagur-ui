import { useState, useEffect } from 'react';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
  TruckIcon,
  UserIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  EnvelopeIcon,
} from '@heroicons/react/24/outline';
import { providersAPI } from '../services/api';
import { toast } from 'sonner';

interface Provider {
  id: number;
  name: string;
  provider_type: string;
  email?: string;
  phone?: string;
  mobile?: string;
  address?: string;
  city?: string;
  province: string;
  license_number?: string;
  cuit?: string;
  company_name?: string;
  notes?: string;
  is_active: boolean;
  created_at: string;
}

interface ProviderType {
  value: string;
  label: string;
}

const PROVIDER_TYPE_LABELS: Record<string, string> = {
  arquitecto: 'Arquitecto',
  estudio_arquitectura: 'Estudio de Arquitectura',
  contratista: 'Contratista',
  director_obra: 'Director de Obra',
  consultor: 'Consultor',
  escribano: 'Escribano',
  ingeniero: 'Ingeniero',
  agrimensor: 'Agrimensor',
  otro: 'Otro',
};

const PROVIDER_TYPE_COLORS: Record<string, string> = {
  arquitecto: 'bg-blue-100 text-blue-800',
  estudio_arquitectura: 'bg-purple-100 text-purple-800',
  contratista: 'bg-amber-100 text-amber-800',
  director_obra: 'bg-green-100 text-green-800',
  consultor: 'bg-cyan-100 text-cyan-800',
  escribano: 'bg-pink-100 text-pink-800',
  ingeniero: 'bg-indigo-100 text-indigo-800',
  agrimensor: 'bg-teal-100 text-teal-800',
  otro: 'bg-gray-100 text-gray-800',
};

export default function Proveedores() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [providerTypes, setProviderTypes] = useState<ProviderType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    provider_type: 'arquitecto',
    email: '',
    phone: '',
    mobile: '',
    address: '',
    city: '',
    province: 'Buenos Aires',
    license_number: '',
    cuit: '',
    company_name: '',
    notes: '',
    is_active: true,
  });

  useEffect(() => {
    fetchProviders();
    fetchProviderTypes();
  }, [filterType]);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (filterType) params.provider_type = filterType;
      if (searchTerm) params.search = searchTerm;
      const response = await providersAPI.list(params);
      setProviders(response.data);
    } catch (error) {
      toast.error('Error al cargar proveedores');
    } finally {
      setLoading(false);
    }
  };

  const fetchProviderTypes = async () => {
    try {
      const response = await providersAPI.types();
      setProviderTypes(response.data);
    } catch (error) {
      console.error('Error fetching provider types:', error);
    }
  };

  const handleSearch = () => {
    fetchProviders();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const openModal = (provider?: Provider) => {
    if (provider) {
      setEditingProvider(provider);
      setFormData({
        name: provider.name,
        provider_type: provider.provider_type,
        email: provider.email || '',
        phone: provider.phone || '',
        mobile: provider.mobile || '',
        address: provider.address || '',
        city: provider.city || '',
        province: provider.province || 'Buenos Aires',
        license_number: provider.license_number || '',
        cuit: provider.cuit || '',
        company_name: provider.company_name || '',
        notes: provider.notes || '',
        is_active: provider.is_active,
      });
    } else {
      setEditingProvider(null);
      setFormData({
        name: '',
        provider_type: 'arquitecto',
        email: '',
        phone: '',
        mobile: '',
        address: '',
        city: '',
        province: 'Buenos Aires',
        license_number: '',
        cuit: '',
        company_name: '',
        notes: '',
        is_active: true,
      });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProvider(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProvider) {
        await providersAPI.update(editingProvider.id, formData);
        toast.success('Proveedor actualizado');
      } else {
        await providersAPI.create(formData);
        toast.success('Proveedor creado');
      }
      closeModal();
      fetchProviders();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al guardar proveedor');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este proveedor?')) return;
    try {
      await providersAPI.delete(id);
      toast.success('Proveedor eliminado');
      fetchProviders();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar proveedor');
    }
  };

  const filteredProviders = providers.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.company_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
            Proveedores
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Gestiona arquitectos, contratistas, estudios y demás proveedores
          </p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-white font-semibold transition-all hover:shadow-lg hover:scale-105"
          style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, #8B5CF6 100%)',
            boxShadow: '0 4px 14px rgba(139, 92, 246, 0.25)'
          }}
        >
          <PlusIcon className="h-5 w-5" />
          Nuevo
        </button>
      </div>

      {/* Filters */}
      <div
        className="p-4 rounded-xl border"
        style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}
      >
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon
              className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5"
              style={{ color: 'var(--color-text-secondary)' }}
            />
            <input
              type="text"
              placeholder="Buscar por nombre, email o empresa..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full pl-10 pr-4 py-2 rounded-lg border"
              style={{
                backgroundColor: 'var(--color-background)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2 rounded-lg border"
            style={{
              backgroundColor: 'var(--color-background)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text)',
            }}
          >
            <option value="">Todos los tipos</option>
            {providerTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          <button
            onClick={handleSearch}
            className="px-4 py-2 rounded-lg font-medium text-white"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            Buscar
          </button>
        </div>
      </div>

      {/* Providers Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div
            className="animate-spin rounded-full h-8 w-8 border-2 border-t-transparent"
            style={{ borderColor: 'var(--color-primary)' }}
          />
        </div>
      ) : filteredProviders.length === 0 ? (
        <div
          className="text-center py-12 rounded-xl border"
          style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}
        >
          <TruckIcon className="mx-auto h-12 w-12" style={{ color: 'var(--color-text-secondary)' }} />
          <h3 className="mt-4 text-lg font-medium" style={{ color: 'var(--color-text)' }}>
            No hay proveedores
          </h3>
          <p className="mt-2" style={{ color: 'var(--color-text-secondary)' }}>
            Comienza agregando tu primer proveedor
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProviders.map((provider) => (
            <div
              key={provider.id}
              className="p-4 rounded-xl border transition-all hover:shadow-md"
              style={{ backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)' }}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
                  >
                    <UserIcon className="h-5 w-5" style={{ color: 'var(--color-primary)' }} />
                  </div>
                  <div>
                    <h3 className="font-semibold" style={{ color: 'var(--color-text)' }}>
                      {provider.name}
                    </h3>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        PROVIDER_TYPE_COLORS[provider.provider_type] || PROVIDER_TYPE_COLORS.otro
                      }`}
                    >
                      {PROVIDER_TYPE_LABELS[provider.provider_type] || provider.provider_type}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openModal(provider)}
                    className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                    title="Editar"
                  >
                    <PencilSquareIcon className="h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
                  </button>
                  <button
                    onClick={() => handleDelete(provider.id)}
                    className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                    title="Eliminar"
                  >
                    <TrashIcon className="h-4 w-4 text-red-500" />
                  </button>
                </div>
              </div>

              {provider.company_name && (
                <div className="flex items-center gap-2 mb-2">
                  <BuildingOfficeIcon className="h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
                  <span className="text-sm" style={{ color: 'var(--color-text)' }}>
                    {provider.company_name}
                  </span>
                </div>
              )}

              {provider.email && (
                <div className="flex items-center gap-2 mb-2">
                  <EnvelopeIcon className="h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
                  <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    {provider.email}
                  </span>
                </div>
              )}

              {(provider.phone || provider.mobile) && (
                <div className="flex items-center gap-2">
                  <PhoneIcon className="h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
                  <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    {provider.phone || provider.mobile}
                  </span>
                </div>
              )}

              {provider.license_number && (
                <div className="mt-2 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
                  <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    Matrícula: {provider.license_number}
                  </span>
                </div>
              )}

              {!provider.is_active && (
                <div className="mt-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                    Inactivo
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50" onClick={closeModal} />
            <div
              className="relative w-full max-w-2xl rounded-2xl shadow-xl p-6"
              style={{ backgroundColor: 'var(--color-card)' }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>
                  {editingProvider ? 'Editar Proveedor' : 'Nuevo Proveedor'}
                </h2>
                <button onClick={closeModal} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  <XMarkIcon className="h-5 w-5" style={{ color: 'var(--color-text-secondary)' }} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Nombre *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Tipo *
                    </label>
                    <select
                      required
                      value={formData.provider_type}
                      onChange={(e) => setFormData({ ...formData, provider_type: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    >
                      {providerTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Empresa/Estudio
                    </label>
                    <input
                      type="text"
                      value={formData.company_name}
                      onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Email
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Teléfono
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Celular
                    </label>
                    <input
                      type="text"
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Matrícula
                    </label>
                    <input
                      type="text"
                      value={formData.license_number}
                      onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      CUIT
                    </label>
                    <input
                      type="text"
                      value={formData.cuit}
                      onChange={(e) => setFormData({ ...formData, cuit: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Dirección
                    </label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Ciudad
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Provincia
                    </label>
                    <input
                      type="text"
                      value={formData.province}
                      onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                      Notas
                    </label>
                    <textarea
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 rounded-lg border resize-none"
                      style={{
                        backgroundColor: 'var(--color-background)',
                        borderColor: 'var(--color-border)',
                        color: 'var(--color-text)',
                      }}
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.is_active}
                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                        className="rounded"
                      />
                      <span className="text-sm" style={{ color: 'var(--color-text)' }}>
                        Activo
                      </span>
                    </label>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-4 py-2 rounded-lg font-medium"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg font-medium text-white"
                    style={{ backgroundColor: 'var(--color-primary)' }}
                  >
                    {editingProvider ? 'Guardar Cambios' : 'Crear Proveedor'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
