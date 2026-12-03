import { Head, useForm } from "@inertiajs/react"
import { Edit, Truck, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";


interface FeeSetting {
    delivery_fee: number;
    instant_fee: number;
}

interface Price {
    id: number;
    user_id: number;
    bottle_size: string;
    refill_price: number;
    new_price: number
}


interface Props {
    prices: Price[];
    fees: FeeSetting;
}


export default function SetPrices({ prices, fees }: Props) {

    const [showFeesModal, setShowFeesModal] = useState(false);

    const { data, setData, post, processing, errors, reset }
        = useForm({
            bottle_size: "",
            refill_price: "",
            new_price: ""
        });

    const { data: feeData, setData: setFeeData, patch, processing: feeProcessing, errors: feeErrors
    } = useForm({
        delivery_fee: String(fees.delivery_fee),
        instant_fee: String(fees.instant_fee)
    });

    const updateFees = (e:React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        patch("/admin/fees",{
            preserveScroll:true,
            onSuccess: () => {
                setShowFeesModal(false);
                toast.success("Delivery fees updated successfully !");
            },
            onError: () => {
                toast.error(Object.values(errors)[0] as string);
            }
        });
    };


    const submit = (e: React.SubmitEvent) => {
        e.preventDefault();
        post("/admin/prices", { onSuccess: () => reset() })
    };


    return (
        <>
            <Head title="Set Prices" />

            <div className="flex flex-col mt-[16px] justify-between gap-4 rounded-2xl border border-[#D4E8F5] bg-white p-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-[#EAF3FA] p-3">
                        <Truck className="h-6 w-6 text-[#1A4A7A]" />
                    </div>

                    <div>
                        <h2 className="font-semibold text-[#0D2A47]">
                            Delivery & Service Fees
                        </h2>
                        <p className="text-xs text-gray-500">
                            Manage your delivery charges
                        </p>

                        <div className="mt-2 flex flex-wrap gap-4 text-sm">
                            <span>
                                Delivery: <strong>KSH {fees.delivery_fee}</strong>
                            </span>
                            <span>
                                Instant: <strong>KSH {fees.instant_fee}</strong>
                            </span>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setShowFeesModal(true)}
                    className="flex items-center justify-center gap-2 rounded-lg bg-[#1A4A7A] px-4 py-2 text-sm font-semibold text-white"
                >
                    <Edit size={16} />
                    Edit Fees
                </button>
            </div>

            <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
                <h1 className="text-xl font-bold text-[#0D2A47]">Set Prices </h1>

                <form onSubmit={submit} className="space-y-3 rounded-2xl border border-[#D4E8F5] bg-white p-5">
                    <p className="text-sm">Add Pricing to the bottle sizes</p>

                    <div className="grid gap-3 md:grid-cols-3">
                        <div>
                            <label className="text-sm text-gray-400 py-4">Select the bottle size</label>
                            <select value={data.bottle_size} onChange={(e) => setData("bottle_size", e.target.value)} name="bottle_size" required className="w-full rounded-lg border border-[#D4E8F5] bg-white px-3 py-2 text-sm">
                                <option value=""> --Select-- </option>
                                <option value="500ML">500ML Bottle</option>
                                <option value="1L">1L Bottle</option>
                                <option value="5L">5L Bottle</option>
                                <option value="10L">10L Bottle</option>
                                <option value="15L">15L Bottle</option>
                                <option value="20L">20L Bottle</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 py-4">Refill price</label>
                            <input value={data.refill_price} onChange={(e) => setData("refill_price", e.target.value)} name="refill_price" type="number" className="w-full rounded-lg border border-[#D4E8F5] px-3 py-2 text-sm" placeholder="Enter the refill price" required />
                            {errors.refill_price && (<p className="mt-1 text-xs text-red-600">{errors.refill_price}</p>)}
                        </div>
                        <div>
                            <label className="text-sm text-gray-400 py-4">Price for a new bottle</label>
                            <input value={data.new_price} onChange={(e) => setData("new_price", e.target.value)} name="new_price" type="number" className="w-full rounded-lg border border-[#D4E8F5] px-3 py-2  text-sm" placeholder="Enter the new price" required />
                            {errors.new_price && (<p className="mt-1 text-xs text-red-600">{errors.new_price}</p>)}
                        </div>
                        <button type="submit" className="cursor-pointer rounded-lg bg-[#1A4A7A] mt-4 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={processing}>
                            Set Price
                        </button>
                    </div>
                </form>

            </div>


            <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-6">
                <table className="w-full text-sm rounded-lg border border-[#D4E8F5] ">
                    <thead className="bg-[#F58FC] text-xs text-[#8AA8C0]">
                        <tr>
                            <th className="px-20 py-2.5 text-left font-semibold">#ID</th>
                            <th className="px-20 py-2.5 text-left font-semibold">Bottle Size</th>
                            <th className="px-20 py-2.5 text-left font-semibold">Refill Price</th>
                            <th className="px-20 py-2.5 text-left font-semibold">New Price</th>
                            <th className="px-20 py-2.5 text-left font-semibold">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {prices.map((p) => <PriceRow key={p.id} price={p} />)}
                        {prices.length === 0 && (
                            <tr>
                                <td colSpan={3} className="px-4 py-6 text-center text-[#8AA8C0]">You're yet to set the prices </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showFeesModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-[#0D2A47]">
                                    Update Delivery Fees
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Set your delivery charges below.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowFeesModal(false)}
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={updateFees} className="space-y-4">

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-600">
                                    Standard Delivery Fee (KSH)
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    required
                                    value={feeData.delivery_fee}
                                    onChange={(e) =>
                                        setFeeData("delivery_fee", e.target.value)
                                    }
                                    className="w-full rounded-lg border border-[#D4E8F5] px-3 py-2 text-sm outline-none focus:border-[#1A4A7A]"
                                />

                                {feeErrors.delivery_fee && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {feeErrors.delivery_fee}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-600">
                                    Instant Delivery Fee (KSH)
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    required
                                    value={feeData.instant_fee}
                                    onChange={(e) =>
                                        setFeeData("instant_fee", e.target.value)
                                    }
                                    className="w-full rounded-lg border border-[#D4E8F5] px-3 py-2 text-sm outline-none focus:border-[#1A4A7A]"
                                />

                                {feeErrors.instant_fee && (
                                    <p className="mt-1 text-xs text-red-600">
                                        {feeErrors.instant_fee}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowFeesModal(false)}
                                    className="rounded-lg border px-4 py-2 text-sm"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={feeProcessing}
                                    className="rounded-lg bg-[#1A4A7A] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                >
                                    {feeProcessing ? "Saving..." : "Save Fees"}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}
        </>
    );


    function PriceRow({ price }: { price: Price }) {
        const [editing, setEditing] = useState(false);
        const { data, setData, patch, processing, errors, reset, clearErrors } = useForm({
            refill_price: String(price.refill_price),
            new_price: String(price.new_price)
        });

        const save = () => patch(`/admin/prices/${price.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditing(false),
            onError: (errs) => toast.error(Object.values(errs)[0] as string)
        });

        const cancel = () => {
            reset();
            clearErrors();
            setEditing(false);
        }

        return (
            <tr className="border-t border-[#D4E8F5 text-center text-xs">
                <td className="px-4 py-2.5">{price.id}</td>
                <td className="px-4 py-2.5">{price.bottle_size}</td>
                <td className="px-4 py-2.5">
                    {editing
                        ? <input type="number" value={data.refill_price} onChange={(e) => setData("refill_price", e.target.value)} className="w-24 rounded border px-2 py-1" />
                        : `KSH ${price.refill_price}`}
                </td>
                <td className="px-4 py-2.5">
                    {editing
                        ? <input type="number" value={data.new_price} onChange={(e) => setData("new_price", e.target.value)} className="w-24 rounded border px-2 py-1" />
                        : `KSH ${price.new_price}`}
                </td>
                <td className="px-4 py-2.5">
                    {editing ? (
                        <>
                            <button onClick={save} disabled={processing} className="mr-2 font-semibold text-[#1A4A7A]">Save</button>
                            <button onClick={cancel}>Cancel</button>
                        </>
                    ) : (
                        <button onClick={() => setEditing(true)}><Edit className="mx-auto h-4 w-4" /></button>
                    )}
                </td>

            </tr>
        );
    }


}