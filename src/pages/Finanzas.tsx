import { useEffect, useState } from 'react';
import {
  BanknotesIcon,
  PencilSquareIcon,
  TrashIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { toast } from 'sonner';
import { budgetAPI, projectsAPI } from '../services/api';
import type { BudgetItem, Project } from '../types';
import { BUDGET_CATEGORIES, BUDGET_STATUS } from '../types';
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

interface BudgetSummary {
  total_estimated: number;
  total_actual: number;
  deviation_pct: number;
  by_category: Record<string, { estimated: number; actual: number; deviation_pct: number }>;
}

export default function Finanzas() {
  const [items, setItems] = useState<BudgetItem[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProject, setSelectedProject] = useState<number | ''>('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    project_id: '',
    category: 'materiales',
    description: '',
    estimated_amount: '',
    actual_amount: '0',
    currency: 'ARS',
    status: 'presupuestado',
    invoice_number: '',
    invoice_date: '',
    notes: '',
  });

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    loadItems();
    if (selectedProject) loadSummary();
    else setSummary(null);
  }, [selectedProject]);

  const loadProjects = async () => {
    try {
      const res = await projectsAPI.list();
      setProjects(res.data);
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const loadItems = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (selectedProject) params.project_id = selectedProject;
      if (categoryFilter) params.category = categoryFilter;
      const res = await budgetAPI.list(params);
      setItems(res.data);
    } catch (error) {
      console.error('Error loading budget items:', error);
      toast.error('Error al cargar presupuesto');
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async () => {
    if (!selectedProject) return;
    try {
      const res = await budgetAPI.summary(Number(selectedProject));
      setSummary(res.data);
    } catch (error) {
      console.error('Error loading summary:', error);
    }
  };

  const resetForm = () => {
    setForm({
      project_id: selectedProject ? String(selectedProject) : '',
      category: 'materiales',
      description: '',
      estimated_amount: '',
      actual_amount: '0',
      currency: 'ARS',
      status: 'presupuestado',
      invoice_number: '',
      invoice_date: '',
      notes: '',
    });
    setEditingId(null);
  };

  const openNew = () => {
    resetForm();
    setSheetOpen(true);
  };

  const handleEdit = (item: BudgetItem) => {
    setEditingId(item.id);
    setForm({
      project_id: String(item.project_id),
      category: item.category,
      description: item.description,
      estimated_amount: String(item.estimated_amount),
      actual_amount: String(item.actual_amount),
      currency: item.currency,
      status: item.status,
      invoice_number: item.invoice_number || '',
      invoice_date: item.invoice_date || '',
      notes: item.notes || '',
    });
    setSheetOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data: any = {
        project_id: parseInt(form.project_id),
        category: form.category,
        description: form.description,
        estimated_amount: parseFloat(form.estimated_amount),
        actual_amount: parseFloat(form.actual_amount || '0'),
        currency: form.currency,
        status: form.status,
        invoice_number: form.invoice_number || undefined,
        invoice_date: form.invoice_date || undefined,
        notes: form.notes || undefined,
      };

      if (editingId) {
        await budgetAPI.update(editingId, data);
        toast.success('Item actualizado');
      } else {
        await budgetAPI.create(data);
        toast.success('Item creado');
      }
      setSheetOpen(false);
      resetForm();
      loadItems();
      if (selectedProject) loadSummary();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await budgetAPI.delete(id);
      toast.success('Item eliminado');
      loadItems();
      if (selectedProject) loadSummary();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar');
    }
  };

  const filtered = items.filter((item) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.project_name || '').toLowerCase().includes(q) ||
      (item.invoice_number || '').toLowerCase().includes(q)
    );
  });

  const getCategoryLabel = (cat: string) => BUDGET_CATEGORIES.find(c => c.value === cat)?.label || cat;
  const getStatusLabel = (s: string) => BUDGET_STATUS.find(st => st.value === s)?.label || s;

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      presupuestado: 'bg-blue-100 text-blue-800',
      comprometido: 'bg-yellow-100 text-yellow-800',
      pagado: 'bg-green-100 text-green-800',
    };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
        {getStatusLabel(status)}
      </span>
    );
  };

  const columns: ABMTableColumn<BudgetItem>[] = [
    {
      key: 'description',
      header: 'Descripcion',
      sortable: true,
      render: (item) => (
        <div>
          <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{item.description}</div>
          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{item.project_name || '-'}</div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Categoria',
      sortable: true,
      render: (item) => (
        <span className="text-sm" style={{ color: 'var(--color-text)' }}>{getCategoryLabel(item.category)}</span>
      ),
    },
    {
      key: 'estimated_amount',
      header: 'Presupuestado',
      sortable: true,
      render: (item) => (
        <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
          {item.currency} ${Number(item.estimated_amount).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'actual_amount',
      header: 'Real',
      sortable: true,
      render: (item) => {
        const deviation = Number(item.estimated_amount) > 0
          ? ((Number(item.actual_amount) - Number(item.estimated_amount)) / Number(item.estimated_amount) * 100)
          : 0;
        return (
          <div>
            <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
              {item.currency} ${Number(item.actual_amount).toLocaleString()}
            </span>
            {Number(item.actual_amount) > 0 && (
              <span className={`ml-2 text-xs ${deviation > 0 ? 'text-red-500' : 'text-green-500'}`}>
                {deviation > 0 ? '+' : ''}{deviation.toFixed(1)}%
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      render: (item) => getStatusBadge(item.status),
    },
  ];

  // Stats cards
  const totalEstimated = summary?.total_estimated || items.reduce((s, i) => s + Number(i.estimated_amount), 0);
  const totalActual = summary?.total_actual || items.reduce((s, i) => s + Number(i.actual_amount), 0);
  const deviationPct = totalEstimated > 0 ? ((totalActual - totalEstimated) / totalEstimated * 100) : 0;

  const statsContent = (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-4">
      <div className="rounded-xl p-5 transition-all duration-200" style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}>
        <div className="flex items-center">
          <div className="flex-shrink-0 rounded-lg bg-blue-100 p-3">
            <BanknotesIcon className="h-6 w-6 text-blue-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Presupuesto Total</p>
            <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
              ${totalEstimated >= 1000000 ? `${(totalEstimated / 1000000).toFixed(1)}M` : totalEstimated.toLocaleString()}
            </p>
          </div>
        </div>
      </div>
      <div className="rounded-xl p-5 transition-all duration-200" style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}>
        <div className="flex items-center">
          <div className="flex-shrink-0 rounded-lg bg-green-100 p-3">
            <ChartBarIcon className="h-6 w-6 text-green-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Gasto Real</p>
            <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
              ${totalActual >= 1000000 ? `${(totalActual / 1000000).toFixed(1)}M` : totalActual.toLocaleString()}
            </p>
          </div>
        </div>
      </div>
      <div className="rounded-xl p-5 transition-all duration-200" style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}>
        <div className="flex items-center">
          <div className={`flex-shrink-0 rounded-lg p-3 ${deviationPct > 0 ? 'bg-red-100' : 'bg-emerald-100'}`}>
            <ExclamationTriangleIcon className={`h-6 w-6 ${deviationPct > 0 ? 'text-red-600' : 'text-emerald-600'}`} />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Desvio</p>
            <p className={`text-2xl font-bold ${deviationPct > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
              {deviationPct > 0 ? '+' : ''}{deviationPct.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  // Project selector + category filter as secondary filters
  const secondaryFilters = (
    <div className="flex flex-wrap gap-4 items-end">
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Proyecto</label>
        <select
          value={selectedProject}
          onChange={(e) => setSelectedProject(e.target.value ? Number(e.target.value) : '')}
          className="px-3 py-1.5 rounded-lg text-sm border focus:outline-none"
          style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
        >
          <option value="">Todos los proyectos</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Categoria</label>
        <select
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); }}
          className="px-3 py-1.5 rounded-lg text-sm border focus:outline-none"
          style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
        >
          <option value="">Todas</option>
          {BUDGET_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <ABMPage
      title="Finanzas"
      icon={<BanknotesIcon className="h-5 w-5" />}
      topContent={statsContent}
      buttonLabel="Nuevo Item"
      onAdd={openNew}
      searchPlaceholder="Buscar por descripcion, categoria..."
      searchValue={search}
      onSearchChange={setSearch}
      loading={loading}
      isEmpty={filtered.length === 0}
      emptyMessage="No hay items de presupuesto"
      defaultViewMode="table"
      secondaryFilters={secondaryFilters}
      sheetOpen={sheetOpen}
      sheetTitle={editingId ? 'Editar Item' : 'Nuevo Item de Presupuesto'}
      sheetDescription="Gestion de costos y gastos"
      sheetContent={
        <div className="space-y-4">
          <ABMSelect
            label="Proyecto"
            value={form.project_id}
            onChange={(e) => setForm({ ...form, project_id: e.target.value })}
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
            required
          />
          <ABMSelect
            label="Categoria"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            options={BUDGET_CATEGORIES}
          />
          <ABMInput
            label="Descripcion"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Ej: Cemento Portland x 50 bolsas"
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <ABMInput
              label="Monto Presupuestado"
              type="number"
              step="0.01"
              value={form.estimated_amount}
              onChange={(e) => setForm({ ...form, estimated_amount: e.target.value })}
              required
            />
            <ABMInput
              label="Monto Real"
              type="number"
              step="0.01"
              value={form.actual_amount}
              onChange={(e) => setForm({ ...form, actual_amount: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <ABMSelect
              label="Moneda"
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              options={[{ value: 'ARS', label: 'ARS' }, { value: 'USD', label: 'USD' }]}
            />
            <ABMSelect
              label="Estado"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={BUDGET_STATUS}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <ABMInput
              label="Nro. Factura"
              value={form.invoice_number}
              onChange={(e) => setForm({ ...form, invoice_number: e.target.value })}
              placeholder="Opcional"
            />
            <ABMInput
              label="Fecha Factura"
              type="date"
              value={form.invoice_date}
              onChange={(e) => setForm({ ...form, invoice_date: e.target.value })}
            />
          </div>
          <ABMTextarea
            label="Notas"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Observaciones..."
          />
        </div>
      }
      sheetFooter={
        <ABMSheetFooter
          onCancel={() => { setSheetOpen(false); resetForm(); }}
          onSave={handleSave}
          saving={saving}
          saveLabel={editingId ? 'Actualizar' : 'Crear'}
        />
      }
      onSheetClose={() => { setSheetOpen(false); resetForm(); }}
      tableView={
        <ABMTable
          data={filtered}
          columns={columns}
          keyExtractor={(item) => item.id}
          defaultSortKey="description"
          defaultSortDirection="asc"
          actions={(item) => (
            <>
              <ABMTableAction
                icon={<PencilSquareIcon className="h-4 w-4" />}
                onClick={() => handleEdit(item)}
                title="Editar"
              />
              <ABMTableAction
                icon={<TrashIcon className="h-4 w-4" />}
                onClick={() => handleDelete(item.id)}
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
