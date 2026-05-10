export type ProductCategory =
    | 'painting'
    | 'antique_piece'
    | 'vase'
    | 'handcraft'
    | 'old_electronic';

export type Product = {
    id: number;
    name: string;
    category: ProductCategory;
    category_label: string;
    description: string | null;
    price: number;
    image_url: string | null;
    available: boolean;
    created_at: string;
};

export type CategoryOption = {
    value: ProductCategory;
    label: string;
};

export type ProductFilters = {
    search: string;
    sort: string;
    dir: 'asc' | 'desc';
};
