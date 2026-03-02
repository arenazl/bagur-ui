import { useEffect, useState } from 'react';
import {
  ClipboardDocumentCheckIcon,
  PencilSquareIcon,
  TrashIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import { toast } from 'sonner';
import { deliveriesAPI, projectsAPI, unitsAPI, clientsAPI } from '../services/api';
import type { Delivery, Project, Unit, Client } from '../types';
import { DELIVERY_STATUS } from '../types';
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

export default function Entregas() {
  const { config } = useTheme();
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState<Record<string, number>>({});

  const [form, setForm] = useState({
    project_id: '',
    unit_id: '',
    client_id: '',
    status: 'pendiente',
    scheduled_date: '',
    pre_delivery_date: '',
    possession_date: '',
    deed_date: '',
    notary_name: '',
    notary_contact: '',
    notes: '',
  });

  useEffect(() => {
    loadDeliveries();
    loadStats();
    loadProjects();
    loadClients();
  }, []);

  useEffect(() => {
    loadDeliveries();
  }, [statusFilter]);

  const loadDeliveries = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (statusFilter) params.status = statusFilter;
      const res = await deliveriesAPI.list(params);
      setDeliveries(res.data);
    } catch (error) {
      console.error('Error loading deliveries:', error);
      toast.error('Error al cargar entregas');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const res = await deliveriesAPI.stats();
      setStats(res.data.by_status || {});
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
      project_id: '', unit_id: '', client_id: '', status: 'pendiente',
      scheduled_date: '', pre_delivery_date: '', possession_date: '',
      deed_date: '', notary_name: '', notary_contact: '', notes: '',
    });
    setEditingId(null);
    setUnits([]);
  };

  const openNew = () => { resetForm(); setSheetOpen(true); };

  const handleEdit = (d: Delivery) => {
    setEditingId(d.id);
    if (d.project_id) loadUnits(d.project_id);
    setForm({
      project_id: String(d.project_id),
      unit_id: String(d.unit_id),
      client_id: d.client_id ? String(d.client_id) : '',
      status: d.status,
      scheduled_date: d.scheduled_date || '',
      pre_delivery_date: d.pre_delivery_date || '',
      possession_date: d.possession_date || '',
      deed_date: d.deed_date || '',
      notary_name: d.notary_name || '',
      notary_contact: d.notary_contact || '',
      notes: d.notes || '',
    });
    setSheetOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data: any = {
        project_id: parseInt(form.project_id),
        unit_id: parseInt(form.unit_id),
        client_id: form.client_id ? parseInt(form.client_id) : undefined,
        status: form.status,
        scheduled_date: form.scheduled_date || undefined,
        pre_delivery_date: form.pre_delivery_date || undefined,
        possession_date: form.possession_date || undefined,
        deed_date: form.deed_date || undefined,
        notary_name: form.notary_name || undefined,
        notary_contact: form.notary_contact || undefined,
        notes: form.notes || undefined,
      };

      if (editingId) {
        await deliveriesAPI.update(editingId, data);
        toast.success('Entrega actualizada');
      } else {
        await deliveriesAPI.create(data);
        toast.success('Entrega creada');
      }
      setSheetOpen(false);
      resetForm();
      loadDeliveries();
      loadStats();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deliveriesAPI.delete(id);
      toast.success('Entrega eliminada');
      loadDeliveries();
      loadStats();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar');
    }
  };

  const filtered = deliveries.filter((d) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (d.unit_code || '').toLowerCase().includes(q) ||
      (d.project_name || '').toLowerCase().includes(q) ||
      (d.client_name || '').toLowerCase().includes(q)
    );
  });

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pendiente: 'bg-gray-100 text-gray-800',
      pre_entrega_agendada: 'bg-blue-100 text-blue-800',
      pre_entrega_realizada: 'bg-indigo-100 text-indigo-800',
      posesion: 'bg-amber-100 text-amber-800',
      escriturando: 'bg-purple-100 text-purple-800',
      escriturado: 'bg-green-100 text-green-800',
    };
    const label = DELIVERY_STATUS.find(s => s.value === status)?.label || status;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
        {label}
      </span>
    );
  };

  const STATUS_COLORS: Record<string, string> = {
    pendiente: '#94a3b8',
    pre_entrega_agendada: config.primary,
    pre_entrega_realizada: '#6366f1',
    posesion: config.warning,
    escriturando: '#a855f7',
    escriturado: config.success,
  };

  const columns: ABMTableColumn<Delivery>[] = [
    {
      key: 'unit_code',
      header: 'Unidad',
      sortable: true,
      render: (d) => (
        <div>
          <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>{d.unit_code || '-'}</div>
          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{d.project_name || '-'}</div>
        </div>
      ),
    },
    {
      key: 'client_name',
      header: 'Cliente',
      sortable: true,
      render: (d) => <span className="text-sm" style={{ color: 'var(--color-text)' }}>{d.client_name || '-'}</span>,
    },
    {
      key: 'scheduled_date',
      header: 'Fecha Programada',
      sortable: true,
      render: (d) => (
        <span className="text-sm" style={{ color: 'var(--color-text)' }}>
          {d.scheduled_date ? new Date(d.scheduled_date).toLocaleDateString('es-AR') : '-'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      render: (d) => getStatusBadge(d.status),
    },
  ];

  const statsContent = (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
      {DELIVERY_STATUS.map((s) => (
        <div
          key={s.value}
          className="rounded-xl p-4 transition-all duration-200 cursor-pointer active:scale-95"
          style={{
            backgroundColor: 'var(--color-card)',
            border: `1px solid ${statusFilter === s.value ? STATUS_COLORS[s.value] : 'var(--color-border)'}`,
          }}
          onClick={() => setStatusFilter(statusFilter === s.value ? '' : s.value)}
        >
          <p className="text-xs font-medium truncate" style={{ color: 'var(--color-text-secondary)' }}>{s.label}</p>
          <p className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>{stats[s.value] || 0}</p>
        </div>
      ))}
    </div>
  );

  // Timeline for delivery detail in sheet
  const deliveryTimeline = (status: string) => {
    const statusOrder = ['pendiente', 'pre_entrega_agendada', 'pre_entrega_realizada', 'posesion', 'escriturando', 'escriturado'];
    const currentIdx = statusOrder.indexOf(status);

    return (
      <div className="space-y-3 my-4">
        <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Progreso de Entrega</p>
        <div className="flex items-center gap-1">
          {statusOrder.map((s, idx) => {
            const isComplete = idx <= currentIdx;
            const label = DELIVERY_STATUS.find(ds => ds.value === s)?.label || s;
            return (
              <div key={s} className="flex-1 flex flex-col items-center gap-1">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: isComplete ? STATUS_COLORS[s] : 'var(--color-border)',
                  }}
                >
                  {isComplete && <CheckCircleIcon className="h-4 w-4 text-white" />}
                </div>
                <span className="text-[10px] text-center leading-tight" style={{ color: isComplete ? 'var(--color-text)' : 'var(--color-text-secondary)' }}>
                  {label}
                </span>
                {idx < statusOrder.length - 1 && (
                  <div className="hidden" /> // connector handled by gap
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <ABMPage
      title="Entregas"
      icon={<ClipboardDocumentCheckIcon className="h-5 w-5" />}
      topContent={statsContent}
      buttonLabel="Nueva Entrega"
      onAdd={openNew}
      searchPlaceholder="Buscar por unidad, proyecto, cliente..."
      searchValue={search}
      onSearchChange={setSearch}
      loading={loading}
      isEmpty={filtered.length === 0}
      emptyMessage="No hay entregas registradas"
      defaultViewMode="table"
      sheetOpen={sheetOpen}
      sheetTitle={editingId ? 'Editar Entrega' : 'Nueva Entrega'}
      sheetDescription="Gestion de entrega de unidades"
      sheetContent={
        <div className="space-y-4">
          {editingId && deliveryTimeline(form.status)}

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
          <ABMSelect
            label="Unidad"
            value={form.unit_id}
            onChange={(e) => setForm({ ...form, unit_id: e.target.value })}
            options={units.map((u) => ({ value: u.id, label: `${u.code} - ${u.name || u.unit_type}` }))}
            required
          />
          <ABMSelect
            label="Cliente"
            value={form.client_id}
            onChange={(e) => setForm({ ...form, client_id: e.target.value })}
            options={clients.map((c) => ({ value: c.id, label: c.full_name }))}
          />
          <ABMSelect
            label="Estado"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            options={DELIVERY_STATUS}
          />
          <div className="grid grid-cols-2 gap-4">
            <ABMInput
              label="Fecha Programada"
              type="date"
              value={form.scheduled_date}
              onChange={(e) => setForm({ ...form, scheduled_date: e.target.value })}
            />
            <ABMInput
              label="Pre-entrega"
              type="date"
              value={form.pre_delivery_date}
              onChange={(e) => setForm({ ...form, pre_delivery_date: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <ABMInput
              label="Posesion"
              type="date"
              value={form.possession_date}
              onChange={(e) => setForm({ ...form, possession_date: e.target.value })}
            />
            <ABMInput
              label="Escritura"
              type="date"
              value={form.deed_date}
              onChange={(e) => setForm({ ...form, deed_date: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <ABMInput
              label="Escribano"
              value={form.notary_name}
              onChange={(e) => setForm({ ...form, notary_name: e.target.value })}
              placeholder="Nombre del escribano"
            />
            <ABMInput
              label="Contacto Escribano"
              value={form.notary_contact}
              onChange={(e) => setForm({ ...form, notary_contact: e.target.value })}
              placeholder="Telefono/Email"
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
          keyExtractor={(d) => d.id}
          defaultSortKey="scheduled_date"
          defaultSortDirection="desc"
          onRowClick={handleEdit}
          actions={(d) => (
            <>
              <ABMTableAction
                icon={<PencilSquareIcon className="h-4 w-4" />}
                onClick={() => handleEdit(d)}
                title="Editar"
              />
              <ABMTableAction
                icon={<TrashIcon className="h-4 w-4" />}
                onClick={() => handleDelete(d.id)}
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
