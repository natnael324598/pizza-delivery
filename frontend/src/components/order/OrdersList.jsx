import { Loader2 } from "lucide-react";
import { STATUS_META } from "./statusMeta.js";

function OrdersList({ orders, loading }) {
  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-6 h-6 text-[#C1440E] animate-spin" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#EFE6D8] p-8 text-center text-[#8a7361] text-sm">
        No orders yet — build one on the Build tab.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => {
        const meta = STATUS_META[order.status] ?? STATUS_META.pending;
        const Icon = meta.icon;
        return (
          <div
            key={order._id}
            className="bg-white rounded-2xl border border-[#EFE6D8] p-5 shadow-[0_4px_0_0_#EADFCF]"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <p className="text-xs text-[#8a7361]">
                  Order #{order._id.slice(-6)} · {new Date(order.createdAt).toLocaleDateString()}
                </p>
                <p className="text-lg font-black text-[#3A2317] mt-0.5">
                  ₹{order.totalAmount ? (order.totalAmount / 100).toFixed(2) : "—"}
                </p>
              </div>
              <span
                className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${meta.bg} ${meta.color}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {meta.label}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {order.pizzas.map((pizza, i) => (
                <div
                  key={i}
                  className="bg-[#FDF9F2] border border-[#EFE6D8] rounded-lg px-3 py-1.5 text-xs text-[#3A2317]"
                >
                  <span className="font-semibold">{pizza.base}</span> · {pizza.sauce} · {pizza.cheese}
                  {pizza.vegetables.length > 0 && ` · +${pizza.vegetables.join(", ")}`}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default OrdersList;