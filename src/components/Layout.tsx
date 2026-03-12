import { Fragment, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Dialog, Transition, Menu } from '@headlessui/react';
import {
  Bars3Icon,
  HomeIcon,
  BuildingOffice2Icon,
  UserGroupIcon,
  DocumentTextIcon,
  CurrencyDollarIcon,
  WrenchScrewdriverIcon,
  Cog6ToothIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  UsersIcon,
  SunIcon,
  MoonIcon,
  CloudIcon,
  FireIcon,
  CubeTransparentIcon,
  MapPinIcon,
  TruckIcon,
  ChartBarIcon,
  BellIcon,
  BanknotesIcon,
  ClipboardDocumentCheckIcon,
  ShieldExclamationIcon,
  ChevronDownIcon,
  ArchiveBoxIcon,
  CalculatorIcon,
  HeartIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { useTheme, themes, ThemeType } from '../contexts/ThemeContext';
import { useNotifications } from '../contexts/NotificationContext';
import AIChatbot from './AIChatbot';
import NotificationPanel from './NotificationPanel';
import UserGuideWizard from './UserGuideWizard';

// CSS variable based styles for theming
const themeStyles = {
  sidebar: {
    backgroundColor: 'var(--color-sidebar)',
    borderColor: 'var(--color-border)',
  },
  sidebarText: {
    color: 'var(--color-sidebar-text)',
  },
  sidebarHover: 'hover:bg-[var(--color-sidebar-hover)]',
  card: {
    backgroundColor: 'var(--color-card)',
    borderColor: 'var(--color-border)',
  },
  text: {
    color: 'var(--color-text)',
  },
  textSecondary: {
    color: 'var(--color-text-secondary)',
  },
  background: {
    backgroundColor: 'var(--color-background)',
  },
};

interface LayoutProps {
  children: React.ReactNode;
}

const themeIcons: Record<ThemeType, typeof SunIcon> = {
  light: SunIcon,
  dark: MoonIcon,
  ocean: CloudIcon,
  sunset: FireIcon,
};

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showUserGuide, setShowUserGuide] = useState(() => {
    return localStorage.getItem('buildsys_guide_wizard_seen') !== 'true';
  });
  const [guideClicked, setGuideClicked] = useState(() => {
    return localStorage.getItem('buildsys_guide_btn_clicked') === 'true';
  });
  const { user, logout, hasRole } = useAuth();
  const { theme, setTheme } = useTheme();
  const { unreadCount } = useNotifications();
  const location = useLocation();
  const navigate = useNavigate();

  type NavItem = { name: string; href: string; icon: typeof HomeIcon; roles: string[] };
  type NavGroup = { label: string; roles: string[]; items: NavItem[] };

  const navigationGroups: (NavItem | NavGroup)[] = [
    { name: 'Dashboard', href: '/dashboard', icon: HomeIcon, roles: ['admin', 'comercial', 'obra'] },
    { name: 'Proyectos', href: '/projects', icon: BuildingOffice2Icon, roles: ['admin', 'comercial', 'obra'] },
    {
      label: 'Comercial',
      roles: ['admin', 'comercial'],
      items: [
        { name: 'Contactos', href: '/contactos', icon: UsersIcon, roles: ['admin', 'comercial'] },
        { name: 'Clientes', href: '/clients', icon: UserGroupIcon, roles: ['admin', 'comercial'] },
        { name: 'Contratos', href: '/contracts', icon: DocumentTextIcon, roles: ['admin', 'comercial'] },
      ],
    },
    {
      label: 'Obra',
      roles: ['admin', 'obra'],
      items: [
        { name: 'Construcción', href: '/construction', icon: WrenchScrewdriverIcon, roles: ['admin', 'obra'] },
        { name: 'Acopios', href: '/acopios', icon: ArchiveBoxIcon, roles: ['admin', 'obra'] },
        { name: 'Entregas', href: '/entregas', icon: ClipboardDocumentCheckIcon, roles: ['admin', 'obra'] },
      ],
    },
    {
      label: 'Finanzas',
      roles: ['admin', 'comercial'],
      items: [
        { name: 'Cobranzas', href: '/payments', icon: CurrencyDollarIcon, roles: ['admin', 'comercial'] },
        { name: 'Motor CAC', href: '/cobranzas', icon: CalculatorIcon, roles: ['admin', 'comercial'] },
        { name: 'Presupuestos', href: '/finanzas', icon: BanknotesIcon, roles: ['admin'] },
        { name: 'Indices CAC', href: '/cac-indices', icon: ChartBarIcon, roles: ['admin'] },
        { name: 'Salud Financiera', href: '/salud-financiera', icon: HeartIcon, roles: ['admin'] },
      ],
    },
    { name: 'Postventa', href: '/postventa', icon: ShieldExclamationIcon, roles: ['admin'] },
    {
      label: 'Administración',
      roles: ['admin'],
      items: [
        { name: 'Proveedores', href: '/proveedores', icon: TruckIcon, roles: ['admin'] },
        { name: 'Zonificación', href: '/zonificacion', icon: MapPinIcon, roles: ['admin'] },
      ],
    },
  ];

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    Comercial: true,
    Obra: true,
    Finanzas: true,
    Administración: true,
  });

  const toggleGroup = (label: string) => {
    setExpandedGroups(prev => ({ ...prev, [label]: !prev[label] }));
  };

  // Auto-expand group that contains the active route
  const isGroupActive = (group: NavGroup) =>
    group.items.some(item => location.pathname === item.href);

  const isNavItem = (entry: NavItem | NavGroup): entry is NavItem => 'href' in entry;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      admin: 'bg-red-100 text-red-800',
      comercial: 'bg-blue-100 text-blue-800',
      obra: 'bg-amber-100 text-amber-800',
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      admin: 'Administrador',
      comercial: 'Comercial',
      obra: 'Jefe de Obra',
    };
    return labels[role] || role;
  };

  const userInitials = user
    ? `${user.first_name?.[0] || ''}${user.last_name?.[0] || ''}`.toUpperCase()
    : '?';

  return (
    <div className="min-h-screen transition-colors duration-300" style={themeStyles.background}>
      {/* Mobile sidebar */}
      <Transition.Root show={sidebarOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 lg:hidden" onClose={setSidebarOpen}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-900/80" />
          </Transition.Child>

          <div className="fixed inset-0 flex">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                <div
                  className="flex grow flex-col gap-y-5 overflow-y-auto px-6 pb-4 transition-colors duration-300"
                  style={themeStyles.sidebar}
                >
                  <Link to="/dashboard" className="flex h-16 shrink-0 items-center gap-2" onClick={() => setSidebarOpen(false)}>
                    <CubeTransparentIcon className="h-8 w-8" style={{ color: 'var(--color-primary)' }} />
                    <span className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>{user?.company_name || 'Bagur'}</span>
                  </Link>
                  <nav className="flex flex-1 flex-col">
                    <ul className="flex flex-1 flex-col gap-y-1 -mx-2">
                      {navigationGroups.map((entry, idx) => {
                        if (isNavItem(entry)) {
                          if (!hasRole(entry.roles)) return null;
                          const isActive = location.pathname === entry.href;
                          return (
                            <li key={entry.name}>
                              <Link
                                to={entry.href}
                                onClick={() => setSidebarOpen(false)}
                                className="group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold transition-colors"
                                style={{
                                  color: isActive ? 'var(--color-primary)' : 'var(--color-sidebar-text)',
                                  backgroundColor: isActive ? 'var(--color-sidebar-hover)' : 'transparent',
                                }}
                              >
                                <entry.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                                {entry.name}
                              </Link>
                            </li>
                          );
                        }
                        // Group
                        if (!hasRole(entry.roles)) return null;
                        const groupActive = isGroupActive(entry);
                        const expanded = expandedGroups[entry.label] ?? groupActive;
                        const visibleItems = entry.items.filter(i => hasRole(i.roles));
                        if (visibleItems.length === 0) return null;
                        return (
                          <li key={entry.label} className="mt-2">
                            <button
                              onClick={() => toggleGroup(entry.label)}
                              className="w-full flex items-center justify-between rounded-md px-2 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors"
                              style={{ color: 'var(--color-sidebar-text)', opacity: 0.6 }}
                            >
                              {entry.label}
                              <ChevronDownIcon
                                className="h-3.5 w-3.5 shrink-0 transition-transform duration-200"
                                style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
                              />
                            </button>
                            {expanded && (
                              <ul className="mt-1 space-y-0.5 pl-2">
                                {visibleItems.map(item => {
                                  const isActive = location.pathname === item.href;
                                  return (
                                    <li key={item.name}>
                                      <Link
                                        to={item.href}
                                        onClick={() => setSidebarOpen(false)}
                                        className="group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-medium transition-colors"
                                        style={{
                                          color: isActive ? 'var(--color-primary)' : 'var(--color-sidebar-text)',
                                          backgroundColor: isActive ? 'var(--color-sidebar-hover)' : 'transparent',
                                        }}
                                      >
                                        <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                                        {item.name}
                                      </Link>
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
        <div
          className="flex grow flex-col gap-y-5 overflow-y-auto border-r px-6 pb-4 transition-colors duration-300"
          style={themeStyles.sidebar}
        >
          <Link to="/dashboard" className="flex h-16 shrink-0 items-center gap-2">
            <CubeTransparentIcon className="h-8 w-8" style={{ color: 'var(--color-primary)' }} />
            <span className="text-2xl font-bold" style={{ color: 'var(--color-primary)' }}>{user?.company_name || 'Bagur'}</span>
          </Link>
          <nav className="flex flex-1 flex-col">
            <ul className="flex flex-1 flex-col gap-y-1 -mx-2">
              {navigationGroups.map((entry, idx) => {
                if (isNavItem(entry)) {
                  if (!hasRole(entry.roles)) return null;
                  const isActive = location.pathname === entry.href;
                  return (
                    <li key={entry.name}>
                      <Link
                        to={entry.href}
                        className="group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold transition-colors"
                        style={{
                          color: isActive ? 'var(--color-primary)' : 'var(--color-sidebar-text)',
                          backgroundColor: isActive ? 'var(--color-sidebar-hover)' : 'transparent',
                        }}
                        onMouseEnter={(e) => {
                          if (!isActive) e.currentTarget.style.backgroundColor = 'var(--color-sidebar-hover)';
                        }}
                        onMouseLeave={(e) => {
                          if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <entry.icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                        {entry.name}
                      </Link>
                    </li>
                  );
                }
                // Group
                if (!hasRole(entry.roles)) return null;
                const groupActive = isGroupActive(entry);
                const expanded = expandedGroups[entry.label] ?? groupActive;
                const visibleItems = entry.items.filter(i => hasRole(i.roles));
                if (visibleItems.length === 0) return null;
                return (
                  <li key={entry.label} className="mt-3">
                    <button
                      onClick={() => toggleGroup(entry.label)}
                      className="w-full flex items-center justify-between rounded-md px-2 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors"
                      style={{ color: 'var(--color-sidebar-text)', opacity: 0.6 }}
                      onMouseEnter={(e) => { e.currentTarget.style.opacity = '1'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.opacity = '0.6'; }}
                    >
                      {entry.label}
                      <ChevronDownIcon
                        className="h-3.5 w-3.5 shrink-0 transition-transform duration-200"
                        style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)' }}
                      />
                    </button>
                    {expanded && (
                      <ul className="mt-1 space-y-0.5 pl-2">
                        {visibleItems.map(item => {
                          const isActive = location.pathname === item.href;
                          return (
                            <li key={item.name}>
                              <Link
                                to={item.href}
                                className="group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-medium transition-colors"
                                style={{
                                  color: isActive ? 'var(--color-primary)' : 'var(--color-sidebar-text)',
                                  backgroundColor: isActive ? 'var(--color-sidebar-hover)' : 'transparent',
                                }}
                                onMouseEnter={(e) => {
                                  if (!isActive) e.currentTarget.style.backgroundColor = 'var(--color-sidebar-hover)';
                                }}
                                onMouseLeave={(e) => {
                                  if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                                }}
                              >
                                <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                                {item.name}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </li>
                );
              })}
              <li className="mt-auto -mx-2">
                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-x-3 rounded-md p-2 text-sm font-semibold transition-colors"
                  style={{ color: 'var(--color-sidebar-text)' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--color-sidebar-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <ArrowRightOnRectangleIcon className="h-6 w-6 shrink-0" />
                  Cerrar sesión
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Top bar */}
        <div
          className="sticky top-0 z-40 flex h-12 shrink-0 items-center gap-x-4 border-b px-4 sm:gap-x-6 sm:px-6 lg:px-8 transition-colors duration-300"
          style={themeStyles.card}
        >
          <button
            type="button"
            className="-m-1.5 p-1.5 lg:hidden"
            style={themeStyles.text}
            onClick={() => setSidebarOpen(true)}
          >
            <Bars3Icon className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex flex-1 items-center justify-end gap-x-4">
              {/* Notifications Bell */}
              <div className="relative flex items-center">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="flex items-center justify-center h-8 w-8 rounded-lg transition-colors"
                  style={{ color: 'var(--color-text-secondary)' }}
                  title="Notificaciones"
                >
                  <BellIcon className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full text-white text-[9px] font-bold" style={{ backgroundColor: 'var(--color-danger)' }}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
                <NotificationPanel
                  isOpen={showNotifications}
                  onClose={() => setShowNotifications(false)}
                />
              </div>

              {/* User Guide */}
              <button
                onClick={() => {
                  setShowUserGuide(true);
                  if (!guideClicked) {
                    setGuideClicked(true);
                    localStorage.setItem('buildsys_guide_btn_clicked', 'true');
                  }
                }}
                className={`flex items-center justify-center h-8 w-8 rounded-lg transition-all duration-200 active:scale-95${!guideClicked ? ' animate-pulse' : ''}`}
                style={{ color: 'var(--color-text-secondary)' }}
                title="Guía de usuario"
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-sidebar-hover)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
              >
                <QuestionMarkCircleIcon className="h-5 w-5" />
              </button>

              {/* Theme Switcher */}
              <div className="relative flex items-center">
                <button
                  onClick={() => setShowThemePicker(!showThemePicker)}
                  className="flex items-center justify-center h-8 w-8 rounded-lg transition-all duration-200 active:scale-95"
                  style={{ color: 'var(--color-text-secondary)' }}
                  title="Cambiar tema"
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'var(--color-sidebar-hover)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                >
                  {(() => { const Icon = themeIcons[theme]; return <Icon className="h-5 w-5" />; })()}
                </button>
                {showThemePicker && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowThemePicker(false)} />
                    <div
                      className="absolute right-0 top-full mt-2 z-50 rounded-xl shadow-xl p-2 border"
                      style={{
                        backgroundColor: 'var(--color-card)',
                        borderColor: 'var(--color-border)',
                        minWidth: '10rem',
                      }}
                    >
                      {(Object.keys(themes) as ThemeType[]).map((themeKey) => {
                        const Icon = themeIcons[themeKey];
                        const isSelected = theme === themeKey;
                        return (
                          <button
                            key={themeKey}
                            onClick={() => { setTheme(themeKey); setShowThemePicker(false); }}
                            className="w-full flex items-center gap-3 px-3 py-2 text-sm rounded-lg transition-all duration-200"
                            style={{
                              backgroundColor: isSelected ? 'var(--color-sidebar-hover)' : 'transparent',
                              color: isSelected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                              fontWeight: isSelected ? 600 : 400,
                            }}
                            onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--color-sidebar-hover)'; }}
                            onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent'; }}
                          >
                            <Icon className="h-4 w-4" />
                            <span>{themes[themeKey].name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>

              <Menu as="div" className="relative">
                <Menu.Button className="flex items-center gap-x-2 rounded-lg transition-colors hover:bg-black/5">
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold"
                    style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
                  >
                    {userInitials}
                  </div>
                  <div className="hidden lg:flex lg:flex-col lg:items-start">
                    <span className="text-xs font-semibold leading-tight" style={themeStyles.text}>
                      {user?.first_name} {user?.last_name}
                    </span>
                    <span className="text-[10px] leading-tight" style={themeStyles.textSecondary}>
                      {getRoleLabel(user?.role || '')}
                    </span>
                  </div>
                </Menu.Button>
                <Transition
                  as={Fragment}
                  enter="transition ease-out duration-100"
                  enterFrom="transform opacity-0 scale-95"
                  enterTo="transform opacity-100 scale-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform opacity-100 scale-100"
                  leaveTo="transform opacity-0 scale-95"
                >
                  <Menu.Items
                    className="absolute right-0 z-10 mt-2.5 w-64 origin-top-right rounded-xl py-1 shadow-lg ring-1 focus:outline-none transition-colors duration-300"
                    style={{ ...themeStyles.card, borderColor: 'var(--color-border)' }}
                  >
                    {/* User Info Header */}
                    <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                          style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-primary-foreground)' }}
                        >
                          {userInitials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold truncate" style={themeStyles.text}>
                            {user?.first_name} {user?.last_name}
                          </p>
                          <p className="text-xs truncate" style={themeStyles.textSecondary}>
                            {user?.email}
                          </p>
                          <span className={`mt-1 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getRoleBadge(user?.role || '')}`}>
                            {getRoleLabel(user?.role || '')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Theme Selection */}
                    <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                      <p className="text-xs font-medium mb-2" style={themeStyles.textSecondary}>Tema</p>
                      <div className="grid grid-cols-4 gap-1">
                        {(Object.keys(themes) as ThemeType[]).map((themeKey) => {
                          const Icon = themeIcons[themeKey];
                          const isSelected = theme === themeKey;
                          return (
                            <button
                              key={themeKey}
                              onClick={() => setTheme(themeKey)}
                              className="p-2 rounded-md flex items-center justify-center transition-colors"
                              style={{
                                backgroundColor: isSelected ? 'var(--color-sidebar-hover)' : 'transparent',
                                color: isSelected ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                              }}
                              title={themes[themeKey].name}
                            >
                              <Icon className="h-5 w-5" />
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Actions */}
                    <Menu.Item>
                      {({ active }) => (
                        <Link
                          to="/settings"
                          className="flex w-full items-center px-4 py-2.5 text-sm transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--color-sidebar-hover)' : 'transparent',
                            color: 'var(--color-text)',
                          }}
                        >
                          <Cog6ToothIcon className="mr-3 h-5 w-5" style={themeStyles.textSecondary} />
                          Configuración
                        </Link>
                      )}
                    </Menu.Item>
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={handleLogout}
                          className="flex w-full items-center px-4 py-2.5 text-sm transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--color-sidebar-hover)' : 'transparent',
                            color: 'var(--color-danger)',
                          }}
                        >
                          <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5" />
                          Cerrar sesión
                        </button>
                      )}
                    </Menu.Item>
                  </Menu.Items>
                </Transition>
              </Menu>
          </div>
        </div>

        {/* Page content */}
        <main className="py-6">
          <div className="px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>

      {/* AI Chatbot */}
      <AIChatbot onOpenGuide={() => setShowUserGuide(true)} />

      {/* User Guide Wizard */}
      <UserGuideWizard
        isOpen={showUserGuide}
        onClose={() => {
          setShowUserGuide(false);
          localStorage.setItem('buildsys_guide_wizard_seen', 'true');
        }}
      />
    </div>
  );
}
