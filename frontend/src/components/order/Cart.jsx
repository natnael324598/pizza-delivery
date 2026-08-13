import { ShoppingCart, Trash2 } from "lucide-react";

function Cart({ cart, onRemove, onReview }) {
  return (
    <div className="bg-white rounded-3xl shadow-[0_8px_0_0_#EADFCF] border border-[#EFE6D8] p-6 h-fit">
      <div className="flex items-center gap-2 mb-4">
        <ShoppingCart className="w-5 h-5 text-[#C1440E]" />
        <h3 className="font-black text-[#3A2317]">
          Cart {cart.length > 0 && `(${cart.length})`}
        </h3>
      </div>

      {cart.length === 0 ? (
        <p className="text-sm text-[#8a7361]">
          No pizzas yet. Finish a build and add it here.
        </p>
      ) : (
        <ul className="space-y-3 mb-5">
          {cart.map((pizza, i) => (
            <li
              key={i}
              className="bg-[#FDF9F2] border border-[#EFE6D8] rounded-xl p-3 text-sm relative"
            >
              <button
                onClick={() => onRemove(i)}
                className="absolute top-2 right-2 text-[#c2b09c] hover:text-[#C1440E]"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <p className="font-bold text-[#3A2317] pr-5">{pizza.base}</p>
              <p className="text-[#8a7361]">{pizza.sauce} · {pizza.cheese}</p>
              {pizza.vegetables.length > 0 && (
                <p className="text-[#8a7361] text-xs mt-1">+ {pizza.vegetables.join(", ")}</p>
              )}
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={onReview}
        disabled={cart.length === 0}
        className="btn w-full bg-[#3A2317] hover:bg-[#2b1a10] text-white border-none rounded-xl font-bold disabled:opacity-50"
      >
        Review order
      </button>
    </div>
  );
}

export default Cart;