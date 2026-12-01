import { NavLink } from 'react-router-dom';
import { DEMO_NAV_PATHS, NAV_ITEMS } from '@/components/navigation/navItems';
import { useAppStore } from '@/store/useAppStore';

export function Sidebar() {
  const demoMode = useAppStore((s) => s.demoMode);
  const items = demoMode ? NAV_ITEMS.filter((item) => DEMO_NAV_PATHS.includes(item.path)) : NAV_ITEMS;

  return (
    <>
      <aside className="fixed left-0 top-0 z-50 hidden h-full w-[76px] flex-col items-center border-r border-white/[0.06] bg-[#050b15]/95 backdrop-blur-xl md:flex">
        <NavLink to="/" className="group mb-7 mt-5 flex flex-col items-center gap-1" title="ASTROX — bosh sahifa">
          <div className="relative grid h-10 w-10 place-items-center rounded-xl border border-cyan-300/40 bg-cyan-400/[0.08] shadow-glow-sm">
            <span className="font-display text-lg font-bold tracking-tighter text-cyan-200">A</span>
            <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-cyan-300 shadow-glow-sm" />
          </div>
          <span className="font-display text-[8px] font-bold tracking-[0.18em] text-slate-500 group-hover:text-cyan-200">ASTROX</span>
        </NavLink>

        <nav className="flex w-full flex-1 flex-col items-center gap-1 overflow-y-auto py-2">
          {items.map(({ path, label, icon: Icon }, index) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              title={demoMode && path === '/' ? 'Bosh sahifa' : label}
              className={({ isActive }) =>
                `group relative grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-all duration-300 ${
                  isActive
                    ? 'bg-cyan-400/[0.12] text-cyan-200 shadow-glow-sm'
                    : 'text-slate-500 hover:bg-white/[0.04] hover:text-slate-200'
                }`
              }
            >
              {index === 7 && <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-emerald-300" />}
              <Icon size={19} strokeWidth={1.7} />
              <span className="pointer-events-none absolute left-[54px] z-50 whitespace-nowrap rounded-md border border-cyan-300/20 bg-[#071322] px-2.5 py-1.5 font-display text-[11px] text-cyan-100 opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
                {demoMode && path === '/' ? 'Bosh sahifa' : label}
              </span>
            </NavLink>
          ))}
        </nav>
        <div className="mb-4 font-mono text-[8px] tracking-widest text-slate-700">v1.0</div>
      </aside>

      <nav className="fixed bottom-0 left-0 right-0 z-50 flex gap-1 overflow-x-auto border-t border-white/[0.07] bg-[#050b15]/95 px-2 py-2 backdrop-blur-xl md:hidden">
        {items.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            className={({ isActive }) =>
              `flex min-w-[62px] flex-col items-center gap-1 rounded-lg px-2 py-1.5 text-[9px] transition ${isActive ? 'bg-cyan-400/10 text-cyan-200' : 'text-slate-500'}`
            }
          >
            <Icon size={17} strokeWidth={1.7} />
            <span className="whitespace-nowrap">{label.split(' ')[0]}</span>
          </NavLink>
        ))}
      </nav>
    </>
  );
}
