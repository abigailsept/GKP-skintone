import { Link, Outlet, useLocation } from 'react-router-dom';
import { BarChart3, Home, Moon, Scan, Sparkles, Sun } from 'lucide-react';
import GkpLogo from './GkpLogo';
import { useTheme } from '../context/ThemeContext';

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/analyzer', label: 'Analyzer', icon: Scan },
  { path: '/results', label: 'Results', icon: Sparkles },
  { path: '/dashboard', label: 'Dashboard', icon: BarChart3 },
];

export default function Layout() {
  const location = useLocation();
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-dark-bg text-dark-text' : 'bg-gkp-light text-gkp-text'}`}>
      <header className="sticky top-0 z-50 border-b border-gkp-pale/50 bg-white/95 backdrop-blur-md dark:border-gkp-deep/20 dark:bg-dark-card/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <GkpLogo size="md" />
            <div>
              <h1 className="font-display text-base font-bold text-gkp-deep dark:text-gkp-pale sm:text-lg">
                GKP Shade Match AI
              </h1>
              <p className="hidden text-[11px] text-gkp-muted dark:text-dark-text/50 sm:block">
                Powered by Gudang Kosmetik Purwokerto
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all ${
                  location.pathname === path
                    ? 'gradient-gkp text-white shadow-[0_2px_10px_rgba(125,107,232,0.3)]'
                    : 'text-gkp-muted hover:bg-gkp-pale/40 hover:text-gkp-deep dark:text-dark-text/70 dark:hover:bg-gkp-deep/20 dark:hover:text-gkp-pale'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
          </nav>

          <button
            onClick={toggleDarkMode}
            className="rounded-xl p-2 text-gkp-muted transition-colors hover:bg-gkp-pale/40 dark:text-dark-text/70 dark:hover:bg-gkp-deep/20"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>

        <nav className="flex justify-center gap-1 border-t border-gkp-pale/40 px-2 py-2 md:hidden dark:border-gkp-deep/15">
          {navItems.map(({ path, label, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className={`flex flex-1 flex-col items-center gap-1 rounded-lg py-2 text-xs ${
                location.pathname === path ? 'font-semibold text-gkp-deep dark:text-gkp-lavender' : 'text-gkp-muted dark:text-dark-text/50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-gkp-pale/50 py-6 text-center text-sm text-gkp-muted dark:border-gkp-deep/15 dark:text-dark-text/40">
        <p>&copy; {new Date().getFullYear()} Gudang Kosmetik Purwokerto — Shade Match AI</p>
      </footer>
    </div>
  );
}
