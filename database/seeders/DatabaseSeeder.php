<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // UserFactory's afterCreating() automatically creates the personal team
        User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@muftigallery.com',
            'password' => bcrypt('password'),
            'email_verified_at' => now(),
        ]);

        $this->call(ProductSeeder::class);
    }
}
