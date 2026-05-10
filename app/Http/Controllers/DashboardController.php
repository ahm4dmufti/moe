<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Team;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Team $current_team): Response
    {
        return Inertia::render('dashboard', [
            'teamStats' => [
                'name' => $current_team->name,
                'memberCount' => $current_team->members()->count(),
            ],
            'productStats' => [
                'total' => Product::count(),
                'available' => Product::where('available', true)->count(),
                'totalValue' => (float) Product::where('available', true)->sum('price'),
            ],
        ]);
    }
}
