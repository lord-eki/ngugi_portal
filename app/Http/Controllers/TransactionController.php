<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TransactionController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request)
    {
       $transactions = Payment::with([
            'order.user',
            'order.orderItems',
            'order.delivery',
        ])
        ->latest()
        ->paginate(15)
        ->withQueryString();

      
        return Inertia::render('admin/transactions/index' ,['transactions' => $transactions]);
    }
}
