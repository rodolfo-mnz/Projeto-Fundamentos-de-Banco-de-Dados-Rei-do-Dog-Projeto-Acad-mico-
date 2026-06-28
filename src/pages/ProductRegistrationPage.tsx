import { useEffect, useRef, useState } from 'react';
import { ProductForm } from '../components/products/ProductForm';
import { ProductList } from '../components/products/ProductList';
import { createProduct, listProducts, toggleProductStatus, updateProduct } from '../services/products';
import type { Product, ProductFormInput } from '../types/product';

export function ProductRegistrationPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const formWrapperRef = useRef<HTMLDivElement | null>(null);

  async function loadProducts() {
    setIsLoading(true);
    setError(null);

    try {
      const rows = await listProducts();
      setProducts(rows);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível carregar os produtos.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadProducts();
  }, []);

  useEffect(() => {
    if (!selectedProduct || !formWrapperRef.current) {
      return;
    }

    formWrapperRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [selectedProduct]);

  async function handleSubmit(values: ProductFormInput) {
    setIsSaving(true);
    setError(null);
    setFeedback(null);

    try {
      if (selectedProduct) {
        await updateProduct(selectedProduct.id, values);
        setFeedback('Lanche atualizado com sucesso.');
      } else {
        await createProduct(values);
        setFeedback('Lanche cadastrado com sucesso.');
      }

      setSelectedProduct(null);
      await loadProducts();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível salvar o produto.';
      setError(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleStatus(product: Product) {
    setError(null);
    setFeedback(null);

    try {
      await toggleProductStatus(product.id, !product.is_active);
      setFeedback(product.is_active ? 'Produto desativado no PDV.' : 'Produto reativado no PDV.');
      await loadProducts();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível alterar o status do produto.';
      setError(message);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.02fr_1.45fr]">
      <div ref={formWrapperRef} className="space-y-4 xl:sticky xl:top-28 xl:self-start">
        {selectedProduct ? (
          <div className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-700">
            Você está editando <strong>{selectedProduct.name}</strong>. Salve as alterações ou cancele para voltar ao modo de cadastro.
          </div>
        ) : null}
        {feedback ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700" aria-live="polite">
            {feedback}
          </div>
        ) : null}
        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" aria-live="assertive">
            {error}
          </div>
        ) : null}
        <ProductForm
          initialData={selectedProduct}
          isSaving={isSaving}
          onCancelEdit={() => setSelectedProduct(null)}
          onSubmit={handleSubmit}
        />
      </div>
      <ProductList
        products={products}
        isLoading={isLoading}
        selectedProductId={selectedProduct?.id ?? null}
        onEdit={setSelectedProduct}
        onToggleStatus={handleToggleStatus}
      />
    </div>
  );
}
