<?php

use App\Actions\Orders\AssignRefillerAction;
use App\Http\Controllers\Admin\PriceController;
use App\Http\Controllers\Admin\RefillerController;
use App\Http\Controllers\Admin\RiderController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\MpesaController;
use App\Http\Controllers\Rider\DashboardController as RiderDashboardController;
use App\Http\Controllers\Rider\RiderEmailVerificationController;
use App\Http\Controllers\RiderAvailabilityController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\WithdrawalController;
use App\Models\FeeSetting;
use App\Models\Order;
use App\Models\Price;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    $prices = Price::where('is_active', true)->orderBy('sort_order')->get();
    $fees = FeeSetting::select('delivery_fee', 'instant_fee')->first();


    return Inertia::render(
        'welcome',
        [
            'prices' => $prices,
            'fees' => [
                'deliveryFee' => (float) ($fees?->delivery_fee ?? 0),
                'instantFee' => (float) ($fees?->instant_fee ?? 0),
            ],
        ]
    );
})->name('home');

Route::post('/mpesa/stk/callback', [MpesaController::class, 'stkCallback']);
Route::post('/mpesa/b2c/result', [MpesaController::class, 'b2cResult']);
Route::post('/mpesa/b2c/timeout', [MpesaController::class, 'b2cTimeout']);

Route::post('/checkout', [CheckoutController::class, 'store'])->middleware('throttle:checkout')->name('checkout.store');
Route::get('/checkout/{checkout}/status', [CheckoutController::class, 'status'])->middleware('throttle:120,1')->name('checkout.status');

Route::middleware(['auth', 'verified'])->group(function () {

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::post('/orders/{order}/status', [OrderController::class, 'updateOrderStatus'])->middleware('throttle:order-status')
        ->name('orders.status');



    Route::middleware('role:rider')->group(function () {
        Route::post('/rider/withdrawals', [WithdrawalController::class, 'store'])->middleware('throttle:withdrawals')->name('rider.withdrawals.store');
        Route::post('/rider/toggle-availability', [RiderAvailabilityController::class, 'toggle'])->name('rider.toggle-availability');
    });

    Route::post('/orders/{order}/verify-payment', [OrderController::class, 'verifyPayment'])
        ->name('orders.verify-payment');

    Route::post('/orders/{order}/cancel', [OrderController::class, 'cancel'])
        ->name('orders.cancel');

    Route::post('/subscriptions/{subscription}/pause', [SubscriptionController::class, 'pause'])->name('subscriptions.pause');
    Route::post('/subscriptions/{subscription}/resume', [SubscriptionController::class, 'resume'])->name('subscriptions.resume');
    Route::post('/subscriptions/{subscription}/activate', [SubscriptionController::class, 'activate'])->name('subscriptions.activate');
    Route::post('/subscriptions/{subscription}/cancel', [SubscriptionController::class, 'cancel'])->name('subscriptions.cancel');

    Route::middleware('role:admin')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/riders', [RiderController::class, 'index'])->name('riders.index');
        Route::post('/riders', [RiderController::class, 'store'])->name('riders.store');
        Route::patch('/riders/{rider}', [RiderController::class, 'update'])->name('riders.update');
        Route::post('/riders/{rider}/toggle-status', [RiderController::class, 'toggleStatus'])->name('riders.toggle-status');
        Route::post('/riders/{rider}/reset-password', [RiderController::class, 'resetPassword'])->name('riders.reset-password');
        Route::get('/riders/{rider}/password', [RiderController::class, 'revealPassword'])->name('riders.reveal-password');

        Route::get('/prices', [PriceController::class, 'index'])->name('prices.index');
        Route::post('/prices', [PriceController::class, 'store'])->name('prices.store');
        Route::patch('/prices/{price}', [PriceController::class, 'update'])->name('prices.update');
        Route::patch('/fees', [PriceController::class, 'updateFees']);

        Route::get('/transactions', TransactionController::class)->name('transactions');

        Route::get('/refillers', [RefillerController::class, 'index'])->name('refillers.index');
        Route::post('/refillers', [RefillerController::class, 'store'])->name('refillers.store');
        Route::post('/refillers/{refiller}/toggle-status', [RefillerController::class, 'toggleStatus'])->name('refillers.toggle-status');
        Route::post('/orders/{order}/assign-refiller', function (Order $order, Request $request, AssignRefillerAction $action) {
            $data = $request->validate(['refiller_id' => ['nullable', 'exists:refillers,id']]);
            return $action->handle($order, $data['refiller_id'] ?? null);
        })->name('orders.assign-refiller');
        Route::post('/orders/{order}/assign-rider', [OrderController::class, 'assignRider'])->name('orders.assign-rider');
        Route::patch('/refillers/{refiller}', [RefillerController::class, 'update'])->name('refillers.update');
        Route::post('/orders/{order}/resend-delivery-code', [OrderController::class, 'resendDeliveryCode'])->name('orders.resend-delivery-code');
    });

    Route::middleware('role:rider')->prefix('rider')->name('rider.')->group(function () {
        Route::get('/dashboard', [RiderDashboardController::class, 'index'])->name('dashboard');
    });
});

Route::post('/subscriptions', [SubscriptionController::class, 'store'])->name('subscriptions.store');
Route::get('/rider/verify-email/{id}/{hash}', [RiderEmailVerificationController::class, 'verify'])->middleware('signed')->name('rider.verify-email');
Route::post('/rider/resend-verification', [RiderEmailVerificationController::class, 'resend'])->middleware(['auth', 'role:rider', 'throttle:resend'])->name('rider.resend-verification');


require __DIR__ . '/settings.php';
