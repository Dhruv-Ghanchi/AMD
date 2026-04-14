// components/layout/SideNavbar.jsx
import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/home',     icon: 'grid_view',   label: 'Home' },
  { to: '/log',      icon: 'restaurant',  label: 'Journal' },
  { to: '/insights', icon: 'insights',    label: 'Analytics' },
  { to: '/profile',  icon: 'person',      label: 'Profile' },
];

export default function SideNavbar() {
  const { pathname } = useLocation();

  return (
    <aside className="hidden md:flex flex-col h-[calc(100vh-57px)] w-64 border-r border-outline-variant/20 bg-surface p-4 gap-2 sticky top-[57px]">
      {/* Brand tagline */}
      <div className="flex items-center gap-3 px-2 mb-6">
        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
          <span
            className="material-symbols-outlined text-on-primary"
            style={{ fontSize: 20, fontVariationSettings: "'FILL' 1" }}
          >
            biotech
          </span>
        </div>
        <div>
          <h1 className="text-base font-black tracking-tighter text-primary">NutriSense AI</h1>
          <p className="text-[10px] uppercase tracking-widest text-on-surface-variant/60 font-bold">Biological Intel</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col gap-1">
        {NAV_ITEMS.map(item => {
          const isActive = pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                ${isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-on-surface-variant hover:bg-white/5 hover:text-on-surface'
                }
              `}
            >
              <span
                className="material-symbols-outlined"
                style={{
                  fontSize: 22,
                  fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0",
                }}
              >
                {item.icon}
              </span>
              <span className="font-medium text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Upgrade CTA */}
      <div className="mt-auto">
        <button className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-primary-container text-on-primary-fixed font-bold text-sm hover:brightness-110 transition-all emerald-glow">
          Upgrade to Pro
        </button>
      </div>
    </aside>
  );
}
