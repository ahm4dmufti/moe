<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'name' => '1920s Imperial Chinese Vase',
                'category' => 'vase',
                'description' => 'Exquisite hand-painted porcelain vase from the early Republican period of China. Features intricate dragon and phoenix motifs in cobalt blue on white ground, with original wooden stand.',
                'price' => 12500.00,
                'available' => true,
            ],
            [
                'name' => 'Victorian Oil Painting — Thames River at Dusk',
                'category' => 'painting',
                'description' => 'Atmospheric oil on canvas depicting the Thames River at dusk by an unknown Victorian artist, circa 1870. Rich golden tones with boats silhouetted against the fading light. Original gilded frame.',
                'price' => 8900.00,
                'available' => true,
            ],
            [
                'name' => 'Antique Brass Compass (1850)',
                'category' => 'antique_piece',
                'description' => 'Exceptional maritime brass compass in original mahogany case, dated 1850. Made by F. Barker & Son, London. Retains original gimbals and spirit level. Full working condition.',
                'price' => 2400.00,
                'available' => true,
            ],
            [
                'name' => 'Hand-Woven Persian Tabriz Tapestry',
                'category' => 'handcraft',
                'description' => 'Stunning Tabriz tapestry from northwestern Iran, hand-knotted circa 1920. Features the classic garden medallion design with a rich palette of crimson, indigo, and ivory. Approximately 6×9 ft.',
                'price' => 4800.00,
                'available' => true,
            ],
            [
                'name' => '19th Century Italian Marble Bust — Caesar',
                'category' => 'antique_piece',
                'description' => 'Grand Carrara marble bust of Julius Caesar carved in Rome circa 1850. Museum-quality workmanship with exquisite surface detail. Mounted on a serpentine marble column base. Height: 90 cm.',
                'price' => 34000.00,
                'available' => true,
            ],
            [
                'name' => 'Art Nouveau Bronze Table Lamp',
                'category' => 'antique_piece',
                'description' => 'Spectacular Art Nouveau bronze lamp with original leaded glass shade, attributed to the school of Tiffany Studios, circa 1900. Dragonfly and lotus motif. Fully rewired and tested.',
                'price' => 6200.00,
                'available' => true,
            ],
            [
                'name' => '1950s Zenith Trans-Oceanic Portable Radio',
                'category' => 'old_electronic',
                'description' => 'Iconic Zenith Trans-Oceanic portable radio from 1955. Model H500, the "Royal" chassis. Original leather case in excellent condition. All bands receive clearly. A treasure of mid-century design.',
                'price' => 980.00,
                'available' => true,
            ],
            [
                'name' => 'Ming Dynasty Blue and White Porcelain Jar',
                'category' => 'vase',
                'description' => 'Rare Ming dynasty (16th century) blue and white porcelain ginger jar with lotus scroll decoration. Provenance: private European collection since 1920s. Certificate of authenticity included.',
                'price' => 22000.00,
                'available' => true,
            ],
            [
                'name' => 'Renaissance Portrait — Florentine Nobleman',
                'category' => 'painting',
                'description' => 'Exceptional Renaissance oil portrait of an unidentified Florentine nobleman, attributed to a follower of Bronzino, circa 1560. Oil on panel, original frame. Cleaned and restored 2018.',
                'price' => 18500.00,
                'available' => true,
            ],
            [
                'name' => 'Japanese Edo Period Daisho Sword Set',
                'category' => 'antique_piece',
                'description' => 'Authentic Edo period (18th century) daisho set comprising a katana and wakizashi by the Bizen school. Both swords in original shirasaya with silk storage bags. Nihon Token Society authenticated.',
                'price' => 15700.00,
                'available' => true,
            ],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}
