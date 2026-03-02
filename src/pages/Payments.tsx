import { useState, useEffect } from 'react';
import {
  CurrencyDollarIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  BanknotesIcon,
} from '@heroicons/react/24/outline';
import { useTheme } from '../contexts/ThemeContext';
import { paymentsAPI } from '../services/api';
import { Payment, PAYMENT_STATUS } from '../types';
import {
  ABMPage,
  ABMTable,
  ABMTableColumn,
  ABMTableAction,
  ABMCard,
  ABMSheetFooter,
  ABMSelect,
  ABMInput,
  ABMTextarea,
} from '../components/ui/ABMPage';
import { toast } from 'sonner';

// ─── Status Badge ───────────────────────────────────────────────────────────

const getStatusBadge = (status: string) => {
  const colors: Record<string, string> = {
    pagado: 'bg-green-100 text-green-800',
    pendiente: 'bg-yellow-100 text-yellow-800',
    parcial: 'bg-blue-100 text-blue-800',
    vencido: 'bg-red-100 text-red-800',
    cancelado: 'bg-gray-100 text-gray-800',
  };
  const icons: Record<string, JSX.Element> = {
    pagado: <CheckCircleIcon className="h-4 w-4 mr-1" />,
    pendiente: <ClockIcon className="h-4 w-4 mr-1" />,
    vencido: <ExclamationTriangleIcon className="h-4 w-4 mr-1" />,
  };
  const label = PAYMENT_STATUS.find((s) => s.value === status)?.label || status;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}
    >
      {icons[status]}
      {label}
    </span>
  );
};

// ─── Stats Cards Component ──────────────────────────────────────────────────

function StatsCards({
  totalPagado,
  totalPendiente,
  totalVencido,
  pendingCount,
}: {
  totalPagado: number;
  totalPendiente: number;
  totalVencido: number;
  pendingCount: number;
}) {
  const formatAmount = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`;
    return `$${val.toLocaleString()}`;
  };

  const cards = [
    {
      label: 'Cobrado',
      value: formatAmount(totalPagado),
      icon: <CheckCircleIcon className="h-6 w-6 text-green-600" />,
      bg: 'bg-green-100',
    },
    {
      label: 'Pendiente',
      value: formatAmount(totalPendiente),
      icon: <ClockIcon className="h-6 w-6 text-yellow-600" />,
      bg: 'bg-yellow-100',
    },
    {
      label: 'Vencido',
      value: formatAmount(totalVencido),
      icon: <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />,
      bg: 'bg-red-100',
    },
    {
      label: 'Pendientes',
      value: `${pendingCount} cuotas`,
      icon: <CurrencyDollarIcon className="h-6 w-6 text-blue-600" />,
      bg: 'bg-blue-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl p-5 transition-all duration-200"
          style={{
            backgroundColor: 'var(--color-card)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div className="flex items-center">
            <div className={`flex-shrink-0 rounded-lg ${card.bg} p-3`}>
              {card.icon}
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                {card.label}
              </p>
              <p className="text-2xl font-bold" style={{ color: 'var(--color-text)' }}>
                {card.value}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Status Filter Pills ────────────────────────────────────────────────────

function StatusFilters({
  filter,
  onFilterChange,
  config,
}: {
  filter: string;
  onFilterChange: (value: string) => void;
  config: ReturnType<typeof useTheme>['config'];
}) {
  const PAYMENT_FILTER_CFG: Record<string, { icon: React.ReactNode; color: string }> = {
    pagado: { icon: <CheckCircleIcon className="h-3.5 w-3.5" />, color: config.success },
    pendiente: { icon: <ClockIcon className="h-3.5 w-3.5" />, color: config.warning },
    parcial: { icon: <CurrencyDollarIcon className="h-3.5 w-3.5" />, color: config.primary },
    vencido: { icon: <ExclamationTriangleIcon className="h-3.5 w-3.5" />, color: config.danger },
    cancelado: { icon: <ClockIcon className="h-3.5 w-3.5" />, color: '#94a3b8' },
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onFilterChange('')}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 active:scale-95"
        style={{
          backgroundColor: !filter ? 'var(--color-primary)' : 'var(--color-background)',
          color: !filter ? 'var(--color-primary-foreground)' : 'var(--color-text-secondary)',
          border: `1px solid ${!filter ? 'var(--color-primary)' : 'var(--color-border)'}`,
        }}
      >
        Todos
      </button>
      {PAYMENT_STATUS.map((status) => {
        const cfg = PAYMENT_FILTER_CFG[status.value];
        const isActive = filter === status.value;
        return (
          <button
            key={status.value}
            onClick={() => onFilterChange(status.value)}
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
}

// ─── Main Component ─────────────────────────────────────────────────────────

export default function Payments() {
  const { config } = useTheme();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [sheetOpen, setSheetOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('transferencia');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentNotes, setPaymentNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // ── Load payments ──

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    setLoading(true);
    try {
      const response = await paymentsAPI.list();
      setPayments(response.data);
    } catch (error) {
      console.error('Error loading payments:', error);
      toast.error('Error al cargar pagos');
    } finally {
      setLoading(false);
    }
  };

  // ── Computed values ──

  const filteredPayments = payments.filter((payment) => {
    if (filter && payment.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        (payment.client_name || '').toLowerCase().includes(q) ||
        (payment.contract_number || '').toLowerCase().includes(q) ||
        (payment.project_name || '').toLowerCase().includes(q) ||
        (payment.unit_code || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const totalPagado = payments
    .filter((p) => p.status === 'pagado')
    .reduce((acc, p) => acc + Number(p.amount_paid || p.original_amount), 0);

  const totalPendiente = payments
    .filter((p) => p.status === 'pendiente')
    .reduce((acc, p) => acc + Number(p.original_amount), 0);

  const totalVencido = payments
    .filter((p) => p.status === 'vencido')
    .reduce((acc, p) => acc + Number(p.original_amount), 0);

  // ── Handlers ──

  const handleRegisterPayment = (payment: Payment) => {
    setSelectedPayment(payment);
    setPaymentMethod('transferencia');
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setPaymentNotes('');
    setSheetOpen(true);
  };

  const confirmPayment = async () => {
    if (!selectedPayment) return;
    setSaving(true);
    try {
      await paymentsAPI.update(selectedPayment.id, {
        status: 'pagado',
        payment_date: paymentDate,
        amount_paid: selectedPayment.original_amount,
        payment_method: paymentMethod,
        notes: paymentNotes || undefined,
      });
      toast.success('Pago registrado correctamente');
      setSheetOpen(false);
      setSelectedPayment(null);
      loadPayments();
    } catch (error) {
      console.error('Error confirming payment:', error);
      toast.error('Error al registrar el pago');
    } finally {
      setSaving(false);
    }
  };

  const handleSheetClose = () => {
    setSheetOpen(false);
    setSelectedPayment(null);
  };

  // ── Table columns ──

  const columns: ABMTableColumn<Payment>[] = [
    {
      key: 'client_name',
      header: 'Cliente / Unidad',
      sortable: true,
      sortValue: (p) => p.client_name || '',
      render: (p) => (
        <div>
          <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
            {p.client_name || '-'}
          </div>
          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {p.unit_code || '-'} - {p.project_name || '-'}
          </div>
        </div>
      ),
    },
    {
      key: 'payment_type',
      header: 'Tipo / Contrato',
      sortable: true,
      sortValue: (p) => p.payment_type,
      render: (p) => (
        <div>
          <div className="text-sm" style={{ color: 'var(--color-text)' }}>
            {p.payment_type === 'cuota' ? `Cuota ${p.payment_number || ''}` : p.payment_type}
          </div>
          <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            {p.contract_number || '-'}
          </div>
        </div>
      ),
    },
    {
      key: 'original_amount',
      header: 'Monto',
      sortable: true,
      sortValue: (p) => Number(p.original_amount),
      render: (p) => (
        <div className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
          {p.currency} ${Number(p.original_amount).toLocaleString()}
        </div>
      ),
    },
    {
      key: 'due_date',
      header: 'Vencimiento',
      sortable: true,
      sortValue: (p) => p.due_date,
      render: (p) => (
        <div>
          <div className="text-sm" style={{ color: 'var(--color-text)' }}>
            {new Date(p.due_date).toLocaleDateString('es-AR')}
          </div>
          {p.payment_date && (
            <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
              Pagado: {new Date(p.payment_date).toLocaleDateString('es-AR')}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Estado',
      sortable: true,
      sortValue: (p) => p.status,
      render: (p) => getStatusBadge(p.status),
    },
  ];

  // ── Sheet content ──

  const sheetContent = selectedPayment ? (
    <div className="space-y-4">
      <div
        className="p-4 rounded-xl"
        style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
      >
        <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
          Cliente
        </p>
        <p className="font-medium" style={{ color: 'var(--color-text)' }}>
          {selectedPayment.client_name || '-'}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div
          className="p-4 rounded-xl"
          style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
        >
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Tipo
          </p>
          <p className="font-medium" style={{ color: 'var(--color-text)' }}>
            {selectedPayment.payment_type === 'cuota'
              ? `Cuota ${selectedPayment.payment_number || ''}`
              : selectedPayment.payment_type}
          </p>
        </div>
        <div
          className="p-4 rounded-xl"
          style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
        >
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Monto
          </p>
          <p className="font-medium" style={{ color: 'var(--color-text)' }}>
            {selectedPayment.currency} ${Number(selectedPayment.original_amount).toLocaleString()}
          </p>
        </div>
      </div>
      <ABMSelect
        label="Metodo de Pago"
        value={paymentMethod}
        onChange={(e) => setPaymentMethod(e.target.value)}
        options={[
          { value: 'transferencia', label: 'Transferencia Bancaria' },
          { value: 'efectivo', label: 'Efectivo' },
          { value: 'cheque', label: 'Cheque' },
          { value: 'tarjeta', label: 'Tarjeta de Credito' },
        ]}
      />
      <ABMInput
        label="Fecha de Pago"
        type="date"
        value={paymentDate}
        onChange={(e) => setPaymentDate(e.target.value)}
      />
      <ABMTextarea
        label="Observaciones"
        rows={3}
        placeholder="Notas adicionales..."
        value={paymentNotes}
        onChange={(e) => setPaymentNotes(e.target.value)}
      />
    </div>
  ) : null;

  // ── Render ──

  const statsContent = (
    <StatsCards
      totalPagado={totalPagado}
      totalPendiente={totalPendiente}
      totalVencido={totalVencido}
      pendingCount={payments.filter((p) => p.status === 'pendiente').length}
    />
  );

  return (
      <ABMPage
        title="Cobranzas"
        topContent={statsContent}
        icon={<BanknotesIcon className="h-5 w-5" />}
        buttonLabel="Registrar Pago"
        onAdd={() => {/* TODO: open new payment form */}}
        searchPlaceholder="Buscar por cliente, contrato, proyecto..."
        searchValue={search}
        onSearchChange={setSearch}
        loading={loading}
        isEmpty={filteredPayments.length === 0}
        emptyMessage="No se encontraron pagos"
        defaultViewMode="table"
        secondaryFilters={
          <StatusFilters filter={filter} onFilterChange={setFilter} config={config} />
        }
        sheetOpen={sheetOpen}
        sheetTitle="Registrar Pago"
        sheetDescription={
          selectedPayment
            ? `${selectedPayment.contract_number || ''} - ${selectedPayment.project_name || ''}`
            : undefined
        }
        sheetContent={sheetContent}
        sheetFooter={
          <ABMSheetFooter
            onCancel={handleSheetClose}
            onSave={confirmPayment}
            saveLabel="Confirmar Pago"
            saving={saving}
          />
        }
        onSheetClose={handleSheetClose}
        tableView={
          <ABMTable
            data={filteredPayments}
            columns={columns}
            keyExtractor={(p) => p.id}
            defaultSortKey="due_date"
            defaultSortDirection="desc"
            onRowClick={(p) => {
              if (p.status !== 'pagado') handleRegisterPayment(p);
            }}
            actions={(p) =>
              p.status !== 'pagado' ? (
                <ABMTableAction
                  icon={<CurrencyDollarIcon className="h-4 w-4" />}
                  onClick={() => handleRegisterPayment(p)}
                  title="Cobrar"
                />
              ) : (
                <span
                  className="text-sm px-2"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  {p.payment_method || ''}
                </span>
              )
            }
          />
        }
      >
        {filteredPayments.map((payment, i) => (
          <ABMCard
            key={payment.id}
            index={i}
            onClick={
              payment.status !== 'pagado'
                ? () => handleRegisterPayment(payment)
                : undefined
            }
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
                >
                  <span
                    className="text-sm font-medium"
                    style={{ color: 'var(--color-primary)' }}
                  >
                    {(payment.client_name || '-')
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate" style={{ color: 'var(--color-text)' }}>
                    {payment.client_name || '-'}
                  </p>
                  <p className="text-xs truncate" style={{ color: 'var(--color-text-secondary)' }}>
                    {payment.unit_code || '-'} - {payment.project_name || '-'}
                  </p>
                </div>
              </div>
              {getStatusBadge(payment.status)}
            </div>

            <div className="mt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  {payment.payment_type === 'cuota'
                    ? `Cuota ${payment.payment_number || ''}`
                    : payment.payment_type}{' '}
                  ({payment.contract_number || '-'})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold" style={{ color: 'var(--color-text)' }}>
                  {payment.currency} ${Number(payment.original_amount).toLocaleString()}
                </span>
                <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  Venc: {new Date(payment.due_date).toLocaleDateString('es-AR')}
                </span>
              </div>
              {payment.payment_date && (
                <div className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                  Pagado: {new Date(payment.payment_date).toLocaleDateString('es-AR')} - {payment.payment_method}
                </div>
              )}
            </div>

            {payment.status !== 'pagado' && (
              <div className="mt-3 pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRegisterPayment(payment);
                  }}
                  className="w-full py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95"
                  style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
                >
                  Cobrar
                </button>
              </div>
            )}
          </ABMCard>
        ))}
      </ABMPage>
  );
}
