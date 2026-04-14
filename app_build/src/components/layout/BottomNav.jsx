// components/layout/BottomNav.jsx — Mobile only
import { Link, useLocation } from 'react-router-dom';
import useAppStore from '@store/useAppStore.js';
import { motion } from 'framer-motion';

const NAV_ITEMS = [
  { to: '/home',     icon: 'grid_view',  label: 'Home' },
  { to: '/log',      icon: 'restaurant', label: 'Log' },
  { to: '/insights', icon: 'insights',   label: 'AI' },
  { to: '/profile',  icon: 'person',     label: 'User' },
];

export default function BottomNav() {
  const { pathname } = useLocation();
  const setLogModalOpen = useAppStore(s => s.setLogModalOpen);

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface/90 backdrop-blur-xl px-4 pb-safe-area-inset-bottom py-3 flex justify-around items-center z-50 border-t border-outline-variant/10">
      {/* Home */}
      <NavItem item={NAV_ITEMS[0]} pathname={pathname} />

      {/* Log */}
      <NavItem item={NAV_ITEMS[1]} pathname={pathname} />

      {/* FAB — center elevated button */}
      <motion.button
        id="log-fab-mobile"
        onClick={() => setLogModalOpen(true)}
        className="w-14 h-14 -mt-8 bg-primary text-on-primary rounded-full flex items-center justify-center shadow-[0_0_30px_-5px_rgba(67,237,158,0.4)]"
        whileTap={{ scale: 0.92 }}
        whileHover={{ scale: 1.05 }}
        aria-label="Log a meal"
      >
        <span
          className="material-symbols-outlined"
          style={{ fontSize: 28, fontVariationSettings: "'wght' 700" }}
        >
          add
        </span>
      </motion.button>

      {/* AI / Insights */}
      <NavItem item={NAV_ITEMS[2]} pathname={pathname} />

      {/* Profile */}
      <NavItem item={NAV_ITEMS[3]} pathname={pathname} />
    </nav>
  );
}

function NavItem({ item, pathname }) {
  const isActive = pathname.startsWith(item.to);
  return (
    <Link
      to={item.to}
      className={`flex flex-col items-center gap-0.5 min-w-[40px] ${
        isActive ? 'text-primary' : 'text-on-surface-variant'
      }`}
    >
      <span
        className="material-symbols-outlined"
        style={{
          fontSize: 24,
          fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0",
        }}
      >
        {item.icon}
      </span>
      <span className="text-[10px] font-bold">{item.label}</span>
    </Link>
  );
}
