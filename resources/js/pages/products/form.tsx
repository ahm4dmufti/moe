import { useForm } from 'laravel-precognition-react-inertia';
import { Loader2, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { CategoryOption, Product } from '@/types';

type FormData = {
    name: string;
    category: string;
    description: string;
    price: string;
    image: File | null;
    available: boolean;
};

type Props = {
    product?: Product;
    categories: CategoryOption[];
    submitUrl: string;
    method: 'post' | 'put';
};

export default function ProductForm({
    product,
    categories,
    submitUrl,
    method,
}: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(
        product?.image_url ?? null,
    );

    const form = useForm(method, submitUrl, {
        name: product?.name ?? '',
        category: product?.category ?? '',
        description: product?.description ?? '',
        price: product?.price?.toString() ?? '',
        image: null as File | null,
        available: product?.available ?? true,
    } as FormData);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        form.setData('image', file);
        if (file) {
            const reader = new FileReader();
            reader.onload = () => setImagePreview(reader.result as string);
            reader.readAsDataURL(file);
        } else {
            setImagePreview(product?.image_url ?? null);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.submit({
            forceFormData: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div className="grid gap-2">
                <Label htmlFor="name">
                    Name <span className="text-destructive">*</span>
                </Label>
                <Input
                    id="name"
                    value={form.data.name}
                    onChange={(e) => form.setData('name', e.target.value)}
                    onBlur={() => form.validate('name')}
                    placeholder="Product name"
                />
                <InputError message={form.errors.name} />
            </div>

            {/* Category */}
            <div className="grid gap-2">
                <Label htmlFor="category">
                    Category <span className="text-destructive">*</span>
                </Label>
                <Select
                    value={form.data.category}
                    onValueChange={(v) => {
                        form.setData('category', v);
                        form.validate('category');
                    }}
                >
                    <SelectTrigger id="category">
                        <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                        {categories.map((cat) => (
                            <SelectItem key={cat.value} value={cat.value}>
                                {cat.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <InputError message={form.errors.category} />
            </div>

            {/* Description */}
            <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                    id="description"
                    rows={4}
                    value={form.data.description}
                    onChange={(e) =>
                        form.setData('description', e.target.value)
                    }
                    onBlur={() => form.validate('description')}
                    placeholder="Describe the item, its history and condition…"
                    className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex min-h-[80px] w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                />
                <InputError message={form.errors.description} />
            </div>

            {/* Price */}
            <div className="grid gap-2">
                <Label htmlFor="price">
                    Price (USD) <span className="text-destructive">*</span>
                </Label>
                <div className="relative">
                    <span className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
                        $
                    </span>
                    <Input
                        id="price"
                        type="number"
                        min="0"
                        step="0.01"
                        className="pl-6"
                        value={form.data.price}
                        onChange={(e) => form.setData('price', e.target.value)}
                        onBlur={() => form.validate('price')}
                        placeholder="0.00"
                    />
                </div>
                <InputError message={form.errors.price} />
            </div>

            {/* Image */}
            <div className="grid gap-2">
                <Label>Image</Label>
                <div className="flex flex-col gap-3">
                    {imagePreview && (
                        <div className="relative w-40">
                            <img
                                src={imagePreview}
                                alt="Preview"
                                className="h-28 w-40 rounded-md border object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    setImagePreview(null);
                                    form.setData('image', null);
                                    if (fileInputRef.current) {
                                        fileInputRef.current.value = '';
                                    }
                                }}
                                className="absolute -top-2 -right-2 rounded-full bg-destructive p-0.5 text-white"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    )}
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-fit gap-2"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Upload className="h-4 w-4" />
                        {imagePreview ? 'Change Image' : 'Upload Image'}
                    </Button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageChange}
                    />
                </div>
                <InputError message={form.errors.image} />
            </div>

            {/* Available */}
            <div className="flex items-center gap-3">
                <input
                    id="available"
                    type="checkbox"
                    checked={form.data.available}
                    onChange={(e) =>
                        form.setData('available', e.target.checked)
                    }
                    className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="available" className="cursor-pointer">
                    Available for sale
                </Label>
            </div>

            {/* Submit */}
            <div className="flex gap-3">
                <Button type="submit" disabled={form.processing}>
                    {form.processing && (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    {product ? 'Update Product' : 'Create Product'}
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    onClick={() => window.history.back()}
                >
                    Cancel
                </Button>
            </div>
        </form>
    );
}
