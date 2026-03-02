import { useEffect, useState } from 'react';
import {
  ShieldExclamationIcon,
  PencilSquareIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import { toast } from 'sonner';
import { claimsAPI, projectsAPI, unitsAPI, clientsAPI } from '../services/api';
import type { Claim, Project, Unit, Client } from '../types';
import { CLAIM_STATUS, CLAIM_PRIORITY, CLAIM_CATEGORIES } from '../types';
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

export default function Postventa() {
  const { config } = useTheme();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState<{
    total: number;
    by_status: Record<string, number>;
    by_priority: Record<string, number>;
  }>({ total: 0, by_status: {}, by_priority: {} });

  const [form, setForm] = useState({
    project_id: '',
    unit_id: '',
    client_id: '',
    category: 'garantia',
    priority: 'media',
    status: 'abierto',
    title: '',
    description: '',
    resolution: '',
    reported_date: new Date().toISOString().split('T')[0],
    resolved_date: '',
    notes: '',
  });

  useEffect(() => {
    loadClaims();
    loadStats();
    loadProjects();
    loadClients();
  }, []);

  useEffect(() => {
    loadClaims();
  }, [statusFilter, priorityFilter]);

  const loadClaims = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      const res = await claimsAPI.list(params);
      setClaims(res.data);
    } catch (error) {
      console.error('Error loading claims:', error);
      toast.error('Error al cargar reclamos');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const res = await claimsAPI.stats();
      setStats(res.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadProjects = async () => {
    try { const res = await projectsAPI.list(); setProjects(res.data); } catch {}
  };

  const loadClients = async () => {
    try { const res = await clientsAPI.list(); setClients(res.data); } catch {}
  };

  const loadUnits = async (projectId: number) => {
    try {
      const res = await unitsAPI.list({ project_id: projectId });
      setUnits(res.data);
    } catch {}
  };

  const resetForm = () => {
    setForm({
      project_id: '', unit_id: '', client_id: '', category: 'garantia',
      priority: 'media', status: 'abierto', title: '', description: '',
      resolution: '', reported_date: new Date().toISOString().split('T')[0],
      resolved_date: '', notes: '',
    });
    setEditingId(null);
    setUnits([]);
  };

  const openNew = () => { resetForm(); setSheetOpen(true); };

  const handleEdit = (claim: Claim) => {
    setEditingId(claim.id);
    if (claim.project_id) loadUnits(claim.project_id);
    setForm({
      project_id: String(claim.project_id),
      unit_id: claim.unit_id ? String(claim.unit_id) : '',
      client_id: claim.client_id ? String(claim.client_id) : '',
      category: claim.category,
      priority: claim.priority,
      status: claim.status,
      title: claim.title,
      description: claim.description || '',
      resolution: claim.resolution || '',
      reported_date: claim.reported_date,
      resolved_date: claim.resolved_date || '',
      notes: claim.notes || '',
    });
    setSheetOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data: any = {
        project_id: parseInt(form.project_id),
        unit_id: form.unit_id ? parseInt(form.unit_id) : undefined,
        client_id: form.client_id ? parseInt(form.client_id) : undefined,
        category: form.category,
        priority: form.priority,
        status: form.status,
        title: form.title,
        description: form.description || undefined,
        resolution: form.resolution || undefined,
        reported_date: form.reported_date,
        resolved_date: form.resolved_date || undefined,
        notes: form.notes || undefined,
      };

      if (editingId) {
        const { project_id, reported_date, ...updateData } = data;
        await claimsAPI.update(editingId, updateData);
        toast.success('Reclamo actualizado');
      } else {
        await claimsAPI.create(data);
        toast.success('Reclamo creado');
      }
      setSheetOpen(false);
      resetForm();
      loadClaims();
      loadStats();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await claimsAPI.delete(id);
      toast.success('Reclamo eliminado');
      loadClaims();
      loadStats();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar');
    }
  };

  const filtered = claims.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      c.title.toLowerCase().includes(q) ||
      c.claim_number.toLowerCase().includes(q) ||
      (c.project_name || '').toLowerCase().includes(q) ||
      (c.client_name || '').toLowerCase().includes(q)
    );
  });

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      abierto: 'bg-red-100 text-red-800',
      en_progreso: 'bg-yellow-100 text-yellow-800',
      resuelto: 'bg-green-100 text-green-800',
      cerrado: 'bg-gray-100 text-gray-800',
    };
    const label = CLAIM_STATUS.find(s => s.value === status)?.label || status;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
        {label}
      </span>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
      baja: 'bg-blue-100 text-blue-800',
      media: 'bg-yellow-100 text-yellow-800',
      alta: 'bg-orange-100 text-orange-800',
      urgente: 'bg-red-100 text-red-800',
    };
    const label = CLAIM_PRIORITY.find(p => p.value === priority)?.label || priority;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[priority] || 'bg-gray-100'}`}>
        {label}
      </span>
    );
  };

  const columns: ABMTableColumn<Claim>[] = [
    {
      key: 'claim_number',
      header: 'Numero',
      sortable: true,
      render: (c) => (
        <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{c.claim_number}</span>
      ),
    },
    {
      key: 'title',
      header: 'Titulo',
      sortable: true,
      render: (c) => (
        <div>
          <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{c.title}</div>
          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {c.project_name || '-'} {c.unit_code ? `/ ${c.unit_code}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'client_name',
      header: 'Cliente',
      sortable: true,
      render: (c) => <span className="text-sm" style={{ color: 'var(--color-text)' }}>{c.client_name || '-'}</span>,
    },
    {
      key: 'category',
      header: 'Categoria',
      sortable: true,
      render: (c) => (
        <span className="text-sm" style={{ color: 'var(--color-text)' }}>
          {CLAIM_CATEGORIES.find(cat => cat.value === c.category)?.label || c.category}
        </span>
      ),
    },
    {
      key: 'priority',
      header: 'Prioridad',
      sortable: true,
      render: (c) => getPriorityBadge(c.priority),
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      render: (c) => getStatusBadge(c.status),
    },
  ];

  const STATUS_FILTER_CFG: Record<string, { icon: React.ReactNode; color: string }> = {
    abierto: { icon: <ExclamationTriangleIcon className="h-3.5 w-3.5" />, color: config.danger },
    en_progreso: { icon: <ClockIcon className="h-3.5 w-3.5" />, color: config.warning },
    resuelto: { icon: <CheckCircleIcon className="h-3.5 w-3.5" />, color: config.success },
    cerrado: { icon: <CheckCircleIcon className="h-3.5 w-3.5" />, color: '#94a3b8' },
  };

  const statsContent = (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
      <div className="rounded-xl p-4 transition-all duration-200" style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}>
        <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Abiertos</p>
        <p className="text-2xl font-bold text-red-500">{stats.by_status?.abierto || 0}</p>
      </div>
      <div className="rounded-xl p-4 transition-all duration-200" style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}>
        <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>En Progreso</p>
        <p className="text-2xl font-bold text-yellow-500">{stats.by_status?.en_progreso || 0}</p>
      </div>
      <div className="rounded-xl p-4 transition-all duration-200" style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}>
        <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Resueltos</p>
        <p className="text-2xl font-bold text-green-500">{stats.by_status?.resuelto || 0}</p>
      </div>
      <div className="rounded-xl p-4 transition-all duration-200" style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}>
        <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Urgentes</p>
        <p className="text-2xl font-bold text-red-600">{stats.by_priority?.urgente || 0}</p>
      </div>
    </div>
  );

  const filterPills = (
    <div className="flex flex-wrap gap-4">
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Estado</label>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setStatusFilter('')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 active:scale-95"
            style={{
              backgroundColor: !statusFilter ? 'var(--color-primary)' : 'var(--color-background)',
              color: !statusFilter ? 'var(--color-primary-foreground)' : 'var(--color-text-secondary)',
              border: `1px solid ${!statusFilter ? 'var(--color-primary)' : 'var(--color-border)'}`,
            }}
          >
            Todos
          </button>
          {CLAIM_STATUS.map((s) => {
            const cfg = STATUS_FILTER_CFG[s.value];
            const isActive = statusFilter === s.value;
            return (
              <button
                key={s.value}
                onClick={() => setStatusFilter(isActive ? '' : s.value)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 active:scale-95"
                style={{
                  backgroundColor: isActive ? `${cfg?.color}20` : 'var(--color-background)',
                  color: isActive ? cfg?.color : 'var(--color-text-secondary)',
                  border: `1px solid ${isActive ? cfg?.color : 'var(--color-border)'}`,
                }}
              >
                {cfg?.icon}
                {s.label}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Prioridad</label>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setPriorityFilter('')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 active:scale-95"
            style={{
              backgroundColor: !priorityFilter ? 'var(--color-primary)' : 'var(--color-background)',
              color: !priorityFilter ? 'var(--color-primary-foreground)' : 'var(--color-text-secondary)',
              border: `1px solid ${!priorityFilter ? 'var(--color-primary)' : 'var(--color-border)'}`,
            }}
          >
            Todas
          </button>
          {CLAIM_PRIORITY.map((p) => {
            const colors: Record<string, string> = { baja: config.primary, media: config.warning, alta: '#f97316', urgente: config.danger };
            const isActive = priorityFilter === p.value;
            return (
              <button
                key={p.value}
                onClick={() => setPriorityFilter(isActive ? '' : p.value)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 active:scale-95"
                style={{
                  backgroundColor: isActive ? `${colors[p.value]}20` : 'var(--color-background)',
                  color: isActive ? colors[p.value] : 'var(--color-text-secondary)',
                  border: `1px solid ${isActive ? colors[p.value] : 'var(--color-border)'}`,
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <ABMPage
      title="Postventa"
      icon={<ShieldExclamationIcon className="h-5 w-5" />}
      topContent={statsContent}
      buttonLabel="Nuevo Reclamo"
      onAdd={openNew}
      searchPlaceholder="Buscar por numero, titulo, proyecto, cliente..."
      searchValue={search}
      onSearchChange={setSearch}
      loading={loading}
      isEmpty={filtered.length === 0}
      emptyMessage="No hay reclamos registrados"
      defaultViewMode="table"
      secondaryFilters={filterPills}
      sheetOpen={sheetOpen}
      sheetTitle={editingId ? 'Editar Reclamo' : 'Nuevo Reclamo'}
      sheetDescription="Gestion de reclamos postventa"
      sheetContent={
        <div className="space-y-4">
          <ABMInput
            label="Titulo"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Descripcion breve del reclamo"
            required
          />
          <ABMSelect
            label="Proyecto"
            value={form.project_id}
            onChange={(e) => {
              setForm({ ...form, project_id: e.target.value, unit_id: '' });
              if (e.target.value) loadUnits(parseInt(e.target.value));
            }}
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <ABMSelect
              label="Unidad"
              value={form.unit_id}
              onChange={(e) => setForm({ ...form, unit_id: e.target.value })}
              options={units.map((u) => ({ value: u.id, label: `${u.code} - ${u.name || u.unit_type}` }))}
            />
            <ABMSelect
              label="Cliente"
              value={form.client_id}
              onChange={(e) => setForm({ ...form, client_id: e.target.value })}
              options={clients.map((c) => ({ value: c.id, label: c.full_name }))}
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <ABMSelect
              label="Categoria"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={CLAIM_CATEGORIES}
            />
            <ABMSelect
              label="Prioridad"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              options={CLAIM_PRIORITY}
            />
            <ABMSelect
              label="Estado"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={CLAIM_STATUS}
            />
          </div>
          <ABMInput
            label="Fecha de Reporte"
            type="date"
            value={form.reported_date}
            onChange={(e) => setForm({ ...form, reported_date: e.target.value })}
            required
            disabled={!!editingId}
          />
          <ABMTextarea
            label="Descripcion"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Detalle del reclamo..."
          />
          {(form.status === 'resuelto' || form.status === 'cerrado') && (
            <>
              <ABMTextarea
                label="Resolucion"
                rows={3}
                value={form.resolution}
                onChange={(e) => setForm({ ...form, resolution: e.target.value })}
                placeholder="Como se resolvio el reclamo..."
              />
              <ABMInput
                label="Fecha de Resolucion"
                type="date"
                value={form.resolved_date}
                onChange={(e) => setForm({ ...form, resolved_date: e.target.value })}
              />
            </>
          )}
          <ABMTextarea
            label="Notas"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Observaciones adicionales..."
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
          keyExtractor={(c) => c.id}
          defaultSortKey="claim_number"
          defaultSortDirection="desc"
          onRowClick={handleEdit}
          actions={(c) => (
            <>
              <ABMTableAction
                icon={<PencilSquareIcon className="h-4 w-4" />}
                onClick={() => handleEdit(c)}
                title="Editar"
              />
              <ABMTableAction
                icon={<TrashIcon className="h-4 w-4" />}
                onClick={() => handleDelete(c.id)}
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
