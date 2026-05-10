import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import type { CategoryOption } from '@/types';
import ProductForm from './form';

type Props = {
    categories: CategoryOption[];
};

export default function CreateProduct({ categories }: Props) {
    return (
        <>
            <Head title="Add Product" />
            <h1 className="sr-only">Add Product</h1>

            <div className="max-w-2xl space-y-6">
                <Heading
                    variant="small"
                    title="Add Product"
                    description="Add a new item to the gallery inventory"
                />

                <ProductForm
                    categories={categories}
                    submitUrl="/products"
                    method="post"
                />
            </div>
        </>
    );
}

CreateProduct.layout = {
    breadcrumbs: [
        { title: 'Inventory', href: '/products/all' },
        { title: 'Add Product', href: '/products/create' },
    ],
};
