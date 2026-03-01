import { useTheme, themes, ThemeType } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import {
  SunIcon,
  MoonIcon,
  CloudIcon,
  FireIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';

const themeIcons: Record<ThemeType, typeof SunIcon> = {
  light: SunIcon,
  dark: MoonIcon,
  ocean: CloudIcon,
  sunset: FireIcon,
};

const themeColors: Record<ThemeType, string> = {
  light: 'from-amber-200 to-amber-400',
  dark: 'from-neutral-800 to-neutral-950',
  ocean: 'from-cyan-400 to-cyan-700',
  sunset: 'from-red-400 to-red-700',
};

export default function Settings() {
  const { theme, setTheme, config } = useTheme();
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="md:flex md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 sm:truncate sm:text-3xl" style={{ color: 'var(--color-text)' }}>
            Configuracion
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Personaliza tu experiencia en Bagur
          </p>
        </div>
      </div>

      {/* User Info Card */}
      <div className="shadow rounded-lg p-6 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
        <h3 className="text-lg font-medium mb-4" style={{ color: 'var(--color-text)' }}>Informacion del Usuario</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Nombre</label>
            <p className="mt-1 text-sm" style={{ color: 'var(--color-text)' }}>{user?.first_name} {user?.last_name}</p>
          </div>
          <div>
            <label className="block text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Email</label>
            <p className="mt-1 text-sm" style={{ color: 'var(--color-text)' }}>{user?.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Rol</label>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1
              ${user?.role === 'admin' ? 'bg-red-100 text-red-800' : ''}
              ${user?.role === 'comercial' ? 'bg-blue-100 text-blue-800' : ''}
              ${user?.role === 'obra' ? 'bg-amber-100 text-amber-800' : ''}
            `}>
              {user?.role}
            </span>
          </div>
          <div>
            <label className="block text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Estado</label>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-1">
              Activo
            </span>
          </div>
        </div>
      </div>

      {/* Theme Selection */}
      <div className="shadow rounded-lg p-6 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
        <h3 className="text-lg font-medium mb-2" style={{ color: 'var(--color-text)' }}>Tema de la Aplicacion</h3>
        <p className="text-sm mb-6" style={{ color: 'var(--color-text-secondary)' }}>
          Selecciona el tema que prefieras para la interfaz
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(Object.keys(themes) as ThemeType[]).map((themeKey) => {
            const themeConfig = themes[themeKey];
            const Icon = themeIcons[themeKey];
            const isSelected = theme === themeKey;

            return (
              <button
                key={themeKey}
                onClick={() => setTheme(themeKey)}
                className="relative flex flex-col items-center p-4 rounded-lg border-2 transition-all duration-200"
                style={{
                  borderColor: isSelected ? 'var(--color-primary)' : 'var(--color-border)',
                  boxShadow: isSelected ? `0 0 0 2px var(--color-primary)` : 'none',
                }}
              >
                {/* Theme Preview */}
                <div className={`w-full h-24 rounded-lg bg-gradient-to-br ${themeColors[themeKey]} mb-3 flex items-center justify-center shadow-inner`}>
                  <Icon className={`h-10 w-10 ${themeKey === 'dark' ? 'text-white' : themeKey === 'light' ? 'text-gray-600' : 'text-white'}`} />
                </div>

                {/* Theme Name */}
                <span className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>
                  {themeConfig.name}
                </span>

                {/* Selected Indicator */}
                {isSelected && (
                  <div className="absolute top-2 right-2 rounded-full p-1" style={{ backgroundColor: 'var(--color-primary)' }}>
                    <CheckIcon className="h-4 w-4 text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Current Theme Info */}
        <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: 'var(--color-sidebar-hover)' }}>
          <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>
            Tema actual: <span className="font-medium" style={{ color: 'var(--color-text)' }}>{config.name}</span>
          </p>
        </div>
      </div>

      {/* Additional Settings */}
      <div className="shadow rounded-lg p-6 transition-colors duration-300" style={{ backgroundColor: 'var(--color-card)' }}>
        <h3 className="text-lg font-medium mb-4" style={{ color: 'var(--color-text)' }}>Otras Configuraciones</h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Notificaciones por email</p>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Recibir alertas de nuevos leads y contratos</p>
            </div>
            <button className="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out" style={{ backgroundColor: 'var(--color-primary)' }}>
              <span className="translate-x-5 inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"></span>
            </button>
          </div>

          <div className="flex items-center justify-between py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Recordatorios</p>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Alertas de seguimiento de leads</p>
            </div>
            <button className="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out" style={{ backgroundColor: 'var(--color-primary)' }}>
              <span className="translate-x-5 inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"></span>
            </button>
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--color-text)' }}>Resumen semanal</p>
              <p className="text-sm" style={{ color: 'var(--color-text-secondary)' }}>Reporte de actividad cada lunes</p>
            </div>
            <button className="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out" style={{ backgroundColor: 'var(--color-border)' }}>
              <span className="translate-x-0 inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"></span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
