import { useEffect, useState } from 'react';
import { UserGroupIcon, PhoneIcon, EnvelopeIcon, EyeIcon } from '@heroicons/react/24/outline';
import { clientsAPI } from '../services/api';
import { Client } from '../types';
import {
  ABMPage,
  ABMTable,
  ABMTableColumn,
  ABMTableAction,
  ABMCard,
} from '../components/ui/ABMPage';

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

  const columns: ABMTableColumn<Client>[] = [
    {
      key: 'name',
      header: 'Cliente',
      sortable: true,
      sortValue: (c) => `${c.first_name} ${c.last_name}`,
      render: (c) => (
        <div className="flex items-center">
          <div
            className="h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
          >
            <span className="text-sm font-medium" style={{ color: 'var(--color-primary)' }}>
              {c.first_name[0]}{c.last_name[0]}
            </span>
          </div>
          <div className="ml-3 min-w-0">
            <div className="text-sm font-medium truncate">{c.first_name} {c.last_name}</div>
            <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{c.city || 'Sin ubicacion'}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contacto',
      sortable: false,
      render: (c) => (
        <div className="space-y-0.5">
          {c.email && (
            <div className="text-sm flex items-center gap-1">
              <EnvelopeIcon className="h-3.5 w-3.5 flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }} />
              <span className="truncate">{c.email}</span>
            </div>
          )}
          {c.phone && (
            <div className="text-xs flex items-center gap-1" style={{ color: 'var(--color-text-secondary)' }}>
              <PhoneIcon className="h-3.5 w-3.5 flex-shrink-0" />
              {c.phone}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'document',
      header: 'Documento',
      sortable: true,
      sortValue: (c) => c.document_number || '',
      render: (c) =>
        c.document_number ? (
          <span>{c.document_type} {c.document_number}</span>
        ) : (
          <span style={{ color: 'var(--color-text-secondary)', opacity: 0.6 }}>Sin documento</span>
        ),
    },
    {
      key: 'type',
      header: 'Tipo',
      sortable: true,
      sortValue: (c) => (c.is_investor ? 'Inversor' : 'Comprador'),
      render: (c) =>
        c.is_investor ? (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400">Inversor</span>
        ) : (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-500/20 text-green-400">Comprador</span>
        ),
    },
  ];

  return (
    <ABMPage
      title="Clientes"
      icon={<UserGroupIcon className="h-5 w-5" />}
      buttonLabel="Nuevo Cliente"
      onAdd={() => {/* TODO: open sheet */}}
      searchPlaceholder="Buscar por nombre, email o documento..."
      searchValue={search}
      onSearchChange={setSearch}
      loading={loading}
      isEmpty={clients.length === 0}
      emptyMessage="No hay clientes registrados"
      defaultViewMode="table"
      tableView={
        <ABMTable
          data={clients}
          columns={columns}
          keyExtractor={(c) => c.id}
          defaultSortKey="name"
          defaultSortDirection="asc"
          actions={(_c) => (
            <ABMTableAction
              icon={<EyeIcon className="h-4 w-4" />}
              onClick={() => {/* TODO: view detail */}}
              title="Ver detalle"
            />
          )}
        />
      }
    >
      {/* Card view */}
      {clients.map((c, i) => (
        <ABMCard key={c.id} index={i}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div
                className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
              >
                <span className="font-medium" style={{ color: 'var(--color-primary)' }}>
                  {c.first_name[0]}{c.last_name[0]}
                </span>
              </div>
              <div>
                <p className="font-medium text-sm">{c.first_name} {c.last_name}</p>
                <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{c.city || 'Sin ubicacion'}</p>
              </div>
            </div>
            {c.is_investor ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400">Inversor</span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/20 text-green-400">Comprador</span>
            )}
          </div>
          <div className="mt-3 space-y-1">
            {c.email && (
              <div className="text-xs flex items-center gap-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                <EnvelopeIcon className="h-3.5 w-3.5" /> {c.email}
              </div>
            )}
            {c.phone && (
              <div className="text-xs flex items-center gap-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                <PhoneIcon className="h-3.5 w-3.5" /> {c.phone}
              </div>
            )}
          </div>
        </ABMCard>
      ))}
    </ABMPage>
  );
}
