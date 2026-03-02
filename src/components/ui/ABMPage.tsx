import { Fragment, ReactNode, useEffect, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import {
  MagnifyingGlassIcon,
  PlusIcon,
  Squares2X2Icon,
  ListBulletIcon,
  ArrowLeftIcon,
  PencilSquareIcon,
  TrashIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import SideModal from '../SideModal';

// ─── Types ────────────────────────────────────────────────────────────────────

type ViewMode = 'cards' | 'table';

// ─── Hook: useIsMobile ────────────────────────────────────────────────────────

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
}

// ─── Inject animations ───────────────────────────────────────────────────────

const ANIMATIONS_ID = 'abm-animations';
if (typeof document !== 'undefined' && !document.getElementById(ANIMATIONS_ID)) {
  const style = document.createElement('style');
  style.id = ANIMATIONS_ID;
  style.textContent = `
    @keyframes abm-fade-in-up {
      from { opacity: 0; transform: translateY(12px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes abm-ripple {
      0% { transform: scale(0); opacity: 0.5; }
      100% { transform: scale(2.5); opacity: 0; }
    }
    .abm-animate-in {
      animation: abm-fade-in-up 0.35s cubic-bezier(0.4, 0, 0.2, 1) both;
    }
    .abm-ripple {
      animation: abm-ripple 0.4s ease-out;
    }
    .abm-card-hover {
      transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1),
                  box-shadow 0.25s cubic-bezier(0.4, 0, 0.2, 1),
                  border-color 0.25s ease;
    }
    .abm-card-hover:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 25px rgba(0,0,0,0.1);
      border-color: var(--color-primary) !important;
    }
  `;
  document.head.appendChild(style);
}

// ─── ConfirmModal (internal) ─────────────────────────────────────────────────

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
}: ConfirmModalProps) {
  return (
    <Transition.Root show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-[60]" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
        </Transition.Child>
        <div className="fixed inset-0 z-10 flex items-center justify-center p-4">
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0 scale-95"
            enterTo="opacity-100 scale-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100 scale-100"
            leaveTo="opacity-0 scale-95"
          >
            <Dialog.Panel
              className="w-full max-w-sm rounded-xl p-6 shadow-xl"
              style={{ backgroundColor: 'var(--color-card)' }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'color-mix(in srgb, var(--color-danger) 20%, transparent)' }}>
                  <ExclamationTriangleIcon className="h-5 w-5" style={{ color: 'var(--color-danger)' }} />
                </div>
                <Dialog.Title className="text-lg font-semibold" style={{ color: 'var(--color-text)' }}>
                  {title}
                </Dialog.Title>
              </div>
              <p className="text-sm mb-6" style={{ color: 'var(--color-text-secondary)' }}>
                {message}
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-sm font-medium border transition-all hover:scale-105 active:scale-95"
                  style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
                >
                  {cancelText}
                </button>
                <button
                  onClick={() => { onConfirm(); onClose(); }}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-all hover:scale-105 active:scale-95 hover:brightness-110"
                  style={{ backgroundColor: 'var(--color-danger)' }}
                >
                  {confirmText}
                </button>
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition.Root>
  );
}

// ─── ABMPage ─────────────────────────────────────────────────────────────────

interface ABMPageProps {
  title: string;
  icon?: ReactNode;
  backLink?: string;
  buttonLabel?: string;
  buttonIcon?: ReactNode;
  onAdd?: () => void;
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters?: ReactNode;
  secondaryFilters?: ReactNode;
  headerActions?: ReactNode;
  children: ReactNode;
  emptyMessage?: string;
  isEmpty?: boolean;
  loading?: boolean;
  sheetOpen?: boolean;
  sheetTitle?: string;
  sheetDescription?: string;
  sheetContent?: ReactNode;
  sheetFooter?: ReactNode;
  onSheetClose?: () => void;
  tableView?: ReactNode;
  defaultViewMode?: ViewMode;
  /** Content rendered above the sticky header (scrolls away) */
  topContent?: ReactNode;
}

export function ABMPage({
  title,
  icon,
  backLink,
  buttonLabel,
  buttonIcon,
  onAdd,
  searchPlaceholder = 'Buscar...',
  searchValue,
  onSearchChange,
  filters,
  secondaryFilters,
  headerActions,
  children,
  emptyMessage = 'No se encontraron resultados',
  isEmpty = false,
  loading = false,
  sheetOpen,
  sheetTitle,
  sheetDescription,
  sheetContent,
  sheetFooter,
  onSheetClose,
  tableView,
  defaultViewMode,
  topContent,
}: ABMPageProps) {
  const { config } = useTheme();
  const isMobile = useIsMobile();

  const resolvedDefault = defaultViewMode || (tableView ? 'table' : 'cards');
  const [viewMode, setViewMode] = useState<ViewMode>(resolvedDefault);
  const [searchFocused, setSearchFocused] = useState(false);

  const effectiveViewMode = isMobile ? 'cards' : viewMode;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div
          className="animate-spin rounded-full h-12 w-12 border-4 border-t-transparent"
          style={{ borderColor: `${config.primary}33`, borderTopColor: config.primary }}
        />
        <p className="text-sm animate-pulse" style={{ color: 'var(--color-text-secondary)' }}>
          Cargando...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      {/* ── Top content (scrolls away above sticky) ── */}
      {topContent}

      {/* ── Sticky header (top-16 = below the topbar h-16) ── */}
      <div className="sticky top-16 z-30 -mx-3 sm:-mx-6 px-3 sm:px-6 pt-1 pb-1" style={{ backgroundColor: 'var(--color-background)' }}>
        {/* Main header bar */}
        <div
          className={`px-4 py-3 relative overflow-hidden ${secondaryFilters ? 'rounded-t-xl' : 'rounded-xl'}`}
          style={{
            backgroundColor: 'var(--color-card)',
            border: `1px solid var(--color-border)`,
            borderBottom: secondaryFilters ? 'none' : undefined,
          }}
        >
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap sm:flex-nowrap">
            {/* Back + Icon + Title */}
            <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
              {backLink && (
                <Link
                  to={backLink}
                  className="p-1.5 rounded-lg transition-all hover:scale-110 active:scale-95"
                  style={{ backgroundColor: `${config.primary}15`, color: config.primary }}
                  title="Volver"
                >
                  <ArrowLeftIcon className="h-5 w-5" />
                </Link>
              )}
              {icon && (
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${config.primary}15` }}
                >
                  <span style={{ color: config.primary }}>{icon}</span>
                </div>
              )}
              <h1 className="text-lg font-bold tracking-tight" style={{ color: 'var(--color-text)' }}>
                {title}
              </h1>
            </div>

            {/* Separator */}
            <div
              className={`h-8 w-px hidden sm:block ${searchFocused ? 'sm:hidden md:block' : ''}`}
              style={{ backgroundColor: 'var(--color-border)' }}
            />

            {/* Search */}
            <div className={`relative flex-1 transition-all duration-300`}>
              <MagnifyingGlassIcon
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                style={{ color: 'var(--color-text-secondary)' }}
              />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                className="w-full pl-9 pr-4 py-2 rounded-lg text-sm focus:ring-2 focus:outline-none transition-all duration-200"
                style={{
                  backgroundColor: 'var(--color-background)',
                  color: 'var(--color-text)',
                  border: '1px solid var(--color-border)',
                }}
              />
            </div>

            {/* Mobile add button */}
            {onAdd && buttonLabel && (
              <button
                onClick={onAdd}
                className="sm:hidden p-2 rounded-lg transition-all active:scale-95 flex-shrink-0"
                style={{ backgroundColor: config.primary, color: config.primaryForeground }}
              >
                <PlusIcon className="h-5 w-5" />
              </button>
            )}

            {/* View toggle - desktop only */}
            {tableView && (
              <div
                className="hidden sm:flex items-center rounded-lg p-1 flex-shrink-0"
                style={{ backgroundColor: 'var(--color-sidebar-hover)', border: '1px solid var(--color-border)' }}
              >
                <button
                  onClick={() => setViewMode('cards')}
                  className="relative p-2 rounded-md transition-all duration-300"
                  style={{ color: effectiveViewMode === 'cards' ? config.primaryForeground : 'var(--color-text-secondary)' }}
                  title="Vista tarjetas"
                >
                  {effectiveViewMode === 'cards' && (
                    <div
                      className="absolute inset-0 rounded-md"
                      style={{
                        background: `linear-gradient(135deg, ${config.primary} 0%, ${config.primaryHover} 100%)`,
                        boxShadow: `0 2px 8px ${config.primary}40`,
                      }}
                    />
                  )}
                  <Squares2X2Icon className="h-4 w-4 relative z-10" />
                </button>
                <button
                  onClick={() => setViewMode('table')}
                  className="relative p-2 rounded-md transition-all duration-300"
                  style={{ color: effectiveViewMode === 'table' ? config.primaryForeground : 'var(--color-text-secondary)' }}
                  title="Vista tabla"
                >
                  {effectiveViewMode === 'table' && (
                    <div
                      className="absolute inset-0 rounded-md"
                      style={{
                        background: `linear-gradient(135deg, ${config.primary} 0%, ${config.primaryHover} 100%)`,
                        boxShadow: `0 2px 8px ${config.primary}40`,
                      }}
                    />
                  )}
                  <ListBulletIcon className="h-4 w-4 relative z-10" />
                </button>
              </div>
            )}

            {/* Desktop: Header actions + Add button */}
            <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
              {headerActions}
              {onAdd && buttonLabel && (
                <button
                  onClick={onAdd}
                  className="inline-flex items-center px-4 py-2 rounded-lg font-semibold text-sm transition-all duration-200 hover:scale-105 active:scale-95 group relative overflow-hidden flex-shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${config.primary} 0%, ${config.primaryHover} 100%)`,
                    boxShadow: `0 4px 14px ${config.primary}40`,
                    color: config.primaryForeground,
                  }}
                >
                  <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                  {buttonIcon || <PlusIcon className="h-4 w-4 mr-1.5 transition-transform duration-300 group-hover:rotate-90" />}
                  {buttonLabel}
                </button>
              )}
            </div>

            {/* Inline filters - desktop */}
            {filters && (
              <div className="hidden sm:block flex-shrink-0 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
                {filters}
              </div>
            )}
          </div>

          {/* Mobile filters */}
          {filters && (
            <div className="flex sm:hidden mt-3 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
              {filters}
            </div>
          )}
        </div>

        {/* Secondary filters bar */}
        {secondaryFilters && (
          <div
            className="rounded-b-xl p-3"
            style={{
              backgroundColor: 'var(--color-card)',
              border: '1px solid var(--color-border)',
              borderTop: 'none',
            }}
          >
            {secondaryFilters}
          </div>
        )}
      </div>

      {/* ── Content ── */}
      {!isEmpty ? (
        <div className="relative mt-2">
          {/* Cards view */}
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5"
            style={{
              transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
              opacity: effectiveViewMode === 'cards' ? 1 : 0,
              transform: effectiveViewMode === 'cards' ? 'translateX(0)' : 'translateX(-100%)',
              position: effectiveViewMode === 'cards' ? 'relative' : 'absolute',
              inset: effectiveViewMode === 'cards' ? 'auto' : 0,
              pointerEvents: effectiveViewMode === 'cards' ? 'auto' : 'none',
            }}
          >
            {children}
          </div>

          {/* Table view */}
          {tableView && (
            <div
              style={{
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                opacity: effectiveViewMode === 'table' ? 1 : 0,
                transform: effectiveViewMode === 'table' ? 'translateX(0)' : 'translateX(100%)',
                position: effectiveViewMode === 'table' ? 'relative' : 'absolute',
                inset: effectiveViewMode === 'table' ? 'auto' : 0,
                pointerEvents: effectiveViewMode === 'table' ? 'auto' : 'none',
              }}
            >
              {tableView}
            </div>
          )}
        </div>
      ) : (
        <div
          className="text-center py-16 rounded-xl flex flex-col items-center gap-4"
          style={{ backgroundColor: 'var(--color-card)', color: 'var(--color-text-secondary)' }}
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
          >
            <MagnifyingGlassIcon className="h-8 w-8" style={{ color: 'var(--color-text-secondary)' }} />
          </div>
          <p className="text-lg">{emptyMessage}</p>
        </div>
      )}

      {/* ── Side Modal ── */}
      {onSheetClose && (
        <SideModal
          isOpen={sheetOpen || false}
          onClose={onSheetClose}
          title={sheetTitle || ''}
          description={sheetDescription}
          stickyFooter={sheetFooter}
        >
          {sheetContent}
        </SideModal>
      )}
    </div>
  );
}

// ─── ABMTable ────────────────────────────────────────────────────────────────

export interface ABMTableColumn<T> {
  key: string;
  header: string | ReactNode;
  render?: (item: T) => ReactNode;
  className?: string;
  sortable?: boolean;
  sortValue?: (item: T) => string | number | boolean | null | undefined;
}

interface ABMTableProps<T> {
  data: T[];
  columns: ABMTableColumn<T>[];
  onRowClick?: (item: T) => void;
  actions?: (item: T) => ReactNode;
  keyExtractor: (item: T) => string | number;
  defaultSortKey?: string;
  defaultSortDirection?: 'asc' | 'desc';
  renderMobileCard?: (item: T, actions?: ReactNode) => ReactNode;
}

type SortDirection = 'asc' | 'desc' | null;

export function ABMTable<T>({
  data,
  columns,
  onRowClick,
  actions,
  keyExtractor,
  defaultSortKey,
  defaultSortDirection,
  renderMobileCard,
}: ABMTableProps<T>) {
  const { config } = useTheme();
  const isMobile = useIsMobile();
  const [sortKey, setSortKey] = useState<string | null>(defaultSortKey || null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(defaultSortDirection || null);

  const handleSort = (col: ABMTableColumn<T>) => {
    if (col.sortable === false) return;
    if (sortKey === col.key) {
      if (sortDirection === 'asc') setSortDirection('desc');
      else if (sortDirection === 'desc') { setSortDirection(null); setSortKey(null); }
      else setSortDirection('asc');
    } else {
      setSortKey(col.key);
      setSortDirection('asc');
    }
  };

  const sortedData = [...data].sort((a, b) => {
    if (!sortKey || !sortDirection) return 0;
    const col = columns.find(c => c.key === sortKey);
    if (!col) return 0;

    let vA: unknown, vB: unknown;
    if (col.sortValue) { vA = col.sortValue(a); vB = col.sortValue(b); }
    else { vA = (a as Record<string, unknown>)[sortKey]; vB = (b as Record<string, unknown>)[sortKey]; }

    if (vA == null && vB == null) return 0;
    if (vA == null) return sortDirection === 'asc' ? 1 : -1;
    if (vB == null) return sortDirection === 'asc' ? -1 : 1;

    if (typeof vA === 'string' && typeof vB === 'string') {
      const c = vA.localeCompare(vB, 'es', { sensitivity: 'base' });
      return sortDirection === 'asc' ? c : -c;
    }
    if (typeof vA === 'number' && typeof vB === 'number') {
      return sortDirection === 'asc' ? vA - vB : vB - vA;
    }
    const c = String(vA).localeCompare(String(vB), 'es', { sensitivity: 'base' });
    return sortDirection === 'asc' ? c : -c;
  });

  // Mobile: render cards
  if (isMobile && renderMobileCard) {
    return (
      <div className="space-y-3 abm-animate-in">
        {sortedData.map((item) => (
          <div
            key={keyExtractor(item)}
            onClick={() => onRowClick?.(item)}
            className={onRowClick ? 'cursor-pointer' : ''}
          >
            {renderMobileCard(item, actions?.(item))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      className="rounded-xl overflow-hidden abm-animate-in"
      style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}
    >
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
              {columns.map((col) => {
                const canSort = col.sortable !== false;
                return (
                  <th
                    key={col.key}
                    className={`px-3 py-3 text-left text-xs font-semibold uppercase tracking-wider first:pl-4 ${col.className || ''} ${canSort ? 'cursor-pointer select-none hover:opacity-80' : ''}`}
                    style={{ color: 'var(--color-text-secondary)' }}
                    onClick={() => canSort && handleSort(col)}
                  >
                    <div className="flex items-center">
                      {col.header}
                      {canSort && (
                        <span className="ml-1.5 inline-flex flex-col text-[8px] leading-[6px]">
                          <span style={{ color: sortKey === col.key && sortDirection === 'asc' ? config.primary : `var(--color-text-secondary)` , opacity: sortKey === col.key && sortDirection === 'asc' ? 1 : 0.3 }}>▲</span>
                          <span style={{ color: sortKey === col.key && sortDirection === 'desc' ? config.primary : `var(--color-text-secondary)`, opacity: sortKey === col.key && sortDirection === 'desc' ? 1 : 0.3 }}>▼</span>
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
              {actions && (
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
                  Acciones
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--color-border)' }}>
            {sortedData.map((item, index) => (
              <tr
                key={keyExtractor(item)}
                onClick={() => onRowClick?.(item)}
                className={`transition-colors duration-200 ${onRowClick ? 'cursor-pointer' : ''}`}
                style={{ backgroundColor: index % 2 === 0 ? 'transparent' : `${config.background}80` }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = `${config.primary}10`; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = index % 2 === 0 ? 'transparent' : `${config.background}80`; }}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-3 py-3 text-sm first:pl-4 ${col.className || ''}`} style={{ color: 'var(--color-text)' }}>
                    {col.render ? col.render(item) : (item as Record<string, unknown>)[col.key] as ReactNode}
                  </td>
                ))}
                {actions && (
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
                      {actions(item)}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── ABMCard ─────────────────────────────────────────────────────────────────

interface ABMCardProps {
  children: ReactNode;
  onClick?: () => void;
  index?: number;
}

export function ABMCard({ children, onClick, index = 0 }: ABMCardProps) {
  const { config } = useTheme();

  return (
    <div
      onClick={onClick}
      className={`rounded-xl p-4 sm:p-5 ${onClick ? 'cursor-pointer' : ''} abm-card-hover abm-animate-in relative overflow-hidden group`}
      style={{
        backgroundColor: 'var(--color-card)',
        border: '1px solid var(--color-border)',
        color: 'var(--color-text)',
        animationDelay: `${index * 50}ms`,
      }}
    >
      {/* Hover glow */}
      <div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-500"
        style={{ background: `linear-gradient(135deg, ${config.primary}10, transparent 60%)` }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

// ─── ABMCardActions ──────────────────────────────────────────────────────────

interface ABMCardActionsProps {
  onEdit?: () => void;
  onDelete?: () => void;
  children?: ReactNode;
}

export function ABMCardActions({ onEdit, onDelete, children }: ABMCardActionsProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <>
      <div className="flex space-x-1">
        {children}
        {onEdit && (
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            className="p-2 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
            style={{ color: 'var(--color-primary)' }}
            title="Editar"
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = `var(--color-sidebar-hover)`; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
          >
            <PencilSquareIcon className="h-4 w-4" />
          </button>
        )}
        {onDelete && (
          <button
            onClick={(e) => { e.stopPropagation(); setShowConfirm(true); }}
            className="p-2 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
            style={{ color: 'var(--color-danger)' }}
            title="Eliminar"
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'color-mix(in srgb, var(--color-danger) 12%, transparent)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        )}
      </div>
      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={() => onDelete?.()}
        title="Confirmar eliminacion"
        message="¿Estas seguro de que deseas eliminar este elemento?"
        confirmText="Eliminar"
      />
    </>
  );
}

// ─── ABMTableAction ──────────────────────────────────────────────────────────

interface ABMTableActionProps {
  icon: ReactNode;
  onClick: () => void;
  title: string;
  variant?: 'primary' | 'danger';
}

export function ABMTableAction({ icon, onClick, title, variant = 'primary' }: ABMTableActionProps) {
  const { config } = useTheme();
  const [showConfirm, setShowConfirm] = useState(false);

  const baseColor = variant === 'danger' ? config.danger : config.primary;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (variant === 'danger') setShowConfirm(true);
    else onClick();
  };

  return (
    <>
      <button
        onClick={handleClick}
        className="p-2 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
        style={{ color: baseColor }}
        title={title}
        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = `${baseColor}20`; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
      >
        {icon}
      </button>
      {variant === 'danger' && (
        <ConfirmModal
          isOpen={showConfirm}
          onClose={() => setShowConfirm(false)}
          onConfirm={onClick}
          title="Confirmar eliminacion"
          message="¿Estas seguro de que deseas eliminar este elemento?"
          confirmText="Eliminar"
        />
      )}
    </>
  );
}

// ─── ABMSheetFooter ──────────────────────────────────────────────────────────

interface ABMSheetFooterProps {
  onCancel: () => void;
  onSave: () => void;
  saving?: boolean;
  saveLabel?: string;
}

export function ABMSheetFooter({ onCancel, onSave, saving = false, saveLabel = 'Guardar' }: ABMSheetFooterProps) {
  return (
    <div className="flex justify-end space-x-3">
      <button
        onClick={onCancel}
        className="px-5 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200 hover:scale-105 active:scale-95"
        style={{ borderColor: 'var(--color-border)', color: 'var(--color-text)' }}
      >
        Cancelar
      </button>
      <button
        onClick={onSave}
        disabled={saving}
        className="px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 relative overflow-hidden group"
        style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
      >
        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <span className="relative">{saving ? 'Guardando...' : saveLabel}</span>
      </button>
    </div>
  );
}

// ─── ABMBadge ────────────────────────────────────────────────────────────────

interface ABMBadgeProps {
  active?: boolean;
  label?: string;
  activeLabel?: string;
  inactiveLabel?: string;
}

export function ABMBadge({ active = true, label, activeLabel, inactiveLabel }: ABMBadgeProps) {
  const text = label || (active ? (activeLabel || 'Activo') : (inactiveLabel || 'Inactivo'));
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full whitespace-nowrap"
      style={{
        backgroundColor: active ? 'color-mix(in srgb, var(--color-success) 20%, transparent)' : 'color-mix(in srgb, var(--color-danger) 20%, transparent)',
        color: active ? 'var(--color-success)' : 'var(--color-danger)',
      }}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${active ? 'animate-pulse' : ''}`}
        style={{ backgroundColor: active ? 'var(--color-success)' : 'var(--color-danger)' }}
      />
      {text}
    </span>
  );
}

// ─── ABMInput ────────────────────────────────────────────────────────────────

interface ABMInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  required?: boolean;
}

export function ABMInput({ label, required, className = '', ...props }: ABMInputProps) {
  return (
    <div>
      {label && (
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
          {label} {required && <span style={{ color: 'var(--color-danger)' }}>*</span>}
        </label>
      )}
      <input
        {...props}
        className={`w-full rounded-xl px-4 py-2.5 focus:ring-2 focus:outline-none transition-all duration-200 ${className}`}
        style={{
          backgroundColor: 'var(--color-sidebar-hover)',
          color: 'var(--color-text)',
          border: '1px solid var(--color-border)',
        }}
      />
    </div>
  );
}

// ─── ABMTextarea ─────────────────────────────────────────────────────────────

interface ABMTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export function ABMTextarea({ label, className = '', ...props }: ABMTextareaProps) {
  return (
    <div>
      {label && (
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
          {label}
        </label>
      )}
      <textarea
        {...props}
        className={`w-full rounded-xl px-4 py-3 focus:ring-2 focus:outline-none transition-all duration-200 resize-none ${className}`}
        style={{
          backgroundColor: 'var(--color-sidebar-hover)',
          color: 'var(--color-text)',
          border: '1px solid var(--color-border)',
        }}
      />
    </div>
  );
}

// ─── ABMSelect ───────────────────────────────────────────────────────────────

interface ABMSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string | number; label: string }[];
  placeholder?: string;
}

export function ABMSelect({ label, options, placeholder, className = '', ...props }: ABMSelectProps) {
  return (
    <div>
      {label && (
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text-secondary)' }}>
          {label}
        </label>
      )}
      <select
        {...props}
        className={`w-full rounded-xl px-4 py-2.5 focus:ring-2 focus:outline-none transition-all duration-200 appearance-none ${className}`}
        style={{
          backgroundColor: 'var(--color-sidebar-hover)',
          color: 'var(--color-text)',
          border: '1px solid var(--color-border)',
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23888'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
          backgroundSize: '1.5rem',
          backgroundPosition: 'right 0.75rem center',
          backgroundRepeat: 'no-repeat',
          paddingRight: '2.5rem',
        }}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

// ─── ABMField ────────────────────────────────────────────────────────────────

interface ABMFieldProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  fullWidth?: boolean;
}

export function ABMField({ label, value, icon, fullWidth = false }: ABMFieldProps) {
  return (
    <div className={`flex items-center gap-3 py-2 ${fullWidth ? 'w-full' : ''}`}>
      {icon && (
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: 'var(--color-sidebar-hover)' }}
        >
          {icon}
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>{label}</p>
        <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text)' }}>{value}</p>
      </div>
    </div>
  );
}

// ─── ABMFieldGrid ────────────────────────────────────────────────────────────

interface ABMFieldGridProps {
  children: ReactNode;
  columns?: 1 | 2;
}

export function ABMFieldGrid({ children, columns = 2 }: ABMFieldGridProps) {
  return (
    <div className={`grid gap-2 ${columns === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
      {children}
    </div>
  );
}

// ─── ABMDivider ──────────────────────────────────────────────────────────────

interface ABMDividerProps {
  title?: string;
}

export function ABMDivider({ title }: ABMDividerProps) {
  if (title) {
    return (
      <div className="flex items-center gap-3 py-3">
        <div className="h-px flex-1" style={{ backgroundColor: 'var(--color-border)' }} />
        <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-secondary)' }}>
          {title}
        </span>
        <div className="h-px flex-1" style={{ backgroundColor: 'var(--color-border)' }} />
      </div>
    );
  }
  return <div className="h-px my-4" style={{ backgroundColor: 'var(--color-border)' }} />;
}
