import { NavLink } from 'react-router-dom';
import { LayoutDashboard, BrainCircuit, History, Gamepad2 } from 'lucide-react';
import clsx from 'clsx';

const Sidebar = () => {
  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'AI Explainer', path: '/explainer', icon: BrainCircuit },
    { name: 'Timeline', path: '/timeline', icon: History },
    { name: 'Training', path: '/quiz', icon: Gamepad2 },
  ];

  return (
    <aside className="w-20 lg:w-64 scifi-panel border-y-0 border-l-0 rounded-none flex flex-col transition-all duration-300 relative z-20 shadow-[5px_0_15px_rgba(0,240,255,0.05)]">
      <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-primary/20 bg-background/50">
        <img src="/logo.png" alt="Nuclear Insights Logo" className="w-10 h-10 object-contain drop-shadow-[0_0_10px_rgba(0,240,255,0.5)]" />
        <span className="hidden lg:block ml-3 font-black tracking-tight text-white font-mono text-lg leading-tight uppercase animate-pulse-glow">
          Nuclear<br/><span className="text-primary text-[10px] tracking-[0.3em]">Insights_</span>
        </span>
      </div>

      <nav className="flex-1 py-6 flex flex-col gap-2 px-3">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              clsx(
                'flex items-center justify-center lg:justify-start px-3 py-3 rounded-none transition-all duration-300 group font-mono text-sm uppercase tracking-wider',
                isActive
                  ? 'bg-primary/10 border-l-2 border-primary text-primary shadow-[inset_10px_0_20px_rgba(0,240,255,0.1)]'
                  : 'text-textMuted hover:bg-surfaceHighlight hover:text-white border-l-2 border-transparent'
              )
            }
            title={item.name}
          >
            <item.icon className="w-5 h-5" />
            <span className="hidden lg:block ml-3 font-medium text-sm">
              {item.name}
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/5 text-center lg:text-left">
        <p className="text-xs text-textMuted hidden lg:block">
          Public Educational Data Only.
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
