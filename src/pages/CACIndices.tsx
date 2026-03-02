import { useEffect, useState } from 'react';
import { ChartBarIcon, PencilSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import { toast } from 'sonner';
import { cacAPI } from '../services/api';
import type { CACIndex } from '../types';
import {
  ABMPage,
  ABMTable,
  ABMTableColumn,
  ABMTableAction,
  ABMSheetFooter,
  ABMInput,
  ABMSelect,
} from '../components/ui/ABMPage';

const MONTHS = ['', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export default function CACIndices() {
  const [indices, setIndices] = useState<CACIndex[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    period_year: new Date().getFullYear(),
    period_month: new Date().getMonth() + 1,
    index_value: '',
    published_date: '',
  });

  const fetchIndices = async () => {
    try {
      const res = await cacAPI.list();
      setIndices(res.data);
    } catch (error) {
      console.error('Error fetching CAC indices:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchIndices(); }, []);

  const resetForm = () => {
    setForm({ period_year: new Date().getFullYear(), period_month: new Date().getMonth() + 1, index_value: '', published_date: '' });
    setEditingId(null);
  };

  const openNew = () => {
    resetForm();
    setSheetOpen(true);
  };

  const handleEdit = (idx: CACIndex) => {
    setEditingId(idx.id);
    setForm({
      period_year: idx.period_year,
      period_month: idx.period_month,
      index_value: String(idx.index_value),
      published_date: idx.published_date || '',
    });
    setSheetOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const data = {
        period_year: form.period_year,
        period_month: form.period_month,
        index_value: parseFloat(form.index_value),
        published_date: form.published_date || undefined,
      };

      if (editingId) {
        await cacAPI.update(editingId, { index_value: data.index_value, published_date: data.published_date });
        toast.success('Indice CAC actualizado');
      } else {
        await cacAPI.create(data);
        toast.success('Indice CAC creado');
      }
      setSheetOpen(false);
      resetForm();
      fetchIndices();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await cacAPI.delete(id);
      toast.success('Indice eliminado');
      fetchIndices();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar');
    }
  };

  // Calculate variation between consecutive indices
  const getVariation = (idx: CACIndex): string | null => {
    const i = indices.indexOf(idx);
    if (i >= indices.length - 1) return null;
    const current = idx.index_value;
    const previous = indices[i + 1].index_value;
    const pct = ((current - previous) / previous) * 100;
    return pct.toFixed(2);
  };

  // Filter by search
  const filtered = indices.filter((idx) => {
    if (!search) return true;
    const q = search.toLowerCase();
    const period = `${MONTHS[idx.period_month]} ${idx.period_year}`.toLowerCase();
    return period.includes(q) || String(idx.index_value).includes(q);
  });

  // Table columns
  const columns: ABMTableColumn<CACIndex>[] = [
    {
      key: 'period',
      header: 'Periodo',
      sortable: true,
      sortValue: (idx) => idx.period_year * 100 + idx.period_month,
      render: (idx) => (
        <span className="font-medium">{MONTHS[idx.period_month]} {idx.period_year}</span>
      ),
    },
    {
      key: 'index_value',
      header: 'Indice',
      sortable: true,
      className: 'text-right font-mono',
      render: (idx) => (
        <span className="font-semibold">
          {Number(idx.index_value).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
        </span>
      ),
    },
    {
      key: 'variation',
      header: 'Variacion',
      sortable: false,
      className: 'text-right',
      render: (idx) => {
        const v = getVariation(idx);
        if (v === null) return <span style={{ color: 'var(--color-text-secondary)' }}>-</span>;
        const num = parseFloat(v);
        return (
          <span className={`font-medium ${num > 0 ? 'text-red-500' : 'text-green-500'}`}>
            {num > 0 ? '+' : ''}{v}%
          </span>
        );
      },
    },
    {
      key: 'published_date',
      header: 'Publicacion',
      sortable: true,
      render: (idx) => (
        <span style={{ color: 'var(--color-text-secondary)' }}>{idx.published_date || '-'}</span>
      ),
    },
  ];

  return (
    <ABMPage
      title="Indices CAC"
      icon={<ChartBarIcon className="h-5 w-5" />}
      buttonLabel="Nuevo Indice"
      onAdd={openNew}
      searchPlaceholder="Buscar por periodo o valor..."
      searchValue={search}
      onSearchChange={setSearch}
      loading={loading}
      isEmpty={filtered.length === 0}
      emptyMessage="No hay indices cargados"
      defaultViewMode="table"
      sheetOpen={sheetOpen}
      sheetTitle={editingId ? 'Editar Indice CAC' : 'Nuevo Indice CAC'}
      sheetDescription="Camara Argentina de la Construccion"
      sheetContent={
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <ABMSelect
              label="Anio"
              value={form.period_year}
              onChange={(e) => setForm({ ...form, period_year: parseInt(e.target.value) })}
              options={Array.from({ length: 10 }, (_, i) => {
                const y = new Date().getFullYear() - i;
                return { value: y, label: String(y) };
              })}
              disabled={!!editingId}
            />
            <ABMSelect
              label="Mes"
              value={form.period_month}
              onChange={(e) => setForm({ ...form, period_month: parseInt(e.target.value) })}
              options={MONTHS.slice(1).map((m, i) => ({ value: i + 1, label: m }))}
              disabled={!!editingId}
            />
          </div>
          <ABMInput
            label="Valor del Indice"
            type="number"
            step="0.0001"
            value={form.index_value}
            onChange={(e) => setForm({ ...form, index_value: e.target.value })}
            placeholder="Ej: 1234.5678"
            required
          />
          <ABMInput
            label="Fecha de Publicacion (opcional)"
            type="date"
            value={form.published_date}
            onChange={(e) => setForm({ ...form, published_date: e.target.value })}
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
          keyExtractor={(idx) => idx.id}
          defaultSortKey="period"
          defaultSortDirection="desc"
          actions={(idx) => (
            <>
              <ABMTableAction
                icon={<PencilSquareIcon className="h-4 w-4" />}
                onClick={() => handleEdit(idx)}
                title="Editar"
              />
              <ABMTableAction
                icon={<TrashIcon className="h-4 w-4" />}
                onClick={() => handleDelete(idx.id)}
                title="Eliminar"
                variant="danger"
              />
            </>
          )}
        />
      }
    >
      {/* No card view for CAC indices - table only */}
      <div />
    </ABMPage>
  );
}
