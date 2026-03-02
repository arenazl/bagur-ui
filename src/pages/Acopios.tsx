import { useEffect, useState } from 'react';
import {
  CubeIcon,
  PencilSquareIcon,
  TrashIcon,
  BeakerIcon,
} from '@heroicons/react/24/outline';
import { toast } from 'sonner';
import { stockAPI, projectsAPI, providersAPI } from '../services/api';
import type { StockEntry, Project } from '../types';
import { MATERIAL_CATEGORIES, UNITS_OF_MEASURE } from '../types';
import {
  ABMPage,
  ABMTable,
  ABMTableColumn,
  ABMTableAction,
  ABMSheetFooter,
  ABMInput,
  ABMSelect,
  ABMTextarea,
} from '../components/ui/ABMPage';
import { useTheme } from '../contexts/ThemeContext';

interface StockStats {
  total_invested: number;
  stock_value: number;
  active_items: number;
  low_stock_alerts: number;
}

interface Supplier {
  id: number;
  name: string;
  [key: string]: any;
}

const CURRENCY_OPTIONS = [
  { value: 'ARS', label: 'ARS' },
  { value: 'USD', label: 'USD' },
];

const formatCurrency = (value: number, currency?: string) => {
  const prefix = currency === 'USD' ? 'US$' : '$';
  return `${prefix}${value.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

export default function Acopios() {
  const { config } = useTheme();
  const [entries, setEntries] = useState<StockEntry[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState<StockStats>({
    total_invested: 0,
    stock_value: 0,
    active_items: 0,
    low_stock_alerts: 0,
  });

  const [form, setForm] = useState({
    project_id: '',
    material_name: '',
    material_category: '',
    unit_of_measure: '',
    quantity_purchased: '',
    unit_price: '',
    currency: 'ARS',
    purchase_date: '',
    supplier_id: '',
    invoice_number: '',
    storage_location: '',
    notes: '',
  });

  useEffect(() => {
    loadEntries();
    loadStats();
    loadProjects();
    loadSuppliers();
  }, []);

  useEffect(() => {
    loadEntries();
  }, [projectFilter, categoryFilter]);

  const loadEntries = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (projectFilter) params.project_id = parseInt(projectFilter);
      if (categoryFilter) params.material_category = categoryFilter;
      const res = await stockAPI.list(params);
      setEntries(res.data);
    } catch (error) {
      console.error('Error loading stock entries:', error);
      toast.error('Error al cargar acopios');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const params: any = {};
      if (projectFilter) params.project_id = parseInt(projectFilter);
      const res = await stockAPI.stats(params);
      setStats(res.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadProjects = async () => {
    try {
      const res = await projectsAPI.list();
      setProjects(res.data);
    } catch {}
  };

  const loadSuppliers = async () => {
    try {
      const res = await providersAPI.list();
      setSuppliers(res.data);
    } catch {}
  };

  const resetForm = () => {
    setForm({
      project_id: '',
      material_name: '',
      material_category: '',
      unit_of_measure: '',
      quantity_purchased: '',
      unit_price: '',
      currency: 'ARS',
      purchase_date: '',
      supplier_id: '',
      invoice_number: '',
      storage_location: '',
      notes: '',
    });
    setEditingId(null);
  };

  const openNew = () => {
    resetForm();
    setSheetOpen(true);
  };

  const handleEdit = (entry: StockEntry) => {
    setEditingId(entry.id);
    setForm({
      project_id: String(entry.project_id),
      material_name: entry.material_name,
      material_category: entry.material_category,
      unit_of_measure: entry.unit_of_measure,
      quantity_purchased: String(entry.quantity_purchased),
      unit_price: String(entry.unit_price),
      currency: entry.currency || 'ARS',
      purchase_date: entry.purchase_date || '',
      supplier_id: entry.supplier_id ? String(entry.supplier_id) : '',
      invoice_number: entry.invoice_number || '',
      storage_location: entry.storage_location || '',
      notes: entry.notes || '',
    });
    setSheetOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data: any = {
        project_id: parseInt(form.project_id),
        material_name: form.material_name,
        material_category: form.material_category,
        unit_of_measure: form.unit_of_measure,
        quantity_purchased: parseFloat(form.quantity_purchased),
        unit_price: parseFloat(form.unit_price),
        currency: form.currency,
        purchase_date: form.purchase_date || undefined,
        supplier_id: form.supplier_id ? parseInt(form.supplier_id) : undefined,
        invoice_number: form.invoice_number || undefined,
        storage_location: form.storage_location || undefined,
        notes: form.notes || undefined,
      };

      if (editingId) {
        await stockAPI.update(editingId, data);
        toast.success('Acopio actualizado');
      } else {
        await stockAPI.create(data);
        toast.success('Acopio registrado');
      }
      setSheetOpen(false);
      resetForm();
      loadEntries();
      loadStats();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await stockAPI.delete(id);
      toast.success('Acopio eliminado');
      loadEntries();
      loadStats();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar');
    }
  };

  const handleConsume = async (entry: StockEntry) => {
    const qty = window.prompt(
      `Consumir stock de "${entry.material_name}"\nDisponible: ${entry.quantity_remaining} ${entry.unit_of_measure}\n\nCantidad a consumir:`
    );
    if (!qty) return;

    const quantity = parseFloat(qty);
    if (isNaN(quantity) || quantity <= 0) {
      toast.error('Cantidad invalida');
      return;
    }
    if (quantity > entry.quantity_remaining) {
      toast.error('La cantidad excede el stock disponible');
      return;
    }

    try {
      await stockAPI.consume(entry.id, {
        quantity,
        consumption_date: new Date().toISOString().split('T')[0],
      });
      toast.success(`Se consumieron ${quantity} ${entry.unit_of_measure} de ${entry.material_name}`);
      loadEntries();
      loadStats();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al registrar consumo');
    }
  };

  const filtered = entries.filter((e) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (e.material_name || '').toLowerCase().includes(q) ||
      (e.project_name || '').toLowerCase().includes(q) ||
      (e.supplier_name || '').toLowerCase().includes(q) ||
      (e.material_category || '').toLowerCase().includes(q) ||
      (e.invoice_number || '').toLowerCase().includes(q)
    );
  });

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      cemento: 'bg-gray-100 text-gray-800',
      hierro: 'bg-red-100 text-red-800',
      aberturas: 'bg-blue-100 text-blue-800',
      sanitarios: 'bg-cyan-100 text-cyan-800',
      electricos: 'bg-amber-100 text-amber-800',
      pisos: 'bg-orange-100 text-orange-800',
      pintura: 'bg-purple-100 text-purple-800',
      aislacion: 'bg-green-100 text-green-800',
      otros: 'bg-slate-100 text-slate-800',
    };
    const label = MATERIAL_CATEGORIES.find((c) => c.value === category)?.label || category;
    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors[category] || 'bg-gray-100 text-gray-800'}`}
      >
        {label}
      </span>
    );
  };

  const getStockPercentage = (remaining: number, purchased: number) => {
    if (purchased === 0) return 0;
    return Math.round((remaining / purchased) * 100);
  };

  const getStockBarColor = (pct: number) => {
    if (pct > 50) return config.success;
    if (pct > 20) return config.warning;
    return config.danger || '#ef4444';
  };

  const columns: ABMTableColumn<StockEntry>[] = [
    {
      key: 'material_name',
      header: 'Material',
      sortable: true,
      render: (e) => (
        <div className="min-w-0">
          <div className="text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>
            {e.material_name}
          </div>
          <div className="mt-0.5">{getCategoryBadge(e.material_category)}</div>
        </div>
      ),
    },
    {
      key: 'project_name',
      header: 'Proyecto',
      sortable: true,
      render: (e) => (
        <span className="text-sm" style={{ color: 'var(--color-text)' }}>
          {e.project_name || '-'}
        </span>
      ),
    },
    {
      key: 'quantity_remaining',
      header: 'Stock',
      sortable: true,
      render: (e) => {
        const pct = getStockPercentage(e.quantity_remaining, e.quantity_purchased);
        const unitLabel = UNITS_OF_MEASURE.find((u) => u.value === e.unit_of_measure)?.label || e.unit_of_measure;
        return (
          <div className="min-w-0" style={{ minWidth: '120px' }}>
            <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
              {e.quantity_remaining} / {e.quantity_purchased} {unitLabel}
            </div>
            <div
              className="mt-1 h-1.5 w-full rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--color-border)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${pct}%`,
                  backgroundColor: getStockBarColor(pct),
                }}
              />
            </div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
              {pct}% disponible
            </div>
          </div>
        );
      },
    },
    {
      key: 'unit_price',
      header: 'Precio Unit.',
      sortable: true,
      render: (e) => (
        <span className="text-sm tabular-nums" style={{ color: 'var(--color-text)' }}>
          {formatCurrency(e.unit_price, e.currency)}
        </span>
      ),
    },
    {
      key: 'total_price',
      header: 'Total',
      sortable: true,
      render: (e) => (
        <span className="text-sm font-medium tabular-nums" style={{ color: 'var(--color-text)' }}>
          {formatCurrency(e.total_price, e.currency)}
        </span>
      ),
    },
    {
      key: 'supplier_name',
      header: 'Proveedor',
      sortable: true,
      render: (e) => (
        <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          {e.supplier_name || '-'}
        </span>
      ),
    },
  ];

  const STAT_CARDS = [
    {
      label: 'Total Invertido',
      value: formatCurrency(stats.total_invested),
      accent: config.primary,
    },
    {
      label: 'Valor en Stock',
      value: formatCurrency(stats.stock_value),
      accent: config.success,
    },
    {
      label: 'Items Activos',
      value: String(stats.active_items),
      accent: config.warning,
    },
    {
      label: 'Alertas Stock Bajo',
      value: String(stats.low_stock_alerts),
      accent: config.danger || '#ef4444',
    },
  ];

  const statsContent = (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
      {STAT_CARDS.map((card) => (
        <div
          key={card.label}
          className="rounded-xl p-4 transition-all duration-200"
          style={{
            backgroundColor: 'var(--color-card)',
            border: '1px solid var(--color-border)',
            borderLeftWidth: '4px',
            borderLeftColor: card.accent,
          }}
        >
          <p className="text-xs font-medium truncate" style={{ color: 'var(--color-text-secondary)' }}>
            {card.label}
          </p>
          <p className="text-xl font-bold mt-1" style={{ color: 'var(--color-text)' }}>
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );

  const projectFilterSelect = (
    <select
      className="h-9 rounded-lg px-3 text-sm transition-all duration-200 outline-none"
      style={{
        backgroundColor: 'var(--color-card)',
        border: '1px solid var(--color-border)',
        color: 'var(--color-text)',
      }}
      value={projectFilter}
      onChange={(e) => setProjectFilter(e.target.value)}
    >
      <option value="">Todos los proyectos</option>
      {projects.map((p) => (
        <option key={p.id} value={String(p.id)}>
          {p.name}
        </option>
      ))}
    </select>
  );

  const categoryFilterSelect = (
    <select
      className="h-9 rounded-lg px-3 text-sm transition-all duration-200 outline-none"
      style={{
        backgroundColor: 'var(--color-card)',
        border: '1px solid var(--color-border)',
        color: 'var(--color-text)',
      }}
      value={categoryFilter}
      onChange={(e) => setCategoryFilter(e.target.value)}
    >
      <option value="">Todas las categorias</option>
      {MATERIAL_CATEGORIES.map((c) => (
        <option key={c.value} value={c.value}>
          {c.label}
        </option>
      ))}
    </select>
  );

  return (
    <ABMPage
      title="Acopios"
      icon={<CubeIcon className="h-5 w-5" />}
      topContent={statsContent}
      buttonLabel="Nuevo Acopio"
      onAdd={openNew}
      searchPlaceholder="Buscar por material, proyecto, proveedor..."
      searchValue={search}
      onSearchChange={setSearch}
      filters={
        <div className="flex items-center gap-2">
          {projectFilterSelect}
          {categoryFilterSelect}
        </div>
      }
      loading={loading}
      isEmpty={filtered.length === 0}
      emptyMessage="No hay acopios registrados"
      defaultViewMode="table"
      sheetOpen={sheetOpen}
      sheetTitle={editingId ? 'Editar Acopio' : 'Nuevo Acopio'}
      sheetDescription="Registro de materiales y stock"
      sheetContent={
        <div className="space-y-4">
          <ABMSelect
            label="Proyecto"
            value={form.project_id}
            onChange={(e) => setForm({ ...form, project_id: e.target.value })}
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
            required
          />
          <ABMInput
            label="Material"
            value={form.material_name}
            onChange={(e) => setForm({ ...form, material_name: e.target.value })}
            placeholder="Nombre del material"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <ABMSelect
              label="Categoria"
              value={form.material_category}
              onChange={(e) => setForm({ ...form, material_category: e.target.value })}
              options={MATERIAL_CATEGORIES}
              required
            />
            <ABMSelect
              label="Unidad de Medida"
              value={form.unit_of_measure}
              onChange={(e) => setForm({ ...form, unit_of_measure: e.target.value })}
              options={UNITS_OF_MEASURE}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <ABMInput
              label="Cantidad Comprada"
              type="number"
              value={form.quantity_purchased}
              onChange={(e) => setForm({ ...form, quantity_purchased: e.target.value })}
              placeholder="0"
              required
            />
            <ABMInput
              label="Precio Unitario"
              type="number"
              value={form.unit_price}
              onChange={(e) => setForm({ ...form, unit_price: e.target.value })}
              placeholder="0.00"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <ABMSelect
              label="Moneda"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              options={CURRENCY_OPTIONS}
            />
            <ABMInput
              label="Fecha de Compra"
              type="date"
              value={form.purchase_date}
              onChange={(e) => setForm({ ...form, purchase_date: e.target.value })}
            />
          </div>
          <ABMSelect
            label="Proveedor"
            value={form.supplier_id}
            onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}
            options={suppliers.map((s) => ({ value: s.id, label: s.name }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <ABMInput
              label="N. Factura"
              value={form.invoice_number}
              onChange={(e) => setForm({ ...form, invoice_number: e.target.value })}
              placeholder="Ej: A-0001-00012345"
            />
            <ABMInput
              label="Ubicacion de Almacenamiento"
              value={form.storage_location}
              onChange={(e) => setForm({ ...form, storage_location: e.target.value })}
              placeholder="Ej: Deposito 2, Sector B"
            />
          </div>
          <ABMTextarea
            label="Notas"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Observaciones adicionales..."
          />
        </div>
      }
      sheetFooter={
        <ABMSheetFooter
          onCancel={() => {
            setSheetOpen(false);
            resetForm();
          }}
          onSave={handleSave}
          saving={saving}
          saveLabel={editingId ? 'Actualizar' : 'Registrar'}
        />
      }
      onSheetClose={() => {
        setSheetOpen(false);
        resetForm();
      }}
      tableView={
        <ABMTable
          data={filtered}
          columns={columns}
          keyExtractor={(e) => e.id}
          defaultSortKey="material_name"
          defaultSortDirection="asc"
          onRowClick={handleEdit}
          actions={(e) => (
            <>
              <ABMTableAction
                icon={<PencilSquareIcon className="h-4 w-4" />}
                onClick={() => handleEdit(e)}
                title="Editar"
              />
              <ABMTableAction
                icon={<BeakerIcon className="h-4 w-4" />}
                onClick={() => handleConsume(e)}
                title="Consumir"
              />
              <ABMTableAction
                icon={<TrashIcon className="h-4 w-4" />}
                onClick={() => handleDelete(e.id)}
                title="Eliminar"
                variant="danger"
              />
            </>
          )}
        />
      }
    >
      <div />
    </ABMPage>
  );
}
