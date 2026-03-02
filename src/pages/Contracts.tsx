import { useState, useEffect } from 'react';
import {
  DocumentTextIcon,
  EyeIcon,
  DocumentArrowDownIcon,
  CurrencyDollarIcon,
  CalendarDaysIcon,
  UserIcon,
  BuildingOfficeIcon,
  HashtagIcon,
  BookmarkIcon,
  ClipboardDocumentCheckIcon,
  CheckBadgeIcon,
  XCircleIcon,
  DocumentCheckIcon,
  PencilSquareIcon,
} from '@heroicons/react/24/outline';
import DocumentUpload from '../components/DocumentUpload';
import { contractsAPI, documentsAPI } from '../services/api';
import { Contract, CONTRACT_STATUS } from '../types';
import {
  ABMPage,
  ABMTable,
  ABMTableColumn,
  ABMTableAction,
  ABMCard,
  ABMField,
  ABMFieldGrid,
  ABMDivider,
} from '../components/ui/ABMPage';
import { useTheme } from '../contexts/ThemeContext';
import { toast } from 'sonner';

// ── Constants ───────────────────────────────────────────────────────────────

const CONTRACT_TYPES = [
  { value: 'fideicomiso', label: 'Fideicomiso' },
  { value: 'boleto', label: 'Boleto' },
  { value: 'escritura', label: 'Escritura' },
];

// ── Badge helpers ───────────────────────────────────────────────────────────

interface Document {
  id: number;
  filename: string;
  file_url: string;
  file_type: string;
  file_size: number;
  document_type: string;
  description?: string;
  created_at: string;
}

const getStatusBadge = (status: string) => {
  const colors: Record<string, string> = {
    reserva: 'bg-yellow-100 text-yellow-800',
    boleto: 'bg-blue-100 text-blue-800',
    activo: 'bg-green-100 text-green-800',
    completado: 'bg-emerald-100 text-emerald-800',
    cancelado: 'bg-red-100 text-red-800',
  };
  const label = CONTRACT_STATUS.find((s) => s.value === status)?.label || status;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}
    >
      {label}
    </span>
  );
};

const getTypeBadge = (type: string) => {
  const colors: Record<string, string> = {
    fideicomiso: 'bg-purple-100 text-purple-800',
    boleto: 'bg-indigo-100 text-indigo-800',
    escritura: 'bg-emerald-100 text-emerald-800',
  };
  const label = CONTRACT_TYPES.find((t) => t.value === type)?.label || type;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[type] || 'bg-gray-100'}`}
    >
      {label}
    </span>
  );
};

// ── Stats card component ────────────────────────────────────────────────────

function StatCard({
  label,
  count,
  iconBg,
  iconColor,
}: {
  label: string;
  count: number;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div
      className="rounded-xl p-4 transition-all duration-200"
      style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}
    >
      <div className="flex items-center gap-3">
        <div className={`flex-shrink-0 rounded-lg p-2.5 ${iconBg}`}>
          <DocumentTextIcon className={`h-5 w-5 ${iconColor}`} />
        </div>
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
            {label}
          </p>
          <p className="text-xl font-bold" style={{ color: 'var(--color-text)' }}>
            {count}
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Main component ──────────────────────────────────────────────────────────

export default function Contracts() {
  const { config } = useTheme();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);

  // ── Load contracts ──

  useEffect(() => {
    loadContracts();
  }, []);

  const loadContracts = async () => {
    setLoading(true);
    try {
      const response = await contractsAPI.list();
      setContracts(response.data);
    } catch (error) {
      console.error('Error loading contracts:', error);
      toast.error('Error al cargar contratos');
    } finally {
      setLoading(false);
    }
  };

  // ── Document loading ──

  const loadDocuments = async (contractId: number) => {
    setLoadingDocs(true);
    try {
      const response = await documentsAPI.list('contract', contractId);
      setDocuments(response.data);
    } catch (error) {
      console.error('Error loading documents:', error);
      setDocuments([]);
    } finally {
      setLoadingDocs(false);
    }
  };

  const openContractDetail = (contract: Contract) => {
    setSelectedContract(contract);
    loadDocuments(contract.id);
  };

  const closeContractDetail = () => {
    setSelectedContract(null);
    setDocuments([]);
  };

  // ── Filtering ──

  const filteredContracts = contracts.filter((contract) => {
    if (statusFilter && contract.status !== statusFilter) return false;
    if (typeFilter && contract.contract_type !== typeFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        contract.contract_number.toLowerCase().includes(q) ||
        (contract.client_name || '').toLowerCase().includes(q) ||
        (contract.project_name || '').toLowerCase().includes(q) ||
        (contract.unit_code || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  // ── Table columns ──

  const columns: ABMTableColumn<Contract>[] = [
    {
      key: 'contract_number',
      header: 'Contrato',
      sortable: true,
      render: (c) => (
        <div>
          <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
            {c.contract_number}
          </div>
          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {c.reservation_date ? `Reserva: ${new Date(c.reservation_date).toLocaleDateString('es-AR')}` : ''}
          </div>
        </div>
      ),
    },
    {
      key: 'unit',
      header: 'Unidad / Proyecto',
      sortable: true,
      sortValue: (c) => c.unit_code || '',
      render: (c) => (
        <div>
          <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
            {c.unit_code || '-'}
          </div>
          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {c.project_name || '-'}
          </div>
        </div>
      ),
    },
    {
      key: 'client_name',
      header: 'Cliente',
      sortable: true,
      render: (c) => (
        <span className="text-sm" style={{ color: 'var(--color-text)' }}>
          {c.client_name || '-'}
        </span>
      ),
    },
    {
      key: 'contract_type',
      header: 'Tipo',
      sortable: true,
      render: (c) => getTypeBadge(c.contract_type),
    },
    {
      key: 'total_price',
      header: 'Monto',
      sortable: true,
      render: (c) => (
        <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
          {c.currency} ${Number(c.total_price).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      render: (c) => getStatusBadge(c.status),
    },
  ];

  // ── Filter pills (secondaryFilters) ──

  const STATUS_FILTER_CFG: Record<string, { icon: React.ReactNode; color: string }> = {
    reserva: { icon: <BookmarkIcon className="h-3.5 w-3.5" />, color: '#a78bfa' },
    boleto: { icon: <ClipboardDocumentCheckIcon className="h-3.5 w-3.5" />, color: config.warning },
    activo: { icon: <CheckBadgeIcon className="h-3.5 w-3.5" />, color: config.success },
    completado: { icon: <DocumentCheckIcon className="h-3.5 w-3.5" />, color: config.primary },
    cancelado: { icon: <XCircleIcon className="h-3.5 w-3.5" />, color: config.danger },
  };

  const TYPE_FILTER_CFG: Record<string, { icon: React.ReactNode; color: string }> = {
    fideicomiso: { icon: <BookmarkIcon className="h-3.5 w-3.5" />, color: '#a78bfa' },
    boleto: { icon: <PencilSquareIcon className="h-3.5 w-3.5" />, color: config.warning },
    escritura: { icon: <DocumentTextIcon className="h-3.5 w-3.5" />, color: config.success },
  };

  const filterPills = (
    <div className="flex flex-wrap gap-4">
      <div>
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
          Estado
        </label>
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
          {CONTRACT_STATUS.map((s) => {
            const cfg = STATUS_FILTER_CFG[s.value];
            const isActive = statusFilter === s.value;
            return (
              <button
                key={s.value}
                onClick={() => setStatusFilter(s.value)}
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
        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>
          Tipo
        </label>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setTypeFilter('')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 active:scale-95"
            style={{
              backgroundColor: !typeFilter ? 'var(--color-primary)' : 'var(--color-background)',
              color: !typeFilter ? 'var(--color-primary-foreground)' : 'var(--color-text-secondary)',
              border: `1px solid ${!typeFilter ? 'var(--color-primary)' : 'var(--color-border)'}`,
            }}
          >
            Todos
          </button>
          {CONTRACT_TYPES.map((t) => {
            const cfg = TYPE_FILTER_CFG[t.value];
            const isActive = typeFilter === t.value;
            return (
              <button
                key={t.value}
                onClick={() => setTypeFilter(t.value)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 active:scale-95"
                style={{
                  backgroundColor: isActive ? `${cfg?.color}20` : 'var(--color-background)',
                  color: isActive ? cfg?.color : 'var(--color-text-secondary)',
                  border: `1px solid ${isActive ? cfg?.color : 'var(--color-border)'}`,
                }}
              >
                {cfg?.icon}
                {t.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  // ── Stats cards row ──

  const statsRow = (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <StatCard
        label="Reservas"
        count={contracts.filter((c) => c.status === 'reserva').length}
        iconBg="bg-purple-100"
        iconColor="text-purple-600"
      />
      <StatCard
        label="Boletos"
        count={contracts.filter((c) => c.status === 'boleto').length}
        iconBg="bg-indigo-100"
        iconColor="text-indigo-600"
      />
      <StatCard
        label="Activos"
        count={contracts.filter((c) => c.status === 'activo').length}
        iconBg="bg-green-100"
        iconColor="text-green-600"
      />
      <StatCard
        label="Completados"
        count={contracts.filter((c) => c.status === 'completado').length}
        iconBg="bg-emerald-100"
        iconColor="text-emerald-600"
      />
    </div>
  );

  // ── Sheet content (contract detail) ──

  const sheetDetailContent = selectedContract ? (
    <div className="space-y-5">
      <ABMFieldGrid columns={2}>
        <ABMField
          label="Unidad"
          value={selectedContract.unit_code || '-'}
          icon={<HashtagIcon className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />}
        />
        <ABMField
          label="Tipo"
          value={getTypeBadge(selectedContract.contract_type)}
          icon={<DocumentTextIcon className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />}
        />
        <ABMField
          label="Monto Total"
          value={`${selectedContract.currency} $${Number(selectedContract.total_price).toLocaleString()}`}
          icon={<CurrencyDollarIcon className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />}
        />
        <ABMField
          label="Estado"
          value={getStatusBadge(selectedContract.status)}
          icon={<DocumentTextIcon className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />}
        />
        <ABMField
          label="Cliente"
          value={selectedContract.client_name || '-'}
          icon={<UserIcon className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />}
        />
        <ABMField
          label="Proyecto"
          value={selectedContract.project_name || '-'}
          icon={<BuildingOfficeIcon className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />}
        />
        <ABMField
          label="Total Pagado"
          value={`${selectedContract.currency} $${Number(selectedContract.total_paid).toLocaleString()}`}
          icon={<CurrencyDollarIcon className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />}
        />
        {selectedContract.estimated_delivery_date && (
          <ABMField
            label="Entrega Estimada"
            value={new Date(selectedContract.estimated_delivery_date).toLocaleDateString('es-AR')}
            icon={<CalendarDaysIcon className="h-4 w-4" style={{ color: 'var(--color-primary)' }} />}
          />
        )}
      </ABMFieldGrid>

      <ABMDivider title="Documentos Adjuntos" />

      {loadingDocs ? (
        <div className="flex justify-center py-8">
          <div
            className="animate-spin rounded-full h-8 w-8 border-4 border-t-transparent"
            style={{ borderColor: 'var(--color-border)', borderTopColor: 'var(--color-primary)' }}
          />
        </div>
      ) : (
        <DocumentUpload
          entityType="contract"
          entityId={selectedContract.id}
          documents={documents}
          onDocumentsChange={() => loadDocuments(selectedContract.id)}
        />
      )}
    </div>
  ) : null;

  const sheetFooterContent = (
    <div className="flex justify-end">
      <button
        onClick={closeContractDetail}
        className="px-5 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200 hover:scale-105 active:scale-95"
        style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
      >
        Cerrar
      </button>
    </div>
  );

  // ── Render ──

  return (
      <ABMPage
        title="Contratos"
        topContent={statsRow}
        icon={<DocumentTextIcon className="h-5 w-5" />}
        buttonLabel="Nueva Reserva"
        onAdd={() => {/* TODO: open create form */}}
        searchPlaceholder="Buscar por numero, cliente, proyecto o unidad..."
        searchValue={search}
        onSearchChange={setSearch}
        loading={loading}
        isEmpty={filteredContracts.length === 0}
        emptyMessage="No hay contratos que coincidan con los filtros"
        defaultViewMode="table"
        secondaryFilters={filterPills}
        sheetOpen={!!selectedContract}
        sheetTitle={selectedContract?.contract_number || ''}
        sheetDescription={
          selectedContract
            ? `${selectedContract.client_name || ''} - ${selectedContract.project_name || ''}`
            : undefined
        }
        sheetContent={sheetDetailContent}
        sheetFooter={sheetFooterContent}
        onSheetClose={closeContractDetail}
        tableView={
          <ABMTable
            data={filteredContracts}
            columns={columns}
            keyExtractor={(c) => c.id}
            onRowClick={openContractDetail}
            defaultSortKey="contract_number"
            defaultSortDirection="desc"
            actions={(c) => (
              <>
                <ABMTableAction
                  icon={<EyeIcon className="h-4 w-4" />}
                  onClick={() => openContractDetail(c)}
                  title="Ver detalles y documentos"
                />
                <ABMTableAction
                  icon={<DocumentArrowDownIcon className="h-4 w-4" />}
                  onClick={() => {/* TODO: download contract */}}
                  title="Descargar contrato"
                />
              </>
            )}
          />
        }
      >
        {filteredContracts.map((contract, i) => (
          <ABMCard key={contract.id} index={i} onClick={() => openContractDetail(contract)}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
                >
                  <DocumentTextIcon className="h-5 w-5" style={{ color: 'var(--color-primary)' }} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm truncate" style={{ color: 'var(--color-text)' }}>
                    {contract.contract_number}
                  </h3>
                  <p className="text-xs truncate" style={{ color: 'var(--color-text-secondary)' }}>
                    {contract.client_name || '-'}
                  </p>
                </div>
              </div>
              {getStatusBadge(contract.status)}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <BuildingOfficeIcon className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }} />
                <span className="text-sm truncate" style={{ color: 'var(--color-text)' }}>
                  {contract.unit_code || '-'} - {contract.project_name || '-'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <CurrencyDollarIcon className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }} />
                <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                  {contract.currency} ${Number(contract.total_price).toLocaleString()}
                </span>
              </div>

              {contract.reservation_date && (
                <div className="flex items-center gap-2">
                  <CalendarDaysIcon className="h-4 w-4 flex-shrink-0" style={{ color: 'var(--color-text-secondary)' }} />
                  <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    Reserva: {new Date(contract.reservation_date).toLocaleDateString('es-AR')}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-3 pt-2 border-t flex items-center justify-between" style={{ borderColor: 'var(--color-border)' }}>
              {getTypeBadge(contract.contract_type)}
              {contract.estimated_delivery_date && (
                <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  Entrega: {new Date(contract.estimated_delivery_date).toLocaleDateString('es-AR')}
                </span>
              )}
            </div>
          </ABMCard>
        ))}
      </ABMPage>
  );
}
