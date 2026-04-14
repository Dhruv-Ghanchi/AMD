// components/layout/TopNavbar.jsx
import { Link, useLocation } from 'react-router-dom';
import useAppStore from '@store/useAppStore.js';

const NAV_LINKS = [
  { to: '/home',     label: 'Dashboard' },
  { to: '/log',      label: 'Log' },
  { to: '/insights', label: 'Insights' },
  { to: '/profile',  label: 'Profile' },
];

export default function TopNavbar() {
  const { pathname } = useLocation();
  const profile = useAppStore(s => s.profile);

  return (
    <header className="bg-surface/80 backdrop-blur-xl sticky top-0 z-50 border-b border-outline-variant/10">
      <div className="flex justify-between items-center w-full px-6 py-3 max-w-screen-2xl mx-auto">

        {/* Brand */}
        <div className="flex items-center gap-8">
          <Link to="/home" className="text-lg font-black tracking-tighter text-on-surface">
            NutriSense AI
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`
                  text-sm font-medium tracking-tight transition-colors
                  ${pathname.startsWith(link.to)
                    ? 'text-primary border-b border-primary pb-0.5'
                    : 'text-on-surface-variant hover:text-on-surface'
                  }
                `}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Right: Search + Icons + Avatar */}
        <div className="flex items-center gap-3">
          <button className="hidden md:flex items-center bg-surface-container-low px-4 py-1.5 rounded-full border border-outline-variant/20 gap-2">
            <span className="material-symbols-outlined text-on-surface-variant" style={{ fontSize: 18 }}>search</span>
            <input
              className="bg-transparent border-none outline-none text-sm text-on-surface placeholder:text-on-surface-variant/50 w-40"
              placeholder="Search metrics..."
            />
          </button>
          <button className="p-2 text-on-surface-variant hover:text-primary transition-colors rounded-full hover:bg-primary/10">
            <span className="material-symbols-outlined" style={{ fontSize: 22 }}>notifications</span>
          </button>
          <Link to="/profile">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/30 bg-surface-container-high flex items-center justify-center">
              <span className="material-symbols-outlined text-on-surface-variant" style={{ fontSize: 18, fontVariationSettings: "'FILL' 1" }}>person</span>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
