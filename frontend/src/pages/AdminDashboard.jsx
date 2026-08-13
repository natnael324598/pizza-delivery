import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ShieldCheck,
  LogOut,
  Package,
  Boxes,
  Loader2,
  RefreshCw,
  Save,
  Plus,
} from "lucide-react";
import api from "../lib/api.js";

const STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "preparing",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const STATUS_STYLES = {
  pending: "bg-[#3D3128] text-[#E8A857]",
  confirmed: "bg-[#1E3A2E] text-[#5FBF8C]",
  preparing: "bg-[#3A2E1E] text-[#E8A857]",
  out_for_delivery: "bg-[#1E2E3A] text-[#6FA8DC]",
  delivered: "bg-[#1E3A2E] text-[#5FBF8C]",
  cancelled: "bg-[#3A1E1E] text-[#E87A57]",
};

const CATEGORY_LABELS = {
  base: "Bases",
  sauce: "Sauces",
  cheese: "Cheeses",
  vegetable: "Vegetables",
};

function AdminDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [restockingId, setRestockingId] = useState(null);
  const [draftQty, setDraftQty] = useState({});
  const [restockAmount, setRestockAmount] = useState({});

  const authHeader = () => {
    const token = localStorage.getItem("adminToken");
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  const loadOrders = async () => {
    try {
      const res = await api.get("/admin/orders", authHeader());
      setOrders(res.data.orders);
    } catch (err) {
      handleAuthError(err);
    }
  };

  const loadInventory = async () => {
    try {
      const res = await api.get("/admin/inventory", authHeader());
      setInventory(res.data.items);
      const drafts = {};
      res.data.items.forEach((item) => (drafts[item._id] = item.quantity));
      setDraftQty(drafts);
    } catch (err) {
      handleAuthError(err);
    }
  };

  const handleAuthError = (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      toast.error("Session expired. Log in again.");
      localStorage.removeItem("adminToken");
      navigate("/admin/login");
    } else {
      toast.error("Failed to load data.");
    }
  };

  const loadAll = async () => {
    setLoading(true);
    await Promise.all([loadOrders(), loadInventory()]);
    setLoading(false);
  };

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateStatus = async (orderId, status) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status }, authHeader());
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status } : o))
      );
      toast.success("Status updated.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't update status.");
    }
  };

  const saveStock = async (item) => {
    const newQty = Number(draftQty[item._id]);
    if (Number.isNaN(newQty) || newQty < 0) {
      toast.error("Enter a valid quantity.");
      return;
    }
    setSavingId(item._id);
    try {
      await api.put(`/admin/inventory/${item._id}`, { quantity: newQty }, authHeader());
      setInventory((prev) =>
        prev.map((i) => (i._id === item._id ? { ...i, quantity: newQty } : i))
      );
      toast.success(`${item.name} updated to ${newQty}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't update stock.");
    } finally {
      setSavingId(null);
    }
  };

  const restockStock = async (item) => {
    const amount = Number(restockAmount[item._id]);
    if (!amount || amount <= 0) {
      toast.error("Enter how many were produced.");
      return;
    }
    setRestockingId(item._id);
    try {
      const res = await api.put(
        `/admin/inventory/${item._id}/restock`,
        { amount },
        authHeader()
      );
      const newQty = res.data.item.quantity;
      setInventory((prev) =>
        prev.map((i) => (i._id === item._id ? { ...i, quantity: newQty } : i))
      );
      setDraftQty((prev) => ({ ...prev, [item._id]: newQty }));
      setRestockAmount((prev) => ({ ...prev, [item._id]: "" }));
      toast.success(`Added ${amount} to ${item.name}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Couldn't restock item.");
    } finally {
      setRestockingId(null);
    }
  };

  const logout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  };

  const groupedInventory = inventory.reduce((acc, item) => {
    acc[item.category] = acc[item.category] || [];
    acc[item.category].push(item);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="min-h-screen bg-[#1C1410] flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#E8A857] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1C1410] px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#2A211B] border border-[#3D3128] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-[#E8A857]" />
            </div>
            <div>
              <h1 className="text-xl font-black text-[#F4EDE4]">Admin console</h1>
              <p className="text-xs text-[#8a7969]">Orders and inventory</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadAll}
              className="btn btn-ghost btn-sm text-[#8a7969] hover:text-[#E8A857] gap-1.5"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button
              onClick={logout}
              className="btn btn-ghost btn-sm text-[#8a7969] hover:text-[#E87A57] gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              Log out
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-[#3D3128]">
          <button
            onClick={() => setTab("orders")}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold border-b-2 -mb-px transition-colors ${
              tab === "orders"
                ? "border-[#E8A857] text-[#E8A857]"
                : "border-transparent text-[#8a7969] hover:text-[#F4EDE4]"
            }`}
          >
            <Package className="w-4 h-4" />
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setTab("inventory")}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold border-b-2 -mb-px transition-colors ${
              tab === "inventory"
                ? "border-[#E8A857] text-[#E8A857]"
                : "border-transparent text-[#8a7969] hover:text-[#F4EDE4]"
            }`}
          >
            <Boxes className="w-4 h-4" />
            Inventory ({inventory.length})
          </button>
        </div>

        {/* Orders panel */}
        {tab === "orders" && (
          <div className="space-y-3">
            {orders.length === 0 && (
              <p className="text-[#8a7969] text-sm py-8 text-center">No orders yet.</p>
            )}
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-[#241B15] border border-[#3D3128] rounded-xl p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <p className="font-bold text-[#F4EDE4] text-sm">
                      {order.user?.name || "Unknown"}{" "}
                      <span className="text-[#8a7969] font-normal">
                        · {order.user?.email}
                      </span>
                    </p>
                    <p className="text-xs text-[#5c5147] mt-0.5">
                      {new Date(order.createdAt).toLocaleString()} · Order #{order._id.slice(-6)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${STATUS_STYLES[order.status]}`}
                    >
                      {order.status.replace(/_/g, " ")}
                    </span>
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order._id, e.target.value)}
                      className="select select-sm bg-[#1C1410] border-[#3D3128] text-[#F4EDE4] rounded-lg text-xs"
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {order.pizzas.map((pizza, i) => (
                    <div
                      key={i}
                      className="bg-[#1C1410] border border-[#3D3128] rounded-lg px-3 py-1.5 text-xs text-[#c9bdae]"
                    >
                      <span className="font-semibold text-[#F4EDE4]">{pizza.base}</span>
                      {" · "}
                      {pizza.sauce} · {pizza.cheese}
                      {pizza.vegetables.length > 0 && ` · +${pizza.vegetables.join(", ")}`}
                    </div>
                  ))}
                </div>

                <p className="text-xs text-[#8a7969] mt-3">
                  Total: <span className="text-[#E8A857] font-bold">₹{(order.totalAmount / 100).toFixed(2)}</span>
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Inventory panel */}
        {tab === "inventory" && (
          <div className="space-y-6">
            {Object.entries(groupedInventory).map(([category, items]) => (
              <div key={category}>
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#8a7969] mb-2">
                  {CATEGORY_LABELS[category] || category}
                </h3>
                <div className="bg-[#241B15] border border-[#3D3128] rounded-xl divide-y divide-[#3D3128]">
                  {items.map((item) => {
                    const low = item.quantity <= 5;
                    return (
                      <div
                        key={item._id}
                        className="flex items-center justify-between gap-3 px-4 py-3"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-[#F4EDE4] font-medium">
                            {item.name}
                          </span>
                          {low && (
                            <span className="text-[10px] font-bold text-[#E87A57] bg-[#3A1E1E] px-1.5 py-0.5 rounded">
                              LOW
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-4">
                          {/* Just produced — adds to current stock */}
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="1"
                              placeholder="Produced"
                              value={restockAmount[item._id] ?? ""}
                              onChange={(e) =>
                                setRestockAmount((prev) => ({ ...prev, [item._id]: e.target.value }))
                              }
                              className="input input-sm w-24 bg-[#1C1410] border-[#3D3128] text-[#F4EDE4] placeholder:text-[#5c5147] text-right rounded-lg"
                            />
                            <button
                              onClick={() => restockStock(item)}
                              disabled={restockingId === item._id}
                              title="Add newly produced stock"
                              className="btn btn-sm bg-[#1E3A2E] hover:bg-[#28503f] text-[#5FBF8C] border-none rounded-lg disabled:opacity-50"
                            >
                              {restockingId === item._id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Plus className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          <div className="w-px h-6 bg-[#3D3128]" />

                          {/* Set exact total — for corrections */}
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              value={draftQty[item._id] ?? item.quantity}
                              onChange={(e) =>
                                setDraftQty((prev) => ({ ...prev, [item._id]: e.target.value }))
                              }
                              className="input input-sm w-20 bg-[#1C1410] border-[#3D3128] text-[#F4EDE4] text-right rounded-lg"
                            />
                            <button
                              onClick={() => saveStock(item)}
                              disabled={savingId === item._id}
                              title="Set exact quantity (correction)"
                              className="btn btn-sm bg-[#E8A857] hover:bg-[#d99a47] text-[#1C1410] border-none rounded-lg disabled:opacity-50"
                            >
                              {savingId === item._id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Save className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;