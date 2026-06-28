import { formatCurrency, parseCurrencyInput } from '../../lib/currency';
import type { PaymentMethod } from '../../types/sale';

type PaymentMethodSelectorProps = {
  paymentMethod: PaymentMethod;
  amountPaid: string;
  total: number;
  change: number;
  onPaymentMethodChange: (value: PaymentMethod) => void;
  onAmountPaidChange: (value: string) => void;
};

const paymentOptions: Array<{ value: PaymentMethod; label: string; description: string }> = [
  { value: 'cash', label: 'Dinheiro', description: 'Calcula troco automaticamente.' },
  { value: 'card', label: 'Cartão', description: 'Finaliza sem troco.' },
  { value: 'pix', label: 'PIX', description: 'Pagamento instantâneo fictício.' },
];

export function PaymentMethodSelector({
  paymentMethod,
  amountPaid,
  total,
  change,
  onPaymentMethodChange,
  onAmountPaidChange,
}: PaymentMethodSelectorProps) {
  const receivedAmount = parseCurrencyInput(amountPaid);
  const remainingAmount = Math.max(total - receivedAmount, 0);
  const hasEnoughCash = receivedAmount >= total;

  return (
    <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-900">Pagamento</h2>
        <p className="mt-1 text-sm text-slate-500">Escolha a forma de pagamento da venda.</p>
      </div>

      <div className="grid gap-3">
        {paymentOptions.map((option) => {
          const isActive = paymentMethod === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onPaymentMethodChange(option.value)}
              className={`rounded-2xl border p-4 text-left transition ${
                isActive
                  ? 'border-brand-500 bg-brand-50 shadow-soft'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
              }`}
              aria-pressed={isActive}
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{option.label}</h3>
                  <p className="mt-1 text-sm text-slate-500">{option.description}</p>
                </div>
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
                    isActive ? 'border-brand-500 bg-brand-500 text-white' : 'border-slate-300 bg-white text-transparent'
                  }`}
                >
                  •
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {paymentMethod === 'cash' ? (
        <div className="mt-5 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Valor recebido
            <input
              type="number"
              min="0"
              step="0.01"
              value={amountPaid}
              onChange={(event) => onAmountPaidChange(event.target.value)}
              placeholder="0,00"
              className="rounded-2xl border border-brand-200 bg-white px-4 py-3 outline-none transition focus:border-brand-500"
            />
          </label>
          <div className="mt-3 rounded-2xl bg-white px-4 py-3 text-sm">
            {hasEnoughCash ? (
              <p className="font-medium text-emerald-700">Troco previsto: {formatCurrency(change)}</p>
            ) : (
              <p className="font-medium text-amber-700">Faltam {formatCurrency(remainingAmount)} para concluir em dinheiro.</p>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}
