import { formatCurrency } from '../../lib/currency';

type TotalsCardProps = {
  subtotal: number;
  total: number;
  change: number;
  paymentMethod: 'cash' | 'card' | 'pix';
  isSubmitting: boolean;
  canSubmit: boolean;
  errorMessage: string | null;
  successMessage: string | null;
  blockerMessage: string | null;
  onSubmit: () => Promise<void>;
};

export function TotalsCard({
  subtotal,
  total,
  change,
  paymentMethod,
  isSubmitting,
  canSubmit,
  errorMessage,
  successMessage,
  blockerMessage,
  onSubmit,
}: TotalsCardProps) {
  return (
    <section className="rounded-3xl bg-slate-950 p-5 text-white shadow-lifted sm:p-6 xl:sticky xl:top-28">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-200">Fechamento</p>
          <h2 className="mt-1 text-xl font-black">Resumo da venda</h2>
        </div>
        <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">Pronto para cobrar</span>
      </div>

      <div className="mt-5 space-y-4">
        <div className="flex items-center justify-between text-sm text-slate-300">
          <span>Subtotal</span>
          <strong>{formatCurrency(subtotal)}</strong>
        </div>
        <div className="rounded-2xl bg-white/5 px-4 py-4">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <span>Total</span>
            <strong className="text-3xl font-black text-brand-300">{formatCurrency(total)}</strong>
          </div>
        </div>
        {paymentMethod === 'cash' ? (
          <div className="flex items-center justify-between rounded-2xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
            <span>Troco</span>
            <strong>{formatCurrency(change)}</strong>
          </div>
        ) : null}
      </div>

      {blockerMessage ? (
        <div className="mt-5 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          {blockerMessage}
        </div>
      ) : null}

      {errorMessage ? (
        <div className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100" aria-live="assertive">
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div className="mt-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100" aria-live="polite">
          {successMessage}
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => void onSubmit()}
        disabled={!canSubmit || isSubmitting}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-400"
      >
        {isSubmitting ? 'Finalizando venda...' : 'Finalizar venda'}
      </button>
    </section>
  );
}
