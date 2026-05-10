import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Gem } from 'lucide-react'; // Gem kept for empty-state card placeholder
import { dashboard, login, register } from '@/routes';
import type { Product } from '@/types';

type Props = {
    featured: Product[];
    recent: Product[];
};

function ProductCard({ product }: { product: Product }) {
    return (
        <div className="overflow-hidden rounded-xl border border-[#e0d9cf] bg-white dark:border-[#2a2520] dark:bg-[#16140f]">
            <div className="aspect-[4/3] bg-[#f5f0e8] dark:bg-[#1e1c16]">
                {product.image_url ? (
                    <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <Gem className="h-10 w-10 text-[#c4b99a] dark:text-[#4a4438]" />
                    </div>
                )}
            </div>
            <div className="p-4">
                <span className="mb-1 inline-block rounded-full bg-[#f5f0e8] px-2 py-0.5 text-xs text-[#8B6914] dark:bg-[#2a2520]">
                    {product.category_label}
                </span>
                <h3 className="mb-2 font-medium leading-snug">{product.name}</h3>
                {product.description && (
                    <p className="mb-3 line-clamp-2 text-sm text-[#6b6358] dark:text-[#9e9389]">
                        {product.description}
                    </p>
                )}
                <p className="text-lg font-semibold text-[#8B6914]">
                    ${product.price.toLocaleString('en-US', { minimumFractionDigits: 0 })}
                </p>
            </div>
        </div>
    );
}

export default function ProductsIndex({ featured, recent }: Props) {
    const { auth, currentTeam } = usePage().props;
    const dashboardUrl = currentTeam ? dashboard(currentTeam.slug) : '/';

    return (
        <>
            <Head title="Collection — Mufti Gallery" />

            <div className="min-h-screen bg-[#FAF7F2] text-[#1a1714] dark:bg-[#0f0e0c] dark:text-[#e8e3dc]">
                {/* Header */}
                <header className="border-b border-[#e0d9cf] dark:border-[#2a2520]">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                        <Link href="/" className="flex items-center gap-2">
                            <img src="/logo.png" alt="Mufti Gallery" className="h-9 w-auto object-contain" />
                        </Link>
                        <nav className="flex items-center gap-3">
                            {auth.user ? (
                                <Link
                                    href={dashboardUrl}
                                    className="rounded-md border border-[#8B6914] bg-[#8B6914] px-4 py-1.5 text-sm text-white hover:bg-[#7a5c10]"
                                >
                                    Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="text-sm text-[#5c5449] hover:text-[#1a1714] dark:text-[#9e9389]"
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        href={register()}
                                        className="rounded-md border border-[#8B6914] bg-[#8B6914] px-4 py-1.5 text-sm text-white hover:bg-[#7a5c10]"
                                    >
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-6 py-12">
                    {/* Featured */}
                    <section className="mb-16">
                        <div className="mb-6 flex items-baseline justify-between">
                            <div>
                                <h1 className="text-2xl font-semibold">
                                    Featured Pieces
                                </h1>
                                <p className="mt-1 text-sm text-[#6b6358] dark:text-[#9e9389]">
                                    Our highest-value treasures
                                </p>
                            </div>
                        </div>
                        {featured.length > 0 ? (
                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {featured.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="py-12 text-center text-[#6b6358]">
                                No featured items at this time.
                            </p>
                        )}
                    </section>

                    {/* Recent arrivals */}
                    <section>
                        <div className="mb-6 flex items-baseline justify-between">
                            <div>
                                <h2 className="text-2xl font-semibold">
                                    Recent Arrivals
                                </h2>
                                <p className="mt-1 text-sm text-[#6b6358] dark:text-[#9e9389]">
                                    Newly added to the collection
                                </p>
                            </div>
                            {auth.user && (
                                <Link
                                    href="/products/all"
                                    className="flex items-center gap-1 text-sm text-[#8B6914] hover:underline"
                                >
                                    View all <ArrowRight className="h-3 w-3" />
                                </Link>
                            )}
                        </div>
                        {recent.length > 0 ? (
                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {recent.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="py-12 text-center text-[#6b6358]">
                                No recent arrivals.
                            </p>
                        )}
                    </section>
                </main>

                <footer className="border-t border-[#e0d9cf] py-8 text-center text-sm text-[#8c8277] dark:border-[#2a2520]">
                    © {new Date().getFullYear()} Mufti Gallery. All rights
                    reserved.
                </footer>
            </div>
        </>
    );
}
