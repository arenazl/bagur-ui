import { useState } from 'react';
import { PlusIcon, DocumentTextIcon, EyeIcon, DocumentArrowDownIcon, XMarkIcon } from '@heroicons/react/24/outline';
import DocumentUpload from '../components/DocumentUpload';
import { documentsAPI } from '../services/api';

interface Contract {
  id: number;
  contract_number: string;
  unit_number: string;
  project_name: string;
  client_name: string;
  contract_type: string;
  status: string;
  total_amount: number;
  currency: string;
  signed_date: string;
  delivery_date?: string;
}

// Mock data - will be replaced with API calls
const mockContracts: Contract[] = [
  {
    id: 1,
    contract_number: 'CTR-2024-001',
    unit_number: '201',
    project_name: 'Torre Mirador',
    client_name: 'Roberto Martinez',
    contract_type: 'boleto',
    status: 'vigente',
    total_amount: 95000,
    currency: 'USD',
    signed_date: '2024-03-15',
    delivery_date: '2025-12-30',
  },
  {
    id: 2,
    contract_number: 'CTR-2024-002',
    unit_number: '305',
    project_name: 'Edificio Sol',
    client_name: 'Laura Fernandez',
    contract_type: 'reserva',
    status: 'pendiente_firma',
    total_amount: 120000,
    currency: 'USD',
    signed_date: '2024-11-01',
  },
  {
    id: 3,
    contract_number: 'CTR-2024-003',
    unit_number: '102',
    project_name: 'Torre Mirador',
    client_name: 'Carlos Gomez',
    contract_type: 'boleto',
    status: 'vigente',
    total_amount: 85000,
    currency: 'USD',
    signed_date: '2024-02-20',
    delivery_date: '2025-06-15',
  },
  {
    id: 4,
    contract_number: 'CTR-2024-004',
    unit_number: '501',
    project_name: 'Las Acacias',
    client_name: 'Maria Inversora',
    contract_type: 'escritura',
    status: 'completado',
    total_amount: 150000,
    currency: 'USD',
    signed_date: '2024-01-10',
  },
];

const CONTRACT_STATUS = [
  { value: 'pendiente_firma', label: 'Pendiente Firma' },
  { value: 'vigente', label: 'Vigente' },
  { value: 'completado', label: 'Completado' },
  { value: 'cancelado', label: 'Cancelado' },
];

const CONTRACT_TYPES = [
  { value: 'reserva', label: 'Reserva' },
  { value: 'boleto', label: 'Boleto' },
  { value: 'escritura', label: 'Escritura' },
];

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

export default function Contracts() {
  const [contracts] = useState<Contract[]>(mockContracts);
  const [loading] = useState(false);
  const [filter, setFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);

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

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pendiente_firma: 'bg-yellow-100 text-yellow-800',
      vigente: 'bg-green-100 text-green-800',
      completado: 'bg-blue-100 text-blue-800',
      cancelado: 'bg-red-100 text-red-800',
    };
    const label = CONTRACT_STATUS.find(s => s.value === status)?.label || status;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
        {label}
      </span>
    );
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      reserva: 'bg-purple-100 text-purple-800',
      boleto: 'bg-indigo-100 text-indigo-800',
      escritura: 'bg-emerald-100 text-emerald-800',
    };
    const label = CONTRACT_TYPES.find(t => t.value === type)?.label || type;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[type] || 'bg-gray-100'}`}>
        {label}
      </span>
    );
  };

  const filteredContracts = contracts.filter(contract => {
    if (filter && contract.status !== filter) return false;
    if (typeFilter && contract.contract_type !== typeFilter) return false;
    return true;
  });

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
            Contratos
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Reservas, boletos de compraventa y escrituras
          </p>
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0">
          <button
            type="button"
            className="inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
            Nueva Reserva
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-purple-100 p-3">
              <DocumentTextIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Reservas</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                {contracts.filter(c => c.contract_type === 'reserva').length}
              </p>
            </div>
          </div>
        </div>
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-indigo-100 p-3">
              <DocumentTextIcon className="h-6 w-6 text-indigo-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Boletos</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                {contracts.filter(c => c.contract_type === 'boleto').length}
              </p>
            </div>
          </div>
        </div>
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-emerald-100 p-3">
              <DocumentTextIcon className="h-6 w-6 text-emerald-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Escrituras</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                {contracts.filter(c => c.contract_type === 'escritura').length}
              </p>
            </div>
          </div>
        </div>
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-green-100 p-3">
              <DocumentTextIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Vigentes</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                {contracts.filter(c => c.status === 'vigente').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="shadow rounded-lg p-4 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Estado</label>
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
              {CONTRACT_STATUS.map((status) => (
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
          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: 'var(--color-text-secondary)' }}>Tipo</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setTypeFilter('')}
                className="px-3 py-1 rounded-full text-sm font-medium transition-colors"
                style={{
                  backgroundColor: !typeFilter ? 'var(--color-sidebar-hover)' : 'var(--color-background)',
                  color: !typeFilter ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                }}
              >
                Todos
              </button>
              {CONTRACT_TYPES.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setTypeFilter(type.value)}
                  className="px-3 py-1 rounded-full text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: typeFilter === type.value ? 'var(--color-sidebar-hover)' : 'var(--color-background)',
                    color: typeFilter === type.value ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  }}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Contracts Table */}
      {filteredContracts.length === 0 ? (
        <div className="text-center py-12 shadow rounded-lg transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <DocumentTextIcon className="mx-auto h-12 w-12" style={{ color: 'var(--color-text-secondary)' }} />
          <h3 className="mt-2 text-sm font-semibold" style={{ color: 'var(--color-text)' }}>No hay contratos</h3>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>Comienza creando una nueva reserva.</p>
        </div>
      ) : (
        <div className="shadow rounded-lg overflow-hidden transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <table className="min-w-full divide-y" style={{ borderColor: 'var(--color-border)' }}>
            <thead style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Contrato
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Unidad / Proyecto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Monto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Estado
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
              {filteredContracts.map((contract) => (
                <tr key={contract.id} className="transition-colors hover:opacity-80">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                      {contract.contract_number}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                      Firmado: {new Date(contract.signed_date).toLocaleDateString('es-AR')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                      Unidad {contract.unit_number}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                      {contract.project_name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm" style={{ color: 'var(--color-text)' }}>
                      {contract.client_name}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getTypeBadge(contract.contract_type)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                      {contract.currency} ${contract.total_amount.toLocaleString()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(contract.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => openContractDetail(contract)}
                      className="mr-3 transition-colors"
                      style={{ color: 'var(--color-primary)' }}
                      title="Ver detalles y documentos"
                    >
                      <EyeIcon className="h-5 w-5" />
                    </button>
                    <button className="transition-colors" style={{ color: 'var(--color-text-secondary)' }}>
                      <DocumentArrowDownIcon className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Contract Detail Modal */}
      {selectedContract && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-end justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            {/* Overlay */}
            <div
              className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
              onClick={closeContractDetail}
            />

            {/* Modal */}
            <div className="inline-block align-bottom rounded-lg text-left overflow-hidden shadow-xl sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full relative"
              style={{ backgroundColor: 'var(--color-card)' }}
            >
              {/* Header */}
              <div className="px-6 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--color-border)' }}>
                <div>
                  <h3 className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                    {selectedContract.contract_number}
                  </h3>
                  <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                    {selectedContract.client_name} - {selectedContract.project_name}
                  </p>
                </div>
                <button
                  onClick={closeContractDetail}
                  className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <XMarkIcon className="h-6 w-6" style={{ color: 'var(--color-text-secondary)' }} />
                </button>
              </div>

              {/* Contract Info */}
              <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Unidad</p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>{selectedContract.unit_number}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Tipo</p>
                    <p className="text-sm">{getTypeBadge(selectedContract.contract_type)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Monto</p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--color-text)' }}>
                      {selectedContract.currency} ${selectedContract.total_amount.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Estado</p>
                    <p className="text-sm">{getStatusBadge(selectedContract.status)}</p>
                  </div>
                </div>
              </div>

              {/* Documents Section */}
              <div className="px-6 py-4">
                <h4 className="text-sm font-semibold mb-4" style={{ color: 'var(--color-text)' }}>
                  Documentos Adjuntos
                </h4>
                {loadingDocs ? (
                  <div className="flex justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: 'var(--color-primary)' }}></div>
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

              {/* Footer */}
              <div className="px-6 py-4 border-t flex justify-end" style={{ borderColor: 'var(--color-border)' }}>
                <button
                  onClick={closeContractDetail}
                  className="px-4 py-2 rounded-md text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: 'var(--color-sidebar-hover)',
                    color: 'var(--color-text)',
                  }}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
