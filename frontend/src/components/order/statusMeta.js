import { Clock, ChefHat, Truck, CheckCircle2, XCircle } from "lucide-react";

export const POLL_INTERVAL_MS = 5000;

export const STEPS = [
  { key: "base", label: "Base", multi: false },
  { key: "sauce", label: "Sauce", multi: false },
  { key: "cheese", label: "Cheese", multi: false },
  { key: "vegetables", label: "Vegetables", multi: true },
];

export const EMPTY_PIZZA = { base: "", sauce: "", cheese: "", vegetables: [] };

export const STATUS_META = {
  pending: { label: "Pending", icon: Clock, color: "text-[#8a7361]", bg: "bg-[#EFE6D8]" },
  confirmed: { label: "Confirmed", icon: CheckCircle2, color: "text-[#2E7D4F]", bg: "bg-[#E1F3E8]" },
  preparing: { label: "Preparing", icon: ChefHat, color: "text-[#C1440E]", bg: "bg-[#FDEEE4]" },
  out_for_delivery: { label: "Out for delivery", icon: Truck, color: "text-[#2563A8]", bg: "bg-[#E3EEFA]" },
  delivered: { label: "Delivered", icon: CheckCircle2, color: "text-[#2E7D4F]", bg: "bg-[#E1F3E8]" },
  cancelled: { label: "Cancelled", icon: XCircle, color: "text-[#B3261E]", bg: "bg-[#FBE4E2]" },
};