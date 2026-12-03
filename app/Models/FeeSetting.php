<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FeeSetting extends Model
{


    protected $fillable = ['delivery_fee', 'instant_fee'];

    protected $casts = [
        'delivery_fee' => 'decimal:2',
        'instant_fee' => 'decimal:2'
    ];
}
