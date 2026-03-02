import { useState, useEffect } from 'react';
import {
  PencilSquareIcon,
  TrashIcon,
  TruckIcon,
  UserIcon,
  BuildingOfficeIcon,
  PhoneIcon,
  EnvelopeIcon,
} from '@heroicons/react/24/outline';
import { providersAPI } from '../services/api';
import { toast } from 'sonner';
import {
  ABMPage,
  ABMTable,
  ABMTableColumn,
  ABMTableAction,
  ABMCard,
  ABMCardActions,
  ABMSheetFooter,
  ABMInput,
  ABMSelect,
  ABMTextarea,
  ABMDivider,
  ABMBadge,
} from '../components/ui/ABMPage';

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

const INITIAL_FORM = {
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
};

export default function Proveedores() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [providerTypes, setProviderTypes] = useState<ProviderType[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);

  useEffect(() => {
    fetchProviders();
    fetchProviderTypes();
  }, [filterType]);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      const params: Record<string, string> = {};
      if (filterType) params.provider_type = filterType;
      if (search) params.search = search;
      const response = await providersAPI.list(params);
      setProviders(response.data);
    } catch {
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

  // Re-fetch when search changes (debounce-like via useEffect)
  useEffect(() => {
    fetchProviders();
  }, [search, filterType]);

  const resetForm = () => {
    setFormData(INITIAL_FORM);
    setEditingProvider(null);
  };

  const openNew = () => {
    resetForm();
    setSheetOpen(true);
  };

  const handleEdit = (provider: Provider) => {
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
    setSheetOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editingProvider) {
        await providersAPI.update(editingProvider.id, formData);
        toast.success('Proveedor actualizado');
      } else {
        await providersAPI.create(formData);
        toast.success('Proveedor creado');
      }
      setSheetOpen(false);
      resetForm();
      fetchProviders();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al guardar proveedor');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await providersAPI.delete(id);
      toast.success('Proveedor eliminado');
      fetchProviders();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar proveedor');
    }
  };

  const filteredProviders = providers.filter((p) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.email?.toLowerCase().includes(q) ||
      p.company_name?.toLowerCase().includes(q)
    );
  });

  // ── Table columns ──

  const columns: ABMTableColumn<Provider>[] = [
    {
      key: 'name',
      header: 'Nombre',
      sortable: true,
      render: (p) => (
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
          >
            <UserIcon className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-medium truncate">{p.name}</div>
            {p.company_name && (
              <div className="text-xs truncate" style={{ color: 'var(--color-text-secondary)' }}>
                {p.company_name}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'provider_type',
      header: 'Tipo',
      sortable: true,
      render: (p) => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            PROVIDER_TYPE_COLORS[p.provider_type] || PROVIDER_TYPE_COLORS.otro
          }`}
        >
          {PROVIDER_TYPE_LABELS[p.provider_type] || p.provider_type}
        </span>
      ),
    },
    {
      key: 'contact',
      header: 'Contacto',
      sortable: false,
      render: (p) => (
        <div className="space-y-0.5">
          {p.email && (
            <div className="text-sm flex items-center gap-1">
              <EnvelopeIcon className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }} />
              <span className="truncate">{p.email}</span>
            </div>
          )}
          {(p.phone || p.mobile) && (
            <div className="text-xs flex items-center gap-1" style={{ color: 'var(--color-text-secondary)' }}>
              <PhoneIcon className="h-3.5 w-3.5 flex-shrink-0" />
              {p.phone || p.mobile}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'license_number',
      header: 'Matricula',
      sortable: true,
      render: (p) =>
        p.license_number ? (
          <span className="text-sm">{p.license_number}</span>
        ) : (
          <span style={{ color: 'var(--color-text-secondary)', opacity: 0.6 }}>-</span>
        ),
    },
    {
      key: 'is_active',
      header: 'Estado',
      sortable: true,
      sortValue: (p) => (p.is_active ? 1 : 0),
      render: (p) => <ABMBadge active={p.is_active} />,
    },
  ];

  // ── Filter dropdown for type ──

  const typeFilterOptions = [
    { value: '', label: 'Todos los tipos' },
    ...providerTypes.map((t) => ({ value: t.value, label: t.label })),
  ];

  const typeFilter = (
    <ABMSelect
      value={filterType}
      onChange={(e) => setFilterType(e.target.value)}
      options={typeFilterOptions}
    />
  );

  return (
    <ABMPage
      title="Proveedores"
      icon={<TruckIcon className="h-5 w-5" />}
      buttonLabel="Nuevo"
      onAdd={openNew}
      searchPlaceholder="Buscar por nombre, email o empresa..."
      searchValue={search}
      onSearchChange={setSearch}
      loading={loading}
      isEmpty={filteredProviders.length === 0}
      emptyMessage="No hay proveedores registrados"
      defaultViewMode="cards"
      filters={typeFilter}
      /* ── Sheet (SideModal) ── */
      sheetOpen={sheetOpen}
      sheetTitle={editingProvider ? 'Editar Proveedor' : 'Nuevo Proveedor'}
      sheetContent={
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ABMInput
              label="Nombre"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Nombre completo"
            />
            <ABMSelect
              label="Tipo"
              value={formData.provider_type}
              onChange={(e) => setFormData({ ...formData, provider_type: e.target.value })}
              options={providerTypes.map((t) => ({ value: t.value, label: t.label }))}
            />
          </div>

          <ABMInput
            label="Empresa / Estudio"
            value={formData.company_name}
            onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
            placeholder="Razon social o nombre del estudio"
          />

          <ABMDivider title="Contacto" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ABMInput
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="email@ejemplo.com"
            />
            <ABMInput
              label="Telefono"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="Ej: 011-4444-5555"
            />
            <ABMInput
              label="Celular"
              value={formData.mobile}
              onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              placeholder="Ej: 11-2222-3333"
            />
            <ABMInput
              label="CUIT"
              value={formData.cuit}
              onChange={(e) => setFormData({ ...formData, cuit: e.target.value })}
              placeholder="Ej: 20-12345678-9"
            />
          </div>

          <ABMDivider title="Ubicacion" />

          <ABMInput
            label="Direccion"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            placeholder="Calle y numero"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ABMInput
              label="Ciudad"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            />
            <ABMInput
              label="Provincia"
              value={formData.province}
              onChange={(e) => setFormData({ ...formData, province: e.target.value })}
            />
          </div>

          <ABMDivider title="Profesional" />

          <ABMInput
            label="Matricula"
            value={formData.license_number}
            onChange={(e) => setFormData({ ...formData, license_number: e.target.value })}
            placeholder="Numero de matricula profesional"
          />

          <ABMTextarea
            label="Notas"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={3}
            placeholder="Observaciones adicionales..."
          />

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="provider-active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="rounded"
            />
            <label
              htmlFor="provider-active"
              className="text-sm font-medium"
              style={{ color: 'var(--color-text)' }}
            >
              Activo
            </label>
          </div>
        </div>
      }
      sheetFooter={
        <ABMSheetFooter
          onCancel={() => { setSheetOpen(false); resetForm(); }}
          onSave={handleSave}
          saving={saving}
          saveLabel={editingProvider ? 'Guardar Cambios' : 'Crear Proveedor'}
        />
      }
      onSheetClose={() => { setSheetOpen(false); resetForm(); }}
      /* ── Table view ── */
      tableView={
        <ABMTable
          data={filteredProviders}
          columns={columns}
          keyExtractor={(p) => p.id}
          defaultSortKey="name"
          defaultSortDirection="asc"
          actions={(p) => (
            <>
              <ABMTableAction
                icon={<PencilSquareIcon className="h-4 w-4" />}
                onClick={() => handleEdit(p)}
                title="Editar"
              />
              <ABMTableAction
                icon={<TrashIcon className="h-4 w-4" />}
                onClick={() => handleDelete(p.id)}
                title="Eliminar"
                variant="danger"
              />
            </>
          )}
        />
      }
    >
      {/* ── Card view (children = cards grid) ── */}
      {filteredProviders.map((provider, i) => (
        <ABMCard key={provider.id} index={i}>
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
              >
                <UserIcon className="h-5 w-5" style={{ color: 'var(--color-primary)' }} />
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-sm truncate" style={{ color: 'var(--color-text)' }}>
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
            <ABMCardActions
              onEdit={() => handleEdit(provider)}
              onDelete={() => handleDelete(provider.id)}
            />
          </div>

          {provider.company_name && (
            <div className="flex items-center gap-2 mb-2">
              <BuildingOfficeIcon className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }} />
              <span className="text-sm truncate" style={{ color: 'var(--color-text)' }}>
                {provider.company_name}
              </span>
            </div>
          )}

          {provider.email && (
            <div className="flex items-center gap-2 mb-2">
              <EnvelopeIcon className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }} />
              <span className="text-sm truncate" style={{ color: 'var(--color-text-secondary)' }}>
                {provider.email}
              </span>
            </div>
          )}

          {(provider.phone || provider.mobile) && (
            <div className="flex items-center gap-2">
              <PhoneIcon className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }} />
              <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                {provider.phone || provider.mobile}
              </span>
            </div>
          )}

          {provider.license_number && (
            <div className="mt-2 pt-2 border-t" style={{ borderColor: 'var(--color-border)' }}>
              <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                Matricula: {provider.license_number}
              </span>
            </div>
          )}

          {!provider.is_active && (
            <div className="mt-2">
              <ABMBadge active={false} />
            </div>
          )}
        </ABMCard>
      ))}
    </ABMPage>
  );
}
