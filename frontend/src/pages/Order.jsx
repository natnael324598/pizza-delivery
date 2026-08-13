import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Pizza, Loader2, LogOut, ClipboardList } from "lucide-react";
import api from "../lib/api.js";


import PizzaBuilder from "../components/order/PizzaBuilder.jsx";
import Cart from "../components/order/Cart.jsx";
import OrderReviewModal from "../components/order/OrderReviewModal.jsx";
import OrdersList from "../components/order/OrdersList.jsx";
import { EMPTY_PIZZA, STATUS_META, POLL_INTERVAL_MS } from "../components/order/statusMeta.js";

function Order() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("build"); // "build" | "orders"

  // --- Builder state ---
  const [options, setOptions] = useState(null);
  const [step, setStep] = useState(0);
  const [current, setCurrent] = useState(EMPTY_PIZZA);
  const [cart, setCart] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [phone, setPhone] = useState("");

  // --- My Orders state ---
  const [myOrders, setMyOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const prevStatuses = useRef({});

  // Auth guard
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Log in to start building a pizza.");
      navigate("/login");
    }
  }, [navigate]);

  // Load pizza options once
  useEffect(() => {
    api
      .get("/pizza-options")
      .then((res) => setOptions(res.data))
      .catch(() => toast.error("Couldn't load the menu. Refresh to try again."))
      .finally(() => setLoadingOptions(false));
  }, []);

  // Poll /my-orders while the "My Orders" tab is active
  useEffect(() => {
    if (tab !== "orders") return;

    const token = localStorage.getItem("token");
    if (!token) return;

    let intervalId;
    let cancelled = false;

    const fetchOrders = async () => {
      try {
        const res = await api.get("/my-orders", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (cancelled) return;

        const fresh = res.data.orders;

        fresh.forEach((order) => {
          const prev = prevStatuses.current[order._id];
          if (prev && prev !== order.status) {
            const meta = STATUS_META[order.status];
            toast.success(`Order #${order._id.slice(-6)} is now ${meta?.label ?? order.status}`);
          }
          prevStatuses.current[order._id] = order.status;
        });

        setMyOrders(fresh);
      } catch (err) {
        console.error("Poll failed:", err);
      } finally {
        if (!cancelled) setLoadingOrders(false);
      }
    };

    fetchOrders();
    intervalId = setInterval(fetchOrders, POLL_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.hidden) {
        clearInterval(intervalId);
      } else {
        fetchOrders();
        intervalId = setInterval(fetchOrders, POLL_INTERVAL_MS);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [tab]);

  const addToCart = () => {
    if (!current.base || !current.sauce || !current.cheese) {
      toast.error("Finish all four steps before adding to cart.");
      return;
    }
    setCart((prev) => [...prev, current]);
    setCurrent(EMPTY_PIZZA);
    setStep(0);
    toast.success("Pizza added to cart.");
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const openReview = () => {
    if (cart.length === 0) {
      toast.error("Your cart is empty — add at least one pizza.");
      return;
    }
    setShowReview(true);
  };

  const confirmAndPay = async () => {
    if (!deliveryAddress.trim()) {
      toast.error("Enter a delivery address.");
      return;
    }
    if (!phone.trim()) {
      toast.error("Enter a phone number.");
      return;
    }

    setPlacingOrder(true);
    try {
      const token = localStorage.getItem("token");

      const res = await api.post(
        "/order",
        { pizzas: cart, deliveryAddress: deliveryAddress.trim(), phone: phone.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const { orderId, razorpayOrderId, amount, currency, keyId } = res.data;

      const checkoutOptions = {
        key: keyId,
        amount,
        currency,
        name: "Pizza Delivery",
        description: `${cart.length} pizza${cart.length > 1 ? "s" : ""}`,
        order_id: razorpayOrderId,
        handler: async function (response) {
          try {
            const verifyRes = await api.post(
              "/verify-payment",
              {
                orderId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success(verifyRes.data.message || "Order confirmed!");
            setCart([]);
            setCurrent(EMPTY_PIZZA);
            setStep(0);
            setShowReview(false);
            setDeliveryAddress("");
            setPhone("");
            setTab("orders");
          } catch (err) {
            toast.error(err.response?.data?.message || "Payment verification failed.");
          }
        },
        theme: { color: "#C1440E" },
      };

      const razorpayCheckout = new window.Razorpay(checkoutOptions);
      razorpayCheckout.open();
    } catch (err) {
      const message = err.response?.data?.message || "Couldn't place the order. Try again.";
      toast.error(message);
    } finally {
      setPlacingOrder(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (loadingOptions) {
    return (
      <div className="min-h-screen bg-[#FFF8EF] flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-[#C1440E] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFF8EF] px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#C1440E] flex items-center justify-center shadow-[0_3px_0_0_#8f3009]">
              <Pizza className="w-5 h-5 text-[#FFF8EF]" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#3A2317] tracking-tight">Pizza Delivery</h1>
              <p className="text-sm text-[#8a7361]">Build a pizza, or check on what's coming.</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="btn btn-ghost btn-sm text-[#8a7361] hover:text-[#C1440E] gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
        </div>

        <div className="flex gap-1 mb-6 bg-[#F0E4D3] p-1 rounded-xl w-fit">
          <button
            onClick={() => setTab("build")}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-lg transition-colors ${
              tab === "build"
                ? "bg-white text-[#C1440E] shadow-sm"
                : "text-[#8a7361] hover:text-[#3A2317]"
            }`}
          >
            <Pizza className="w-4 h-4" />
            Build
          </button>
          <button
            onClick={() => setTab("orders")}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-lg transition-colors ${
              tab === "orders"
                ? "bg-white text-[#C1440E] shadow-sm"
                : "text-[#8a7361] hover:text-[#3A2317]"
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            My Orders
          </button>
        </div>

        {tab === "build" && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
            <PizzaBuilder
              options={options}
              step={step}
              setStep={setStep}
              current={current}
              setCurrent={setCurrent}
              onAddToCart={addToCart}
            />
            <Cart cart={cart} onRemove={removeFromCart} onReview={openReview} />
          </div>
        )}

        {tab === "orders" && (
          <div className="max-w-2xl">
            <OrdersList orders={myOrders} loading={loadingOrders} />
          </div>
        )}
      </div>

      {showReview && (
        <OrderReviewModal
          cart={cart}
          deliveryAddress={deliveryAddress}
          setDeliveryAddress={setDeliveryAddress}
          phone={phone}
          setPhone={setPhone}
          placingOrder={placingOrder}
          onClose={() => setShowReview(false)}
          onConfirm={confirmAndPay}
        />
      )}
    </div>
  );
}

export default Order;