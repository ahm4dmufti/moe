<?php

namespace App\Http\Controllers\Products;

use App\Enums\ProductCategory;
use App\Http\Controllers\Controller;
use App\Http\Requests\Products\StoreProductRequest;
use App\Http\Requests\Products\UpdateProductRequest;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        $featured = Product::available()
            ->orderByDesc('price')
            ->take(3)
            ->get()
            ->map(fn ($p) => $this->formatProduct($p));

        $recent = Product::available()
            ->latest()
            ->take(5)
            ->get()
            ->map(fn ($p) => $this->formatProduct($p));

        return Inertia::render('products/index', compact('featured', 'recent'));
    }

    public function all(Request $request): Response
    {
        $query = Product::query();

        if ($search = $request->get('search')) {
            $query->where('name', 'like', "%{$search}%");
        }

        $allowedSorts = ['name', 'category', 'price', 'available', 'created_at'];
        $sortBy = in_array($request->get('sort'), $allowedSorts) ? $request->get('sort') : 'created_at';
        $sortDir = $request->get('dir') === 'asc' ? 'asc' : 'desc';

        $products = $query->orderBy($sortBy, $sortDir)
            ->paginate(15)
            ->withQueryString()
            ->through(fn ($p) => $this->formatProduct($p));

        return Inertia::render('products/all', [
            'products' => $products,
            'filters' => [
                'search' => $search ?? '',
                'sort' => $sortBy,
                'dir' => $sortDir,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('products/create', [
            'categories' => ProductCategory::options(),
        ]);
    }

    public function store(StoreProductRequest $request): RedirectResponse
    {
        $data = $request->validated();

        if ($request->hasFile('image')) {
            $data['image_path'] = $request->file('image')->store('products', 'public');
        }

        unset($data['image']);

        Product::create($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Product created successfully.']);

        return to_route('products.all');
    }

    public function edit(Product $product): Response
    {
        return Inertia::render('products/edit', [
            'product' => $this->formatProduct($product),
            'categories' => ProductCategory::options(),
        ]);
    }

    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $data = $request->validated();

        if ($request->hasFile('image')) {
            if ($product->image_path) {
                Storage::disk('public')->delete($product->image_path);
            }
            $data['image_path'] = $request->file('image')->store('products', 'public');
        }

        unset($data['image']);

        $data['available'] = $data['available'] ?? $product->available;

        $product->update($data);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Product updated successfully.']);

        return to_route('products.all');
    }

    public function destroy(Product $product): RedirectResponse
    {
        if ($product->image_path) {
            Storage::disk('public')->delete($product->image_path);
        }

        $product->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Product deleted.']);

        return to_route('products.all');
    }

    private function formatProduct(Product $product): array
    {
        return [
            'id' => $product->id,
            'name' => $product->name,
            'category' => $product->category->value,
            'category_label' => $product->category->label(),
            'description' => $product->description,
            'price' => (float) $product->price,
            'image_url' => $product->image_path
                ? Storage::disk('public')->url($product->image_path)
                : null,
            'available' => $product->available,
            'created_at' => $product->created_at->toISOString(),
        ];
    }
}
