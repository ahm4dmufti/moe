import { Head, Link } from '@inertiajs/react';
import { DollarSign, Package, PackageCheck, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { dashboard } from '@/routes';

type Props = {
    teamStats: {
        name: string;
        memberCount: number;
    };
    productStats: {
        total: number;
        available: number;
        totalValue: number;
    };
};

function StatCard({
    title,
    value,
    icon: Icon,
    sub,
}: {
    title: string;
    value: string | number;
    icon: React.ComponentType<{ className?: string }>;
    sub?: string;
}) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                {sub && (
                    <p className="text-xs text-muted-foreground">{sub}</p>
                )}
            </CardContent>
        </Card>
    );
}

export default function Dashboard({ teamStats, productStats }: Props) {
    const formattedValue = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
    }).format(productStats.totalValue);

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-xl font-semibold">
                        {teamStats.name}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Team overview and inventory stats
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        title="Team Members"
                        value={teamStats.memberCount}
                        icon={Users}
                        sub="Active members"
                    />
                    <StatCard
                        title="Total Products"
                        value={productStats.total}
                        icon={Package}
                        sub="In inventory"
                    />
                    <StatCard
                        title="Available"
                        value={productStats.available}
                        icon={PackageCheck}
                        sub="Ready for sale"
                    />
                    <StatCard
                        title="Available Value"
                        value={formattedValue}
                        icon={DollarSign}
                        sub="Total inventory value"
                    />
                </div>

                <div className="flex gap-3">
                    <Link
                        href="/products/all"
                        className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
                    >
                        View Inventory
                    </Link>
                    <Link
                        href="/products/create"
                        className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90"
                    >
                        Add Product
                    </Link>
                </div>
            </div>
        </>
    );
}

Dashboard.layout = (props: { currentTeam?: { slug: string } | null }) => ({
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: props.currentTeam ? dashboard(props.currentTeam.slug) : '/',
        },
    ],
});
