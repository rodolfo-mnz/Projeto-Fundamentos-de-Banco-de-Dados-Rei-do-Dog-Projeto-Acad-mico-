import type { CartItem } from '../../types/sale';
import { formatCurrency } from '../../lib/currency';

type CartPanelProps = {
  items: CartItem[];
  totalItems: number;
  highlightedProductId: string | null;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  onRemove: (productId: string) => void;
};

export function CartPanel({
  items,
  totalItems,
  highlightedProductId,
  onIncrement,
  onDecrement,
  onRemove,
}: CartPanelProps) {
  return (
    <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Carrinho</h2>
          <p className="mt-1 text-sm text-slate-500">Revise os itens antes de finalizar a venda.</p>
        </div>
        <span className="inline-flex w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-600">
          {totalItems} un.
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center text-sm text-slate-500">
          Seu carrinho está vazio.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isHighlighted = highlightedProductId === item.product.id;
            const lineTotal = item.product.price * item.quantity;

            return (
              <article
                key={item.product.id}
                className={`rounded-2xl border p-4 transition ${
                  isHighlighted
                    ? 'border-brand-300 bg-brand-50 shadow-soft'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900">{item.product.name}</h3>
                      <p className="mt-1 text-sm text-slate-500">{formatCurrency(item.product.price)} por unidade</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Subtotal</p>
                      <strong className="mt-1 block text-lg font-black text-brand-600">
                        {formatCurrency(lineTotal)}
                      </strong>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="inline-flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-2 py-2 sm:w-auto sm:justify-start sm:gap-2">
                      <button
                        type="button"
                        onClick={() => onDecrement(item.product.id)}
                        className="h-11 w-11 rounded-xl bg-white text-lg font-bold text-slate-700 transition hover:bg-slate-100"
                        aria-label={`Diminuir quantidade de ${item.product.name}`}
                      >
                        -
                      </button>
                      <span className="min-w-10 text-center text-sm font-semibold text-slate-900">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onIncrement(item.product.id)}
                        className="h-11 w-11 rounded-xl bg-white text-lg font-bold text-slate-700 transition hover:bg-slate-100"
                        aria-label={`Aumentar quantidade de ${item.product.name}`}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(item.product.id)}
                      className="inline-flex h-11 items-center justify-center rounded-xl border border-red-200 px-4 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Remover item
                    </button>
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
