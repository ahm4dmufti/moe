import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Globe, Shield, Star } from 'lucide-react';
import { dashboard, login, register } from '@/routes';

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth, currentTeam } = usePage().props;
    const dashboardUrl = currentTeam ? dashboard(currentTeam.slug) : '/';

    return (
        <>
            <Head title="Mufti Gallery — Fine Antiques & Art" />

            <div className="min-h-screen bg-[#FAF7F2] text-[#1a1714] dark:bg-[#0f0e0c] dark:text-[#e8e3dc]">
                {/* Header */}
                <header className="border-b border-[#e0d9cf] dark:border-[#2a2520]">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                        <div className="flex items-center gap-2">
                            <img src="/logo.png" alt="Mufti Gallery" className="h-9 w-auto object-contain" />
                        </div>
                        <nav className="flex items-center gap-3">
                            <Link
                                href="/products"
                                className="text-sm text-[#5c5449] hover:text-[#1a1714] dark:text-[#9e9389] dark:hover:text-[#e8e3dc]"
                            >
                                Browse Collection
                            </Link>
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
                                        className="text-sm text-[#5c5449] hover:text-[#1a1714] dark:text-[#9e9389] dark:hover:text-[#e8e3dc]"
                                    >
                                        Sign In
                                    </Link>
                                    {canRegister && (
                                        <Link
                                            href={register()}
                                            className="rounded-md border border-[#8B6914] bg-[#8B6914] px-4 py-1.5 text-sm text-white hover:bg-[#7a5c10]"
                                        >
                                            Get Started
                                        </Link>
                                    )}
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                {/* Hero */}
                <section className="mx-auto max-w-6xl px-6 py-20 text-center">
                    <p className="mb-4 text-sm font-medium tracking-widest text-[#8B6914] uppercase">
                        Est. 1987
                    </p>
                    <h1 className="mb-6 text-5xl leading-tight font-light tracking-tight lg:text-6xl">
                        Rare Antiques &amp;
                        <br />
                        <em className="font-medium not-italic text-[#8B6914]">
                            Timeless Art
                        </em>
                    </h1>
                    <p className="mx-auto mb-10 max-w-xl text-lg text-[#6b6358] dark:text-[#9e9389]">
                        Curated treasures from across centuries — paintings,
                        porcelain, antique pieces, and rare curiosities, each
                        with a story worth telling.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                        <Link
                            href="/products"
                            className="inline-flex items-center gap-2 rounded-md bg-[#8B6914] px-6 py-3 text-sm font-medium text-white hover:bg-[#7a5c10]"
                        >
                            Explore the Collection
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        {!auth.user && canRegister && (
                            <Link
                                href={register()}
                                className="inline-flex items-center gap-2 rounded-md border border-[#c4b99a] px-6 py-3 text-sm font-medium text-[#5c5449] hover:border-[#8B6914] hover:text-[#8B6914] dark:border-[#3a342c] dark:text-[#9e9389]"
                            >
                                Join the Gallery
                            </Link>
                        )}
                    </div>
                </section>

                {/* Features strip */}
                <section className="border-y border-[#e0d9cf] bg-[#f5f0e8] dark:border-[#2a2520] dark:bg-[#16140f]">
                    <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-[#e0d9cf] px-6 md:grid-cols-3 md:divide-x md:divide-y-0 dark:divide-[#2a2520]">
                        {[
                            {
                                icon: Star,
                                title: 'Expertly Curated',
                                desc: 'Every piece vetted by our team of specialists.',
                            },
                            {
                                icon: Shield,
                                title: 'Authenticated',
                                desc: 'Full provenance documentation on every item.',
                            },
                            {
                                icon: Globe,
                                title: 'Global Sourcing',
                                desc: 'Treasures sourced from private collections worldwide.',
                            },
                        ].map(({ icon: Icon, title, desc }) => (
                            <div
                                key={title}
                                className="flex items-start gap-4 px-0 py-8 md:px-8"
                            >
                                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#8B6914]" />
                                <div>
                                    <p className="mb-1 font-medium">{title}</p>
                                    <p className="text-sm text-[#6b6358] dark:text-[#9e9389]">
                                        {desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* CTA */}
                <section className="mx-auto max-w-6xl px-6 py-20 text-center">
                    <h2 className="mb-4 text-3xl font-light">
                        Ready to discover something extraordinary?
                    </h2>
                    <p className="mb-8 text-[#6b6358] dark:text-[#9e9389]">
                        Browse our current collection — from $980 to six figures,
                        there is a treasure for every collector.
                    </p>
                    <Link
                        href="/products"
                        className="inline-flex items-center gap-2 rounded-md bg-[#8B6914] px-6 py-3 text-sm font-medium text-white hover:bg-[#7a5c10]"
                    >
                        View All Products
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </section>

                {/* Footer */}
                <footer className="border-t border-[#e0d9cf] py-8 text-center text-sm text-[#8c8277] dark:border-[#2a2520] dark:text-[#6b6358]">
                    © {new Date().getFullYear()} Mufti Gallery. All rights
                    reserved.
                </footer>
            </div>
        </>
    );
}
