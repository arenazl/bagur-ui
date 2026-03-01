import { useEffect, useState } from 'react';
import { PlusIcon, PencilIcon, TrashIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import { toast } from 'sonner';
import { cacAPI } from '../services/api';
import type { CACIndex } from '../types';

const MONTHS = ['', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

export default function CACIndices() {
  const [indices, setIndices] = useState<CACIndex[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ period_year: new Date().getFullYear(), period_month: new Date().getMonth() + 1, index_value: '', published_date: '' });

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      setShowModal(false);
      setEditingId(null);
      setForm({ period_year: new Date().getFullYear(), period_month: new Date().getMonth() + 1, index_value: '', published_date: '' });
      fetchIndices();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al guardar');
    }
  };

  const handleEdit = (idx: CACIndex) => {
    setEditingId(idx.id);
    setForm({
      period_year: idx.period_year,
      period_month: idx.period_month,
      index_value: String(idx.index_value),
      published_date: idx.published_date || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Eliminar este indice CAC?')) return;
    try {
      await cacAPI.delete(id);
      toast.success('Indice eliminado');
      fetchIndices();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al eliminar');
    }
  };

  const openNew = () => {
    setEditingId(null);
    setForm({ period_year: new Date().getFullYear(), period_month: new Date().getMonth() + 1, index_value: '', published_date: '' });
    setShowModal(true);
  };

  // Calculate variation between consecutive indices
  const getVariation = (idx: number): string | null => {
    if (idx >= indices.length - 1) return null;
    const current = indices[idx].index_value;
    const previous = indices[idx + 1].index_value;
    const pct = ((current - previous) / previous) * 100;
    return pct.toFixed(2);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 sm:truncate sm:text-3xl" style={{ color: 'var(--color-text)' }}>
            Indices CAC
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Camara Argentina de la Construccion - Indices mensuales de costo
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <button
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium transition-all hover:scale-105 active:scale-95"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <PlusIcon className="h-5 w-5" />
            Nuevo Indice
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="shadow rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--color-card)' }}>
        <table className="min-w-full divide-y" style={{ borderColor: 'var(--color-border)' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--color-background)' }}>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>Periodo</th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>Indice</th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>Variacion</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>Publicacion</th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
            {indices.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                  <ChartBarIcon className="mx-auto h-12 w-12 mb-4" style={{ color: 'var(--color-text-secondary)' }} />
                  <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>No hay indices cargados. Agrega el primer indice CAC.</p>
                </td>
              </tr>
            ) : (
              indices.map((idx, i) => {
                const variation = getVariation(i);
                return (
                  <tr key={idx.id} className="transition-colors hover:bg-black/5">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                      {MONTHS[idx.period_month]} {idx.period_year}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-mono font-semibold" style={{ color: 'var(--color-text)' }}>
                      {Number(idx.index_value).toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right">
                      {variation !== null ? (
                        <span className={`font-medium ${parseFloat(variation) > 0 ? 'text-red-500' : 'text-green-500'}`}>
                          {parseFloat(variation) > 0 ? '+' : ''}{variation}%
                        </span>
                      ) : (
                        <span style={{ color: 'var(--color-text-secondary)' }}>-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                      {idx.published_date || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                      <button onClick={() => handleEdit(idx)} className="p-1.5 rounded-md transition-colors hover:bg-blue-100 text-blue-600 mr-2">
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(idx.id)} className="p-1.5 rounded-md transition-colors hover:bg-red-100 text-red-600">
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-xl p-6 shadow-xl" style={{ backgroundColor: 'var(--color-card)' }}>
            <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--color-text)' }}>
              {editingId ? 'Editar Indice CAC' : 'Nuevo Indice CAC'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Anio</label>
                  <input
                    type="number"
                    value={form.period_year}
                    onChange={(e) => setForm({ ...form, period_year: parseInt(e.target.value) })}
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                    style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
                    min={2000}
                    max={2100}
                    disabled={!!editingId}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Mes</label>
                  <select
                    value={form.period_month}
                    onChange={(e) => setForm({ ...form, period_month: parseInt(e.target.value) })}
                    className="w-full rounded-lg border px-3 py-2 text-sm"
                    style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
                    disabled={!!editingId}
                    required
                  >
                    {MONTHS.slice(1).map((m, i) => (
                      <option key={i + 1} value={i + 1}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Valor del Indice</label>
                <input
                  type="number"
                  step="0.0001"
                  value={form.index_value}
                  onChange={(e) => setForm({ ...form, index_value: e.target.value })}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
                  placeholder="Ej: 1234.5678"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Fecha de Publicacion (opcional)</label>
                <input
                  type="date"
                  value={form.published_date}
                  onChange={(e) => setForm({ ...form, published_date: e.target.value })}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{ borderColor: 'var(--color-border)', backgroundColor: 'var(--color-background)', color: 'var(--color-text)' }}
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowModal(false); setEditingId(null); }}
                  className="px-4 py-2 rounded-lg border text-sm font-medium transition-colors hover:bg-black/5"
                  style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-white text-sm font-medium transition-all hover:scale-105 active:scale-95"
                  style={{ backgroundColor: 'var(--color-primary)' }}
                >
                  {editingId ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
