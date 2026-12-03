
import { Head, Link } from "@inertiajs/react";
import {
    Search,
    Receipt,
    CheckCircle2,
    Clock,
    XCircle,
    Eye,
    X,
    Smartphone,
    User,
    Package,
    Truck,
    CalendarDays,
} from "lucide-react";
import { useMemo, useState } from "react";

interface Customer {
    id: number;
    name: string;
    email: string;
}

interface Delivery {
    recipient_name?: string;
    phone?: string;
}

interface Order {
    id: number;
    grand_total: number;
    delivery_speed: string;
    user: Customer | null;
    delivery: Delivery | null;
}

interface Transaction {
    id: number;
    order_id: number;
    method: string;
    status: string;
    checkout_request_id: string | null;
    merchant_request_id: string | null;
    mpesa_receipt_number: string | null;
    result_code: number | null;
    result_description: string | null;
    phone: string | null;
    till_code: string | null;
    transaction_code: string | null;
    created_at: string | null;
    updated_at: string | null;
    order: Order | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    transactions: {
        data: Transaction[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
    };
}

export default function Payments({ transactions }: Props) {
    const [search, setSearch] = useState("");
    const [selectedTransaction, setSelectedTransaction] =
        useState<Transaction | null>(null);

    // Search transactions on the current page
    const filteredTransactions = useMemo(() => {
        const query = search.toLowerCase().trim();

        if (!query) return transactions.data;

        return transactions.data.filter((transaction) =>
            [
                transaction.id,
                transaction.order_id,
                transaction.phone,
                transaction.mpesa_receipt_number,
                transaction.transaction_code,
                transaction.order?.user?.name,
                transaction.order?.user?.email,
                transaction.status,
            ].some((value) =>
                String(value ?? "").toLowerCase().includes(query)
            )
        );
    }, [transactions.data, search]);

    // Overview calculations for the current page
    const successful = transactions.data.filter((t) =>
        ["success", "successful", "completed", "paid"].includes(
            t.status.toLowerCase()
        )
    ).length;

    const pending = transactions.data.filter(
        (t) => t.status.toLowerCase() === "pending"
    ).length;

    const failed = transactions.data.filter((t) =>
        ["failed", "cancelled", "canceled"].includes(
            t.status.toLowerCase()
        )
    ).length;

    // Date formatter
    const formatDate = (date: string | null) => {
        if (!date) return "—";

        return new Date(date).toLocaleString("en-KE", {
            dateStyle: "medium",
            timeStyle: "short",
        });
    };

    // Currency formatter
    const formatCurrency = (amount: number) => {
        return `KES ${Number(amount).toLocaleString("en-KE")}`;
    };

    // Status styling
    const statusStyle = (status: string) => {
        switch (status.toLowerCase()) {
            case "success":
            case "successful":
            case "completed":
            case "paid":
                return "bg-green-50 text-green-700";

            case "pending":
                return "bg-amber-50 text-amber-700";

            case "failed":
            case "cancelled":
            case "canceled":
                return "bg-red-50 text-red-700";

            default:
                return "bg-gray-100 text-gray-600";
        }
    };

    // Convert Laravel pagination labels into readable text
    const paginationLabel = (label: string) => {
        return label
            .replace(/&laquo;/g, "«")
            .replace(/&raquo;/g, "»")
            .replace(/&amp;/g, "&");
    };

    return (
        <>
            <Head title="M-Pesa Transactions" />

            <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-6">

                {/* Page heading */}
                <div>
                    <h1 className="text-xl font-bold text-[#0D2A47]">
                        M-Pesa Transactions
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Monitor and review customer payment transactions.
                    </p>
                </div>

                {/* Overview cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                    {/* Total */}
                    <div className="rounded-xl border border-[#D4E8F5] bg-white p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Total Transactions
                                </p>

                                <h2 className="mt-2 text-2xl font-bold text-[#0D2A47]">
                                    {transactions.total}
                                </h2>
                            </div>

                            <div className="rounded-xl bg-blue-50 p-3 text-[#1A4A7A]">
                                <Receipt size={22} />
                            </div>
                        </div>
                    </div>

                    {/* Successful */}
                    <div className="rounded-xl border border-[#D4E8F5] bg-white p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Successful
                                </p>

                                <h2 className="mt-2 text-2xl font-bold text-green-600">
                                    {successful}
                                </h2>

                                <p className="mt-1 text-[11px] text-gray-400">
                                    Current page
                                </p>
                            </div>

                            <div className="rounded-xl bg-green-50 p-3 text-green-600">
                                <CheckCircle2 size={22} />
                            </div>
                        </div>
                    </div>

                    {/* Pending */}
                    <div className="rounded-xl border border-[#D4E8F5] bg-white p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Pending
                                </p>

                                <h2 className="mt-2 text-2xl font-bold text-amber-600">
                                    {pending}
                                </h2>

                                <p className="mt-1 text-[11px] text-gray-400">
                                    Current page
                                </p>
                            </div>

                            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                                <Clock size={22} />
                            </div>
                        </div>
                    </div>

                    {/* Failed */}
                    <div className="rounded-xl border border-[#D4E8F5] bg-white p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">
                                    Failed
                                </p>

                                <h2 className="mt-2 text-2xl font-bold text-red-600">
                                    {failed}
                                </h2>

                                <p className="mt-1 text-[11px] text-gray-400">
                                    Current page
                                </p>
                            </div>

                            <div className="rounded-xl bg-red-50 p-3 text-red-600">
                                <XCircle size={22} />
                            </div>
                        </div>
                    </div>

                </div>

                {/* Transactions table */}
                <div className="overflow-hidden rounded-2xl border border-[#D4E8F5] bg-white">

                    {/* Table heading and search */}
                    <div className="flex flex-col justify-between gap-4 border-b border-[#D4E8F5] p-5 sm:flex-row sm:items-center">

                        <div>
                            <h2 className="font-bold text-[#0D2A47]">
                                Payment History
                            </h2>

                            <p className="mt-1 text-xs text-gray-500">
                                All recorded M-Pesa transactions
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-xs">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search transactions..."
                                className="w-full rounded-lg border border-[#D4E8F5] py-2 pl-10 pr-3 text-sm outline-none focus:border-[#1A4A7A]"
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full whitespace-nowrap text-left text-sm">

                            <thead className="bg-[#F3F7FA] text-xs text-[#8AA8C0]">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        Transaction
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Customer
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Order ID
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Amount
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Phone
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        M-Pesa Receipt
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Status
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Date
                                    </th>

                                    <th className="px-5 py-4 font-semibold">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#D4E8F5]">

                                {filteredTransactions.map((transaction) => (
                                    <tr
                                        key={transaction.id}
                                        className="transition-colors hover:bg-[#F8FBFD]"
                                    >
                                        <td className="px-5 py-4 font-semibold text-[#0D2A47]">
                                            #{transaction.id}
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="font-medium text-[#0D2A47]">
                                                {transaction.order?.user?.name ??
                                                    "Unknown customer"}
                                            </p>

                                            <p className="text-xs text-gray-400">
                                                {transaction.order?.user?.email ?? "—"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 text-gray-600">
                                            #{transaction.order_id}
                                        </td>

                                        <td className="px-5 py-4 font-semibold text-[#0D2A47]">
                                            {transaction.order
                                                ? formatCurrency(
                                                      transaction.order.grand_total
                                                  )
                                                : "—"}
                                        </td>

                                        <td className="px-5 py-4 text-gray-600">
                                            {transaction.phone ?? "—"}
                                        </td>

                                        <td className="px-5 py-4 font-medium text-[#1A4A7A]">
                                            {transaction.mpesa_receipt_number ?? "—"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(transaction.status)}`}
                                            >
                                                {transaction.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-xs text-gray-500">
                                            {formatDate(transaction.created_at)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setSelectedTransaction(transaction)
                                                }
                                                className="rounded-lg p-2 text-[#1A4A7A] hover:bg-blue-50"
                                                title="View transaction details"
                                            >
                                                <Eye size={17} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {filteredTransactions.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={9}
                                            className="px-5 py-12 text-center text-sm text-gray-400"
                                        >
                                            {search
                                                ? "No matching transactions found."
                                                : "No transactions have been recorded yet."}
                                        </td>
                                    </tr>
                                )}

                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col justify-between gap-3 border-t border-[#D4E8F5] px-5 py-4 sm:flex-row sm:items-center">

                        <p className="text-xs text-gray-500">
                            Showing {transactions.from ?? 0} to{" "}
                            {transactions.to ?? 0} of {transactions.total}{" "}
                            transactions
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {transactions.links.map((link, index) => (
                                link.url ? (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        preserveScroll
                                        className={`rounded-lg px-3 py-2 text-xs font-medium ${
                                            link.active
                                                ? "bg-[#1A4A7A] text-white"
                                                : "border border-[#D4E8F5] text-[#1A4A7A] hover:bg-[#F3F7FA]"
                                        }`}
                                    >
                                        {paginationLabel(link.label)}
                                    </Link>
                                ) : (
                                    <span
                                        key={index}
                                        className="cursor-not-allowed rounded-lg px-3 py-2 text-xs text-gray-300"
                                    >
                                        {paginationLabel(link.label)}
                                    </span>
                                )
                            ))}
                        </div>

                    </div>

                </div>
            </div>

            {/* Transaction details modal */}
            {selectedTransaction && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={() => setSelectedTransaction(null)}
                >
                    <div
                        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* Modal heading */}
                        <div className="flex items-center justify-between border-b border-[#D4E8F5] p-5">

                            <div>
                                <h2 className="font-bold text-[#0D2A47]">
                                    Transaction Details
                                </h2>

                                <p className="mt-1 text-xs text-gray-500">
                                    Transaction #{selectedTransaction.id}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedTransaction(null)}
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <div className="space-y-5 p-5">

                            {/* Payment status */}
                            <div className="flex items-center gap-3 rounded-xl bg-[#F3F7FA] p-4">

                                <div className="rounded-xl bg-white p-3 text-[#1A4A7A]">
                                    <Smartphone size={22} />
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500">
                                        Payment Status
                                    </p>

                                    <span
                                        className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(selectedTransaction.status)}`}
                                    >
                                        {selectedTransaction.status}
                                    </span>
                                </div>

                            </div>

                            {/* Customer information */}
                            <div>
                                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0D2A47]">
                                    <User size={17} />
                                    Customer Information
                                </h3>

                                <div className="grid grid-cols-2 gap-4">

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Customer Name
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-[#0D2A47]">
                                            {selectedTransaction.order?.user?.name ??
                                                "Unknown customer"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Email
                                        </p>

                                        <p className="mt-1 break-all text-sm font-medium text-[#0D2A47]">
                                            {selectedTransaction.order?.user?.email ?? "—"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Phone Number
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-[#0D2A47]">
                                            {selectedTransaction.phone ?? "—"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Customer ID
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-[#0D2A47]">
                                            {selectedTransaction.order?.user?.id ?? "—"}
                                        </p>
                                    </div>

                                </div>
                            </div>

                            <div className="border-t border-[#D4E8F5]" />

                            {/* Order information */}
                            <div>
                                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0D2A47]">
                                    <Package size={17} />
                                    Order Information
                                </h3>

                                <div className="grid grid-cols-2 gap-4">

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Order ID
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-[#0D2A47]">
                                            #{selectedTransaction.order_id}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Order Amount
                                        </p>

                                        <p className="mt-1 text-sm font-bold text-[#1A4A7A]">
                                            {selectedTransaction.order
                                                ? formatCurrency(
                                                      selectedTransaction.order.grand_total
                                                  )
                                                : "—"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Delivery Speed
                                        </p>

                                        <p className="mt-1 text-sm font-medium capitalize text-[#0D2A47]">
                                            {selectedTransaction.order?.delivery_speed ?? "—"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Recipient
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-[#0D2A47]">
                                            {selectedTransaction.order?.delivery?.recipient_name ?? "—"}
                                        </p>
                                    </div>

                                </div>
                            </div>

                            <div className="border-t border-[#D4E8F5]" />

                            {/* M-Pesa information */}
                            <div>
                                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0D2A47]">
                                    <Receipt size={17} />
                                    M-Pesa Information
                                </h3>

                                <div className="grid grid-cols-2 gap-4">

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Payment Method
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-[#0D2A47]">
                                            {selectedTransaction.method}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Till Code
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-[#0D2A47]">
                                            {selectedTransaction.till_code ?? "—"}
                                        </p>
                                    </div>

                                    <div className="col-span-2">
                                        <p className="text-xs text-gray-400">
                                            M-Pesa Receipt Number
                                        </p>

                                        <p className="mt-1 break-all text-sm font-semibold text-[#1A4A7A]">
                                            {selectedTransaction.mpesa_receipt_number ?? "Not available"}
                                        </p>
                                    </div>

                                    <div className="col-span-2">
                                        <p className="text-xs text-gray-400">
                                            Transaction Code
                                        </p>

                                        <p className="mt-1 break-all text-sm text-[#0D2A47]">
                                            {selectedTransaction.transaction_code ?? "—"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Result Code
                                        </p>

                                        <p className="mt-1 text-sm font-medium text-[#0D2A47]">
                                            {selectedTransaction.result_code ?? "—"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Transaction Date
                                        </p>

                                        <p className="mt-1 text-xs font-medium text-[#0D2A47]">
                                            {formatDate(selectedTransaction.created_at)}
                                        </p>
                                    </div>

                                </div>
                            </div>

                            {/* M-Pesa response */}
                            <div>
                                <p className="text-xs font-semibold text-gray-400">
                                    M-Pesa Response Description
                                </p>

                                <p className="mt-2 rounded-lg bg-[#F3F7FA] p-3 text-sm text-gray-600">
                                    {selectedTransaction.result_description ??
                                        "No response description available."}
                                </p>
                            </div>

                            {/* Request IDs */}
                            <div className="space-y-3 border-t border-[#D4E8F5] pt-4">

                                <div>
                                    <p className="text-xs text-gray-400">
                                        Checkout Request ID
                                    </p>

                                    <p className="mt-1 break-all text-xs text-gray-600">
                                        {selectedTransaction.checkout_request_id ?? "—"}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-400">
                                        Merchant Request ID
                                    </p>

                                    <p className="mt-1 break-all text-xs text-gray-600">
                                        {selectedTransaction.merchant_request_id ?? "—"}
                                    </p>
                                </div>

                            </div>

                        </div>

                        {/* Modal footer */}
                        <div className="border-t border-[#D4E8F5] p-5">
                            <button
                                type="button"
                                onClick={() => setSelectedTransaction(null)}
                                className="w-full rounded-lg bg-[#1A4A7A] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0D2A47]"
                            >
                                Close
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </>
    );
}
