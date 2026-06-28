import { useEffect, useMemo, useState } from 'react';
import { CartPanel } from '../components/pos/CartPanel';
import { PaymentMethodSelector } from '../components/pos/PaymentMethodSelector';
import { ProductSelector } from '../components/pos/ProductSelector';
import { TotalsCard } from '../components/pos/TotalsCard';
import { useCart } from '../hooks/useCart';
import { useSaleCalculator } from '../hooks/useSaleCalculator';
import { parseCurrencyInput } from '../lib/currency';
import { listActiveProducts } from '../services/products';
import { createSale } from '../services/sales';
import { listUsers } from '../services/users';
import type { Product } from '../types/product';
import type { PaymentMethod } from '../types/sale';
import type { User } from '../types/user';

export function PosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [amountPaidInput, setAmountPaidInput] = useState('0');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [recentlyAddedProductId, setRecentlyAddedProductId] = useState<string | null>(null);

  const { items, totalItems, addProduct, increment, decrement, remove, clear } = useCart();
  const amountPaid = parseCurrencyInput(amountPaidInput);
  const { subtotal, total, change, isCashPaymentValid } = useSaleCalculator(items, amountPaid, paymentMethod);

  useEffect(() => {
    async function loadInitialData() {
      setIsLoadingProducts(true);
      setIsLoadingUsers(true);
      setErrorMessage(null);

      try {
        const [productRows, userRows] = await Promise.all([listActiveProducts(), listUsers()]);
        setProducts(productRows);
        setUsers(userRows);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Não foi possível carregar os dados do PDV.';
        setErrorMessage(message);
      } finally {
        setIsLoadingProducts(false);
        setIsLoadingUsers(false);
      }
    }

    void loadInitialData();
  }, []);

  useEffect(() => {
    if (!recentlyAddedProductId) {
      return;
    }

    const timeout = window.setTimeout(() => setRecentlyAddedProductId(null), 1200);
    return () => window.clearTimeout(timeout);
  }, [recentlyAddedProductId]);

  const blockerMessage = useMemo(() => {
    if (items.length === 0) {
      return 'Adicione pelo menos um produto ao carrinho para concluir a venda.';
    }

    if (paymentMethod === 'cash' && !isCashPaymentValid) {
      return 'O valor recebido em dinheiro ainda não cobre o total da venda.';
    }

    return null;
  }, [items.length, paymentMethod, isCashPaymentValid]);

  const canSubmit = useMemo(() => {
    if (items.length === 0) return false;
    if (paymentMethod === 'cash' && !isCashPaymentValid) return false;
    return true;
  }, [items.length, paymentMethod, isCashPaymentValid]);

  function handleSelectProduct(product: Product) {
    addProduct(product);
    setRecentlyAddedProductId(product.id);
    setSuccessMessage(null);
    setErrorMessage(null);
  }

  async function handleSubmit() {
    if (!canSubmit) {
      setErrorMessage('Revise o carrinho e o valor recebido antes de finalizar.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await createSale({
        user_id: selectedUserId || null,
        payment_method: paymentMethod,
        amount_paid: paymentMethod === 'cash' ? amountPaid : total,
        items: items.map((item) => ({ product_id: item.product.id, quantity: item.quantity })),
      });

      clear();
      setAmountPaidInput('0');
      setSelectedUserId('');
      setPaymentMethod('cash');
      setRecentlyAddedProductId(null);
      setSuccessMessage('Venda registrada com sucesso no banco local.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível concluir a venda.';
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr] xl:items-start">
      <ProductSelector
        products={products}
        isLoading={isLoadingProducts}
        recentlyAddedProductId={recentlyAddedProductId}
        onSelect={handleSelectProduct}
      />

      <div className="grid gap-4 xl:gap-5">
        <section className="rounded-3xl bg-white p-5 shadow-soft sm:p-6">
          <label htmlFor="buyer" className="block text-sm font-semibold text-slate-700">
            Quem comprou?
          </label>
          <select
            id="buyer"
            value={selectedUserId}
            onChange={(event) => setSelectedUserId(event.target.value)}
            disabled={isLoadingUsers}
            className="mt-3 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-brand-400 focus:bg-white"
          >
            <option value="">Cliente não identificado</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
                {user.phone ? ` - ${user.phone}` : ''}
              </option>
            ))}
          </select>
        </section>
        <CartPanel
          items={items}
          totalItems={totalItems}
          highlightedProductId={recentlyAddedProductId}
          onIncrement={increment}
          onDecrement={decrement}
          onRemove={remove}
        />
        <PaymentMethodSelector
          paymentMethod={paymentMethod}
          amountPaid={amountPaidInput}
          total={total}
          change={change}
          onPaymentMethodChange={setPaymentMethod}
          onAmountPaidChange={setAmountPaidInput}
        />
        <TotalsCard
          subtotal={subtotal}
          total={total}
          change={change}
          paymentMethod={paymentMethod}
          isSubmitting={isSubmitting}
          canSubmit={canSubmit}
          errorMessage={errorMessage}
          successMessage={successMessage}
          blockerMessage={blockerMessage}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
