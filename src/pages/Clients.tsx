import { useEffect, useState } from 'react';
import { PlusIcon, UserGroupIcon, PhoneIcon, EnvelopeIcon } from '@heroicons/react/24/outline';
import { clientsAPI } from '../services/api';
import { Client } from '../types';

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchClients();
  }, [search]);

  const fetchClients = async () => {
    try {
      const params = search ? { search } : {};
      const response = await clientsAPI.list(params);
      setClients(response.data);
    } catch (error) {
      console.error('Error fetching clients:', error);
    } finally {
      setLoading(false);
    }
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
            Clientes
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Compradores e inversores registrados
          </p>
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0">
          <button
            type="button"
            className="inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
            Nuevo Cliente
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="shadow rounded-lg p-4 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
        <input
          type="text"
          placeholder="Buscar por nombre, email o documento..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-3 py-2 rounded-md shadow-sm focus:outline-none transition-colors"
          style={{
            backgroundColor: 'var(--color-background)',
            borderColor: 'var(--color-border)',
            borderWidth: '1px',
            color: 'var(--color-text)',
          }}
        />
      </div>

      {/* Clients List */}
      {clients.length === 0 ? (
        <div className="text-center py-12 shadow rounded-lg transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <UserGroupIcon className="mx-auto h-12 w-12" style={{ color: 'var(--color-text-secondary)' }} />
          <h3 className="mt-2 text-sm font-semibold" style={{ color: 'var(--color-text)' }}>No hay clientes</h3>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>Comienza agregando un nuevo cliente.</p>
        </div>
      ) : (
        <div className="shadow rounded-lg overflow-hidden transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <table className="min-w-full divide-y" style={{ borderColor: 'var(--color-border)' }}>
            <thead style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Contacto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Documento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Tipo
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
              {clients.map((client) => (
                <tr key={client.id} className="transition-colors hover:opacity-80">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0">
                        <div className="h-10 w-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
                          <span className="font-medium" style={{ color: 'var(--color-primary)' }}>
                            {client.first_name[0]}{client.last_name[0]}
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                          {client.first_name} {client.last_name}
                        </div>
                        <div className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                          {client.city || 'Sin ubicacion'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {client.email && (
                      <div className="text-sm flex items-center gap-1" style={{ color: 'var(--color-text)' }}>
                        <EnvelopeIcon className="h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
                        {client.email}
                      </div>
                    )}
                    {client.phone && (
                      <div className="text-sm flex items-center gap-1" style={{ color: 'var(--color-text-secondary)' }}>
                        <PhoneIcon className="h-4 w-4" style={{ color: 'var(--color-text-secondary)' }} />
                        {client.phone}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    {client.document_number ? (
                      <span>{client.document_type} {client.document_number}</span>
                    ) : (
                      <span style={{ opacity: 0.6 }}>Sin documento</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {client.is_investor ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        Inversor
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Comprador
                      </span>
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
