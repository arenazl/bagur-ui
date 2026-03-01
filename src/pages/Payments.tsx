import { useState } from 'react';
import {
  PlusIcon,
  CurrencyDollarIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';
import SideModal from '../components/SideModal';

interface Payment {
  id: number;
  contract_number: string;
  client_name: string;
  unit_number: string;
  project_name: string;
  concept: string;
  amount: number;
  currency: string;
  due_date: string;
  paid_date?: string;
  status: 'pagado' | 'pendiente' | 'vencido';
  payment_method?: string;
}

const mockPayments: Payment[] = [
  {
    id: 1,
    contract_number: 'CTR-2024-001',
    client_name: 'Roberto Martinez',
    unit_number: '201',
    project_name: 'Torre Mirador',
    concept: 'Cuota 3/24',
    amount: 2500000,
    currency: 'ARS',
    due_date: '2024-11-15',
    paid_date: '2024-11-14',
    status: 'pagado',
    payment_method: 'Transferencia',
  },
  {
    id: 2,
    contract_number: 'CTR-2024-001',
    client_name: 'Roberto Martinez',
    unit_number: '201',
    project_name: 'Torre Mirador',
    concept: 'Cuota 4/24',
    amount: 2575000,
    currency: 'ARS',
    due_date: '2024-12-15',
    status: 'pendiente',
  },
  {
    id: 3,
    contract_number: 'CTR-2024-002',
    client_name: 'Laura Fernandez',
    unit_number: '305',
    project_name: 'Edificio Sol',
    concept: 'Sena 10%',
    amount: 12000,
    currency: 'USD',
    due_date: '2024-11-05',
    status: 'vencido',
  },
  {
    id: 4,
    contract_number: 'CTR-2024-003',
    client_name: 'Carlos Gomez',
    unit_number: '102',
    project_name: 'Torre Mirador',
    concept: 'Anticipo 30%',
    amount: 25500,
    currency: 'USD',
    due_date: '2024-10-20',
    paid_date: '2024-10-18',
    status: 'pagado',
    payment_method: 'Efectivo',
  },
  {
    id: 5,
    contract_number: 'CTR-2024-003',
    client_name: 'Carlos Gomez',
    unit_number: '102',
    project_name: 'Torre Mirador',
    concept: 'Cuota 1/24',
    amount: 2125000,
    currency: 'ARS',
    due_date: '2024-11-20',
    status: 'pendiente',
  },
];

const PAYMENT_STATUS = [
  { value: 'pagado', label: 'Pagado' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'vencido', label: 'Vencido' },
];

export default function Payments() {
  const [payments, setPayments] = useState<Payment[]>(mockPayments);
  const [loading] = useState(false);
  const [filter, setFilter] = useState('');
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pagado: 'bg-green-100 text-green-800',
      pendiente: 'bg-yellow-100 text-yellow-800',
      vencido: 'bg-red-100 text-red-800',
    };
    const icons: Record<string, JSX.Element> = {
      pagado: <CheckCircleIcon className="h-4 w-4 mr-1" />,
      pendiente: <ClockIcon className="h-4 w-4 mr-1" />,
      vencido: <ExclamationTriangleIcon className="h-4 w-4 mr-1" />,
    };
    const label = PAYMENT_STATUS.find(s => s.value === status)?.label || status;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
        {icons[status]}
        {label}
      </span>
    );
  };

  const filteredPayments = payments.filter(payment => {
    if (filter && payment.status !== filter) return false;
    return true;
  });

  const totalPagado = payments
    .filter(p => p.status === 'pagado')
    .reduce((acc, p) => acc + (p.currency === 'USD' ? p.amount * 1000 : p.amount), 0);

  const totalPendiente = payments
    .filter(p => p.status === 'pendiente')
    .reduce((acc, p) => acc + (p.currency === 'USD' ? p.amount * 1000 : p.amount), 0);

  const totalVencido = payments
    .filter(p => p.status === 'vencido')
    .reduce((acc, p) => acc + (p.currency === 'USD' ? p.amount * 1000 : p.amount), 0);

  const handleRegisterPayment = (payment: Payment) => {
    setSelectedPayment(payment);
    setShowRegisterModal(true);
  };

  const confirmPayment = () => {
    if (selectedPayment) {
      setPayments(payments.map(p =>
        p.id === selectedPayment.id
          ? { ...p, status: 'pagado' as const, paid_date: new Date().toISOString().split('T')[0], payment_method: 'Transferencia' }
          : p
      ));
      setShowRegisterModal(false);
      setSelectedPayment(null);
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
            Cobranzas
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Gestion de pagos y cuotas de clientes
          </p>
        </div>
        <div className="mt-4 flex gap-2 md:ml-4 md:mt-0">
          <button
            type="button"
            className="inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold shadow-sm transition-colors border"
            style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
          >
            <ArrowDownTrayIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
            Exportar
          </button>
          <button
            type="button"
            className="inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors"
            style={{ backgroundColor: 'var(--color-primary)' }}
          >
            <PlusIcon className="-ml-0.5 mr-1.5 h-5 w-5" aria-hidden="true" />
            Registrar Pago
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-green-100 p-3">
              <CheckCircleIcon className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Cobrado</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                ${(totalPagado / 1000000).toFixed(1)}M
              </p>
            </div>
          </div>
        </div>
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-yellow-100 p-3">
              <ClockIcon className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Pendiente</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                ${(totalPendiente / 1000000).toFixed(1)}M
              </p>
            </div>
          </div>
        </div>
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-red-100 p-3">
              <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Vencido</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                ${(totalVencido / 1000000).toFixed(1)}M
              </p>
            </div>
          </div>
        </div>
        <div className="shadow rounded-lg p-5 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
          <div className="flex items-center">
            <div className="flex-shrink-0 rounded-lg bg-blue-100 p-3">
              <CurrencyDollarIcon className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Este Mes</p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                {payments.filter(p => p.status === 'pendiente').length} cuotas
              </p>
            </div>
          </div>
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
          {PAYMENT_STATUS.map((status) => (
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

      {/* Payments Table */}
      <div className="shadow rounded-lg overflow-hidden transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
        <table className="min-w-full divide-y" style={{ borderColor: 'var(--color-border)' }}>
          <thead style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                Cliente / Unidad
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                Concepto
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                Monto
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                Vencimiento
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
            {filteredPayments.map((payment) => (
              <tr key={payment.id} className="transition-colors hover:opacity-80">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                    {payment.client_name}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    Unidad {payment.unit_number} - {payment.project_name}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm" style={{ color: 'var(--color-text)' }}>
                    {payment.concept}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    {payment.contract_number}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                    {payment.currency} ${payment.amount.toLocaleString()}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm" style={{ color: 'var(--color-text)' }}>
                    {new Date(payment.due_date).toLocaleDateString('es-AR')}
                  </div>
                  {payment.paid_date && (
                    <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                      Pagado: {new Date(payment.paid_date).toLocaleDateString('es-AR')}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(payment.status)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {payment.status !== 'pagado' && (
                    <button
                      onClick={() => handleRegisterPayment(payment)}
                      className="px-3 py-1 rounded-md text-white text-sm transition-colors"
                      style={{ backgroundColor: 'var(--color-primary)' }}
                    >
                      Cobrar
                    </button>
                  )}
                  {payment.status === 'pagado' && (
                    <span className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                      {payment.payment_method}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Side Modal Registrar Pago */}
      <SideModal
        isOpen={showRegisterModal && !!selectedPayment}
        onClose={() => setShowRegisterModal(false)}
        title="Registrar Pago"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowRegisterModal(false)}
              className="rounded-md px-3 py-2 text-sm font-semibold shadow-sm"
              style={{ color: 'var(--color-text)', backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirmPayment}
              className="rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm"
              style={{ backgroundColor: 'var(--color-primary)' }}
            >
              Confirmar Pago
            </button>
          </>
        }
      >
        {selectedPayment && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Cliente</p>
              <p className="font-medium" style={{ color: 'var(--color-text)' }}>{selectedPayment.client_name}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
                <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Concepto</p>
                <p className="font-medium" style={{ color: 'var(--color-text)' }}>{selectedPayment.concept}</p>
              </div>
              <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
                <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Monto</p>
                <p className="font-medium" style={{ color: 'var(--color-text)' }}>{selectedPayment.currency} ${selectedPayment.amount.toLocaleString()}</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                Metodo de Pago
              </label>
              <select
                className="w-full px-3 py-2 rounded-md border focus:outline-none"
                style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
              >
                <option value="transferencia">Transferencia Bancaria</option>
                <option value="efectivo">Efectivo</option>
                <option value="cheque">Cheque</option>
                <option value="tarjeta">Tarjeta de Credito</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                Fecha de Pago
              </label>
              <input
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2 rounded-md border focus:outline-none"
                style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1" style={{ color: 'var(--color-text)' }}>
                Observaciones
              </label>
              <textarea
                rows={3}
                className="w-full px-3 py-2 rounded-md border focus:outline-none"
                style={{ backgroundColor: 'var(--color-background)', borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                placeholder="Notas adicionales..."
              />
            </div>
          </div>
        )}
      </SideModal>
    </div>
  );
}
