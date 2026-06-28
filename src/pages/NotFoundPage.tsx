import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="rounded-3xl bg-white p-10 text-center shadow-soft">
      <span className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">404</span>
      <h2 className="mt-4 text-3xl font-black text-slate-900">Página não encontrada</h2>
      <p className="mt-3 text-sm text-slate-500">
        Volte para o PDV principal ou acesse o cadastro de lanches.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="rounded-2xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Ir para o PDV
        </Link>
        <Link
          to="/cadastro"
          className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
        >
          Ir para o cadastro
        </Link>
      </div>
    </section>
  );
}
