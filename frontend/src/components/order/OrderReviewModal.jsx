import { MapPin, Phone, ArrowLeft, Loader2 } from "lucide-react";

function OrderReviewModal({
  cart,
  deliveryAddress,
  setDeliveryAddress,
  phone,
  setPhone,
  placingOrder,
  onClose,
  onConfirm,
}) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4 z-50">
      <div className="bg-white rounded-3xl max-w-md w-full max-h-[85vh] overflow-y-auto p-6">
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 text-sm text-[#8a7361] hover:text-[#C1440E] mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to cart
        </button>

        <h2 className="text-xl font-black text-[#3A2317] mb-1">Review your order</h2>
        <p className="text-sm text-[#8a7361] mb-5">
          Double-check everything before paying.
        </p>

        <div className="space-y-2 mb-5">
          {cart.map((pizza, i) => (
            <div
              key={i}
              className="bg-[#FDF9F2] border border-[#EFE6D8] rounded-xl p-3 text-sm"
            >
              <p className="font-bold text-[#3A2317]">{pizza.base}</p>
              <p className="text-[#8a7361]">{pizza.sauce} · {pizza.cheese}</p>
              {pizza.vegetables.length > 0 && (
                <p className="text-[#8a7361] text-xs mt-1">+ {pizza.vegetables.join(", ")}</p>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-[#EFE6D8] pt-3 mb-5">
          <span className="text-sm font-bold text-[#3A2317]">Total</span>
          <span className="text-xl font-black text-[#C1440E]">
            ₹{(cart.length * 299).toFixed(2)}
          </span>
        </div>

        <div className="space-y-3 mb-6">
          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-[#8a7361] mb-1.5 block">
              Delivery address
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 w-4 h-4 text-[#c2b09c]" />
              <textarea
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="House no, street, city, pincode"
                rows={2}
                className="textarea w-full pl-10 bg-[#FDF9F2] border-[#EFE6D8] focus:border-[#C1440E] focus:outline-none rounded-xl text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wide text-[#8a7361] mb-1.5 block">
              Phone number
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#c2b09c]" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="input w-full pl-10 bg-[#FDF9F2] border-[#EFE6D8] focus:border-[#C1440E] focus:outline-none rounded-xl"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onConfirm}
          disabled={placingOrder}
          className="btn w-full bg-[#C1440E] hover:bg-[#a8390c] text-white border-none rounded-xl font-bold shadow-[0_4px_0_0_#8f3009] active:shadow-none active:translate-y-1 disabled:opacity-60"
        >
          {placingOrder ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Processing...
            </>
          ) : (
            "Confirm & Pay"
          )}
        </button>
      </div>
    </div>
  );
}

export default OrderReviewModal;