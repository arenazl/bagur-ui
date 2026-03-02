import { useEffect, useState } from 'react';
import {
  UsersIcon,
  PhoneIcon,
  EnvelopeIcon,
  EyeIcon,
  UserPlusIcon,
  ChatBubbleLeftIcon,
  StarIcon,
  CalendarIcon,
  MapPinIcon,
  ScaleIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';
import { contactosAPI } from '../services/api';
import { Contacto, CONTACTO_STATUS } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import {
  ABMPage,
  ABMTable,
  ABMTableColumn,
  ABMTableAction,
  ABMCard,
} from '../components/ui/ABMPage';

export default function Contactos() {
  const [contactos, setContactos] = useState<Contacto[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const { config } = useTheme();

  useEffect(() => {
    fetchContactos();
  }, [filter, search]);

  const fetchContactos = async () => {
    try {
      const params: Record<string, string> = {};
      if (filter) params.status = filter;
      if (search) params.search = search;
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

  const columns: ABMTableColumn<Contacto>[] = [
    {
      key: 'name',
      header: 'Nombre',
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
      key: 'status',
      header: 'Estado',
      sortable: true,
      sortValue: (c) => c.status,
      render: (c) => getStatusBadge(c.status),
    },
    {
      key: 'source',
      header: 'Origen',
      sortable: true,
      sortValue: (c) => c.source,
      render: (c) => (
        <span style={{ color: 'var(--color-text-secondary)' }}>{c.source}</span>
      ),
    },
    {
      key: 'budget',
      header: 'Presupuesto',
      sortable: true,
      sortValue: (c) => c.budget_min ?? 0,
      render: (c) =>
        c.budget_min && c.budget_max ? (
          <span>
            {c.currency} {c.budget_min.toLocaleString()} - {c.budget_max.toLocaleString()}
          </span>
        ) : (
          <span style={{ color: 'var(--color-text-secondary)', opacity: 0.6 }}>Sin definir</span>
        ),
    },
  ];

  const CONTACTO_FILTER_CONFIG: Record<string, { icon: React.ReactNode; color: string }> = {
    nuevo: { icon: <UserPlusIcon className="h-3.5 w-3.5" />, color: config.primary },
    contactado: { icon: <ChatBubbleLeftIcon className="h-3.5 w-3.5" />, color: config.warning },
    interesado: { icon: <StarIcon className="h-3.5 w-3.5" />, color: '#a78bfa' },
    visita_agendada: { icon: <CalendarIcon className="h-3.5 w-3.5" />, color: '#818cf8' },
    visitado: { icon: <MapPinIcon className="h-3.5 w-3.5" />, color: '#22d3ee' },
    negociando: { icon: <ScaleIcon className="h-3.5 w-3.5" />, color: '#fb923c' },
    convertido: { icon: <CheckCircleIcon className="h-3.5 w-3.5" />, color: config.success },
    perdido: { icon: <XCircleIcon className="h-3.5 w-3.5" />, color: config.danger },
  };

  const statusFilterPills = (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => setFilter('')}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 active:scale-95"
        style={{
          backgroundColor: !filter ? 'var(--color-primary)' : 'var(--color-background)',
          color: !filter ? 'var(--color-primary-foreground)' : 'var(--color-text-secondary)',
          border: `1px solid ${!filter ? 'var(--color-primary)' : 'var(--color-border)'}`,
        }}
      >
        Todos
      </button>
      {CONTACTO_STATUS.map((status) => {
        const cfg = CONTACTO_FILTER_CONFIG[status.value];
        const isActive = filter === status.value;
        return (
          <button
            key={status.value}
            onClick={() => setFilter(status.value)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 active:scale-95"
            style={{
              backgroundColor: isActive ? `${cfg?.color}20` : 'var(--color-background)',
              color: isActive ? cfg?.color : 'var(--color-text-secondary)',
              border: `1px solid ${isActive ? cfg?.color : 'var(--color-border)'}`,
            }}
          >
            {cfg?.icon}
            {status.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <ABMPage
      title="Contactos"
      icon={<UsersIcon className="h-5 w-5" />}
      buttonLabel="Nuevo Contacto"
      onAdd={() => {/* TODO */}}
      searchPlaceholder="Buscar por nombre, email o telefono..."
      searchValue={search}
      onSearchChange={setSearch}
      loading={loading}
      isEmpty={contactos.length === 0}
      emptyMessage="No hay contactos registrados"
      defaultViewMode="table"
      secondaryFilters={statusFilterPills}
      tableView={
        <ABMTable
          data={contactos}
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
      {contactos.map((c, i) => (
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
                <p className="font-medium text-sm" style={{ color: 'var(--color-text)' }}>
                  {c.first_name} {c.last_name}
                </p>
                <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  {c.source}
                </p>
              </div>
            </div>
            {getStatusBadge(c.status)}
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
            {c.budget_min && c.budget_max ? (
              <div className="text-xs mt-2 font-medium" style={{ color: 'var(--color-text)' }}>
                {c.currency} {c.budget_min.toLocaleString()} - {c.budget_max.toLocaleString()}
              </div>
            ) : null}
          </div>
        </ABMCard>
      ))}
    </ABMPage>
  );
}
