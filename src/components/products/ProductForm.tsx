import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productSchema, type ProductSchema } from '../../lib/validators';
import type { Product, ProductFormInput } from '../../types/product';

type ProductFormProps = {
  initialData?: Product | null;
  isSaving: boolean;
  onCancelEdit: () => void;
  onSubmit: (values: ProductFormInput) => Promise<void>;
};

const emptyValues: ProductSchema = {
  name: '',
  description: '',
  category: '',
  price: 0,
  is_active: true,
};

export function ProductForm({ initialData, isSaving, onCancelEdit, onSubmit }: ProductFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductSchema>({
    resolver: zodResolver(productSchema),
    defaultValues: emptyValues,
  });

  useEffect(() => {
    if (initialData) {
      reset({
        name: initialData.name,
        description: initialData.description ?? '',
        category: initialData.category ?? '',
        price: initialData.price,
        is_active: initialData.is_active,
      });
      return;
    }

    reset(emptyValues);
  }, [initialData, reset]);

  const isEditing = Boolean(initialData);

  return (
    <section
      className={`rounded-3xl p-5 shadow-soft sm:p-6 ${
        isEditing ? 'border border-brand-200 bg-brand-50/60' : 'bg-white'
      }`}
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          {isEditing ? (
            <span className="inline-flex rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white">
              Editando agora
            </span>
          ) : null}
          <h2 className="mt-2 text-xl font-bold text-slate-900">
            {isEditing ? 'Atualizar lanche' : 'Novo lanche'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {isEditing
              ? `Revise os dados de ${initialData?.name} antes de salvar.`
              : 'Cadastre opções como Beagle, Husky e Dachshund com preço e categoria.'}
          </p>
        </div>
        {isEditing ? (
          <button
            type="button"
            onClick={() => {
              onCancelEdit();
              reset(emptyValues);
            }}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-brand-200 bg-white px-4 py-2 text-sm font-semibold text-brand-700 transition hover:border-brand-300 hover:bg-brand-50"
          >
            Cancelar edição
          </button>
        ) : null}
      </div>

      <form className="grid gap-4" onSubmit={handleSubmit(async (values: ProductSchema) => onSubmit(values))}>
        <div className="grid gap-4 lg:grid-cols-2">
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Nome do lanche
            <input
              {...register('name')}
              placeholder="Ex.: Beagle"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-500"
            />
            {errors.name ? <span className="text-sm text-red-600">{errors.name.message}</span> : null}
          </label>

          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Categoria
            <input
              {...register('category')}
              placeholder="Ex.: Tradicional"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-500"
            />
            {errors.category ? <span className="text-sm text-red-600">{errors.category.message}</span> : null}
          </label>
        </div>

        <label className="grid gap-2 text-sm font-medium text-slate-700">
          Descrição
          <textarea
            {...register('description')}
            placeholder="Descreva os ingredientes ou destaque do lanche"
            rows={4}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-500"
          />
          {errors.description ? <span className="text-sm text-red-600">{errors.description.message}</span> : null}
        </label>

        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <label className="grid gap-2 text-sm font-medium text-slate-700">
            Preço
            <input
              {...register('price', { valueAsNumber: true })}
              type="number"
              step="0.01"
              min="0"
              placeholder="0,00"
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-brand-500"
            />
            {errors.price ? <span className="text-sm text-red-600">{errors.price.message}</span> : null}
          </label>

          <label className="flex min-h-11 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700">
            <input {...register('is_active')} type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600" />
            Produto ativo no PDV
          </label>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex min-h-12 justify-center rounded-2xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSaving ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Cadastrar lanche'}
        </button>
      </form>
    </section>
  );
}
