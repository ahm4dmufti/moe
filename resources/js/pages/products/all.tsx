import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowDownUp,
    ArrowUpDown,
    Edit,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { Product, ProductFilters } from '@/types';

type PaginatedProducts = {
    data: Product[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
};

type Props = {
    products: PaginatedProducts;
    filters: ProductFilters;
};

function SortButton({
    column,
    label,
    filters,
}: {
    column: string;
    label: string;
    filters: ProductFilters;
}) {
    const isActive = filters.sort === column;
    const nextDir = isActive && filters.dir === 'asc' ? 'desc' : 'asc';

    return (
        <button
            onClick={() =>
                router.get(
                    '/products/all',
                    { ...filters, sort: column, dir: nextDir },
                    { preserveScroll: true, replace: true },
                )
            }
            className="flex items-center gap-1 font-medium hover:text-foreground"
        >
            {label}
            {isActive ? (
                <ArrowDownUp className="h-3 w-3" />
            ) : (
                <ArrowUpDown className="h-3 w-3 opacity-40" />
            )}
        </button>
    );
}

export default function ProductsAll({ products, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const { currentTeam } = usePage().props;

    const handleSearch = useCallback(
        (value: string) => {
            setSearch(value);
            router.get(
                '/products/all',
                { ...filters, search: value, page: 1 },
                { preserveScroll: true, replace: true },
            );
        },
        [filters],
    );

    const handleDelete = (product: Product) => {
        if (!confirm(`Delete "${product.name}"? This cannot be undone.`)) {
            return;
        }
        router.delete(`/products/${product.id}`, {
            onSuccess: () => toast.success('Product deleted.'),
        });
    };

    const breadcrumbs = [
        {
            title: 'Dashboard',
            href: currentTeam ? `/${currentTeam.slug}/dashboard` : '/',
        },
        { title: 'Inventory', href: '/products/all' },
    ];

    return (
        <>
            <Head title="Inventory" />

            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-semibold">Inventory</h1>
                        <p className="text-sm text-muted-foreground">
                            {products.total} product
                            {products.total !== 1 ? 's' : ''} total
                        </p>
                    </div>
                    <Link href="/products/create">
                        <Button>
                            <Plus className="h-4 w-4" />
                            Add Product
                        </Button>
                    </Link>
                </div>

                {/* Search */}
                <div className="relative max-w-sm">
                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        className="pl-9"
                        placeholder="Search products…"
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                    />
                </div>

                {/* Table */}
                <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="px-4 py-3 text-left text-muted-foreground">
                                    <SortButton
                                        column="name"
                                        label="Name"
                                        filters={filters}
                                    />
                                </th>
                                <th className="px-4 py-3 text-left text-muted-foreground">
                                    <SortButton
                                        column="category"
                                        label="Category"
                                        filters={filters}
                                    />
                                </th>
                                <th className="px-4 py-3 text-right text-muted-foreground">
                                    <SortButton
                                        column="price"
                                        label="Price"
                                        filters={filters}
                                    />
                                </th>
                                <th className="px-4 py-3 text-center text-muted-foreground">
                                    <SortButton
                                        column="available"
                                        label="Status"
                                        filters={filters}
                                    />
                                </th>
                                <th className="px-4 py-3 text-right text-muted-foreground">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {products.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-12 text-center text-muted-foreground"
                                    >
                                        No products found.
                                    </td>
                                </tr>
                            ) : (
                                products.data.map((product) => (
                                    <tr
                                        key={product.id}
                                        className="hover:bg-muted/30"
                                    >
                                        <td className="px-4 py-3 font-medium">
                                            {product.name}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {product.category_label}
                                        </td>
                                        <td className="px-4 py-3 text-right font-medium">
                                            $
                                            {product.price.toLocaleString(
                                                'en-US',
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <Badge
                                                variant={
                                                    product.available
                                                        ? 'default'
                                                        : 'secondary'
                                                }
                                            >
                                                {product.available
                                                    ? 'Available'
                                                    : 'Unavailable'}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    href={`/products/${product.id}/edit`}
                                                >
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() =>
                                                        handleDelete(product)
                                                    }
                                                    className="text-destructive hover:text-destructive"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {products.last_page > 1 && (
                    <div className="flex items-center justify-center gap-2">
                        {products.links.map((link, i) => (
                            <button
                                key={i}
                                disabled={!link.url}
                                onClick={() =>
                                    link.url && router.get(link.url)
                                }
                                className={[
                                    'rounded px-3 py-1 text-sm',
                                    link.active
                                        ? 'bg-primary text-primary-foreground'
                                        : 'hover:bg-muted',
                                    !link.url
                                        ? 'cursor-not-allowed opacity-40'
                                        : '',
                                ].join(' ')}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}

ProductsAll.layout = (props: { currentTeam?: { slug: string } | null }) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam
                ? `/${props.currentTeam.slug}/dashboard`
                : '/',
        },
        { title: 'Inventory', href: '/products/all' },
    ],
});
