<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class AppearanceController extends Controller
{
    public function update(Request $request): RedirectResponse
    {
        $request->validate([
            'appearance' => ['required', 'string', 'in:light,dark,system'],
        ]);

        $appearance = $request->input('appearance');

        $request->user()->update(['appearance' => $appearance]);

        return back()->withCookie(cookie()->forever('appearance', $appearance, '/', null, false, false, false, 'lax'));
    }
}
