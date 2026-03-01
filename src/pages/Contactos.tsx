import { useEffect, useState } from 'react';
import { PlusIcon, UsersIcon, PhoneIcon, EnvelopeIcon } from '@heroicons/react/24/outline';
import { contactosAPI } from '../services/api';
import { Contacto, CONTACTO_STATUS } from '../types';

export default function Contactos() {
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetchContactos();
  }, [filter]);

  const fetchContactos = async () => {
    try {
      const params = filter ? { status: filter } : {};
      const response = await contactosAPI.list(params);
      setContactos(response.data);
    } catch (error) {
      console.error('Error fetching contactos:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      nuevo: 'bg-blue-100 text-blue-800',
      contactado: 'bg-yellow-100 text-yellow-800',
      interesado: 'bg-purple-100 text-purple-800',
      visita_agendada: 'bg-indigo-100 text-indigo-800',
      visitado: 'bg-cyan-100 text-cyan-800',
      negociando: 'bg-orange-100 text-orange-800',
      convertido: 'bg-green-100 text-green-800',
      perdido: 'bg-red-100 text-red-800',
    };
    const label = CONTACTO_STATUS.find(s => s.value === status)?.label || status;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
        {label}
      </span>
    );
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
            Contactos
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Gestion de prospectos y seguimiento comercial
          </p>
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0">
          <button
            type="button"
            className="inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
            Nuevo Contacto
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="shadow rounded-lg p-4 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('')}
            className="px-3 py-1 rounded-full text-sm font-medium transition-colors"
            style={{
              backgroundColor: !filter ? 'var(--color-sidebar-hover)' : 'var(--color-background)',
              color: !filter ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            }}
          >
            Todos
          </button>
          {CONTACTO_STATUS.map((status) => (
            <button
              key={status.value}
              onClick={() => setFilter(status.value)}
              className="px-3 py-1 rounded-full text-sm font-medium transition-colors"
              style={{
                backgroundColor: filter === status.value ? 'var(--color-sidebar-hover)' : 'var(--color-background)',
                color: filter === status.value ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              }}
            >
              {status.label}
            </button>
          ))}
        </div>
      </div>

      {/* Contactos List */}
      {contactos.length === 0 ? (
        <div className="text-center py-12 shadow rounded-lg transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <UsersIcon className="mx-auto h-12 w-12" style={{ color: 'var(--color-text-secondary)' }} />
          <h3 className="mt-2 text-sm font-semibold" style={{ color: 'var(--color-text)' }}>No hay contactos</h3>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>Comienza agregando un nuevo prospecto.</p>
        </div>
      ) : (
        <div className="shadow rounded-lg overflow-hidden transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <table className="min-w-full divide-y" style={{ borderColor: 'var(--color-border)' }}>
            <thead style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Nombre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Contacto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Origen
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Presupuesto
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
              {contactos.map((contacto) => (
                <tr key={contacto.id} className="transition-colors hover:opacity-80">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0">
                        <div className="h-10 w-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
                          <span className="font-medium" style={{ color: 'var(--color-primary)' }}>
                            {contacto.first_name[0]}{contacto.last_name[0]}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                          {contacto.first_name} {contacto.last_name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm flex items-center gap-1" style={{ color: 'var(--color-text)' }}>
                      {contacto.email && (
                        <span className="flex items-center gap-1">
                          <EnvelopeIcon className="h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
                          {contacto.email}
                        </span>
                      )}
                    </div>
                    <div className="text-sm flex items-center gap-1" style={{ color: 'var(--color-text-secondary)' }}>
                      {contacto.phone && (
                        <span className="flex items-center gap-1">
                          <PhoneIcon className="h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
                          {contacto.phone}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(contacto.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    {contacto.source}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    {contacto.budget_min && contacto.budget_max ? (
                      <span>
                        {contacto.currency} {contacto.budget_min?.toLocaleString()} - {contacto.budget_max?.toLocaleString()}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--color-text-secondary)', opacity: 0.6 }}>Sin definir</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="transition-colors" style={{ color: 'var(--color-primary)' }}>
                      Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
