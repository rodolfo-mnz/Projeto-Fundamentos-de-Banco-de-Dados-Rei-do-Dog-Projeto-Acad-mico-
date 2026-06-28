import type { Product } from '../../types/product';
import { formatCurrency } from '../../lib/currency';

type ProductSelectorProps = {
  products: Product[];
  isLoading: boolean;
  recentlyAddedProductId: string | null;
  onSelect: (product: Product) => void;
};

export function ProductSelector({
  products,
  isLoading,
  recentlyAddedProductId,
  onSelect,
}: ProductSelectorProps) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Escolha os lanches</h2>
          <p className="mt-1 text-sm text-slate-500">Toque em um item para adicionar ao carrinho e acelerar o atendimento.</p>
        </div>
        <span className="inline-flex w-fit rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">
          {products.length} ativos
        </span>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="animate-pulse rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="h-5 w-28 rounded bg-slate-200" />
              <div className="mt-3 h-4 w-full rounded bg-slate-200" />
              <div className="mt-2 h-4 w-4/5 rounded bg-slate-200" />
              <div className="mt-6 flex items-center justify-between">
                <div className="h-6 w-24 rounded bg-slate-200" />
                <div className="h-4 w-16 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
          Nenhum produto ativo disponível no momento.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            const isRecentlyAdded = recentlyAddedProductId === product.id;

            return (
              <button
                key={product.id}
                type="button"
                onClick={() => onSelect(product)}
                className={`group rounded-2xl border p-5 text-left transition focus-visible:outline-none ${
                  isRecentlyAdded
                    ? 'border-brand-400 bg-brand-50 shadow-lifted'
                    : 'border-slate-200 bg-white hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-slate-900">{product.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                      {product.description || 'Lanche sem descrição.'}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-600">
                    {product.category || 'Geral'}
                  </span>
                </div>
                <div className="mt-6 flex items-center justify-between gap-3">
                  <strong className="text-xl font-black text-brand-600">{formatCurrency(product.price)}</strong>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      isRecentlyAdded
                        ? 'bg-brand-500 text-white'
                        : 'bg-slate-100 text-slate-700 group-hover:bg-brand-100 group-hover:text-brand-700'
                    }`}
                  >
                    {isRecentlyAdded ? 'Adicionado' : 'Adicionar'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
