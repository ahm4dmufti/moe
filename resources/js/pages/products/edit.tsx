import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import type { CategoryOption, Product } from '@/types';
import ProductForm from './form';

type Props = {
    product: Product;
    categories: CategoryOption[];
};

export default function EditProduct({ product, categories }: Props) {
    return (
        <>
            <Head title={`Edit — ${product.name}`} />
            <h1 className="sr-only">Edit Product</h1>

            <div className="max-w-2xl space-y-6">
                <Heading
                    variant="small"
                    title="Edit Product"
                    description={product.name}
                />

                <ProductForm
                    product={product}
                    categories={categories}
                    submitUrl={`/products/${product.id}`}
                    method="put"
                />
            </div>
        </>
    );
}

EditProduct.layout = {
    breadcrumbs: [
        { title: 'Inventory', href: '/products/all' },
        { title: 'Edit Product', href: '#' },
    ],
};
