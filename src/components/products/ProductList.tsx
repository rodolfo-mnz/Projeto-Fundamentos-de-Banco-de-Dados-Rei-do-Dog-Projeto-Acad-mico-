import { useMemo, useState } from 'react';
import type { Product } from '../../types/product';
import { formatCurrency } from '../../lib/currency';

type ProductListProps = {
  products: Product[];
  isLoading: boolean;
  selectedProductId?: string | null;
  onEdit: (product: Product) => void;
  onToggleStatus: (product: Product) => Promise<void>;
};

export function ProductList({
  products,
  isLoading,
  selectedProductId,
  onEdit,
  onToggleStatus,
}: ProductListProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = [product.name, product.category ?? '', product.description ?? '']
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && product.is_active) ||
        (statusFilter === 'inactive' && !product.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [products, search, statusFilter]);

  const activeCount = products.filter((product) => product.is_active).length;
  const inactiveCount = products.length - activeCount;

  return (
    <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
      <div className="mb-5 flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Produtos cadastrados</h2>
            <p className="mt-1 text-sm text-slate-500">
              Edite preços, categorias e controle quais itens aparecem no PDV.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.18em]">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">{products.length} total</span>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">{activeCount} ativos</span>
            <span className="rounded-full bg-slate-200 px-3 py-1 text-slate-600">{inactiveCount} inativos</span>
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-[1fr_auto]">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar por nome, categoria ou descrição"
            className="min-h-11 rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-500"
          />
          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-100 p-1 text-sm font-semibold text-slate-600">
            {[
              { value: 'all', label: 'Todos' },
              { value: 'active', label: 'Ativos' },
              { value: 'inactive', label: 'Inativos' },
            ].map((option) => {
              const isActive = statusFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setStatusFilter(option.value as 'all' | 'active' | 'inactive')}
                  className={`rounded-xl px-3 py-2 transition ${
                    isActive ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="animate-pulse rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="h-5 w-32 rounded bg-slate-200" />
              <div className="mt-3 h-4 w-full rounded bg-slate-200" />
              <div className="mt-2 h-4 w-3/4 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
          Nenhum lanche encontrado com os filtros atuais.
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredProducts.map((product) => {
            const isSelected = selectedProductId === product.id;

            return (
              <article
                key={product.id}
                className={`rounded-2xl border p-4 transition ${
                  isSelected
                    ? 'border-brand-300 bg-brand-50 shadow-soft'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{product.name}</h3>
                      {isSelected ? (
                        <span className="rounded-full bg-brand-500 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                          Em edição
                        </span>
                      ) : null}
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] ${
                          product.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {product.is_active ? 'Ativo' : 'Inativo'}
                      </span>
                      {product.category ? (
                        <span className="rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-700">
                          {product.category}
                        </span>
                      ) : null}
                    </div>
                    <p className="line-clamp-2 text-sm text-slate-500">
                      {product.description || 'Sem descrição cadastrada.'}
                    </p>
                  </div>
                  <div className="flex min-w-[190px] flex-col gap-3 lg:items-end">
                    <strong className="text-xl font-black text-brand-600">{formatCurrency(product.price)}</strong>
                    <div className="flex flex-wrap gap-2 lg:justify-end">
                      <button
                        type="button"
                        onClick={() => onEdit(product)}
                        className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleStatus(product)}
                        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                      >
                        {product.is_active ? 'Desativar' : 'Ativar'}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
