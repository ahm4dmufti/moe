<?php

namespace App\Enums;

enum ProductCategory: string
{
    case Painting = 'painting';
    case AntiquePiece = 'antique_piece';
    case Vase = 'vase';
    case Handcraft = 'handcraft';
    case OldElectronic = 'old_electronic';

    public function label(): string
    {
        return match ($this) {
            self::Painting => 'Painting',
            self::AntiquePiece => 'Antique Piece',
            self::Vase => 'Vase',
            self::Handcraft => 'Handcraft',
            self::OldElectronic => 'Old Electronic',
        };
    }

    public static function options(): array
    {
        return array_map(fn (self $case) => [
            'value' => $case->value,
            'label' => $case->label(),
        ], self::cases());
    }
}
