"use client";

import { updateOrderStatus } from "@/actions/admin-orders";

const statuses = [
  ["PENDING", "En attente"],
  ["PAID", "Payée"],
  ["SHIPPED", "Expédiée"],
  ["DELIVERED", "Livrée"],
  ["CANCELLED", "Annulée"],
] as const;

export function OrderStatusForm({ orderId, status }: { orderId: string; status: string }) {
  return (
    <form action={updateOrderStatus} className="flex items-center gap-2">
      <input type="hidden" name="orderId" value={orderId} />
      <label className="sr-only" htmlFor={`status-${orderId}`}>
        Statut de la commande
      </label>
      <select
        id={`status-${orderId}`}
        name="status"
        defaultValue={status}
        className="h-9 rounded-md border border-input bg-background px-2 text-sm"
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
      >
        {statuses.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </form>
  );
}
