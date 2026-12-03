<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePriceRequest;
use App\Http\Requests\UpdatePriceRequest;
use App\Models\Price;
use App\Models\FeeSetting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PriceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        $prices = Price::get();
        $fees = FeeSetting::first() ?? new FeeSetting(['delivery_fee' => 0, 'instant_fee' => 0]);
        return Inertia::render('admin/prices/index', ['prices' => $prices, 'fees' => $fees]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create() {}

    /**
     * Store a newly created resource in storage.
     */
    public function store(StorePriceRequest $request)
    {
        $price = Price::create($request->validated());
        Inertia::flash('toast', ['type' => 'success', 'message' => "Prices created for {$price->bottle_size} bottle"]);
        return back();
    }

    /**
     * Display the specified resource.
     */
    public function show(Price $price)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Price $price)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdatePriceRequest $request, Price $price)
    {
        $price->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Price updated for bottle size {$price->bottle_size}"]);
        return back();
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Price $price)
    {
        //
    }

    public function updateFees(Request $request)
    {
        $validated = $request->validate([
            'delivery_fee' => ['required', 'numeric', 'min:0'],
            'instant_fee' => ['required', 'numeric', 'min:0'],
        ]);

        $fees = FeeSetting::first();

        if (!$fees) {
            FeeSetting::create($validated);
        } else {
            $fees->update($validated);
        }

        return back()->with('success', 'Fees updated successfully');

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Fees updated successfully']);
        return back();
    }
}
