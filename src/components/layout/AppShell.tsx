import { NavLink } from 'react-router-dom';
import type { PropsWithChildren } from 'react';

const navItems = [
  { to: '/', label: 'PDV' },
  { to: '/cadastro', label: 'Cadastro de lanches' },
];

export function AppShell({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen bg-transparent text-slate-900">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/95 text-white shadow-soft backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <span className="inline-flex rounded-full bg-brand-500/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-brand-100">
                PDV acadêmico
              </span>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">Rei do Dog</h1>
                <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 md:inline-flex">
                  Banco local + React + TypeScript
                </span>
              </div>
              <p className="mt-1 max-w-2xl text-xs text-slate-300 sm:text-sm">
                Cadastre lanches com nomes de raças reais e finalize vendas com troco e pagamentos fictícios.
              </p>
            </div>
          </div>
          <nav className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `inline-flex items-center justify-center rounded-2xl border px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'border-brand-400 bg-brand-500 text-white shadow-lifted'
                      : 'border-white/10 bg-white/5 text-slate-200 hover:border-white/20 hover:bg-white/10'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
    </div>
  );
}
