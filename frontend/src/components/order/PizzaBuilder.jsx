import { ChevronLeft, ChevronRight, Plus, Check } from "lucide-react";
import toast from "react-hot-toast";
import { STEPS } from "./statusMeta.js";

function PizzaBuilder({
  options,
  step,
  setStep,
  current,
  setCurrent,
  onAddToCart,
}) {
  const stepKey = STEPS[step].key;
  const stepLabel = STEPS[step].label;
  const isMulti = STEPS[step].multi;
  const choices = options ? options[stepKey] : [];

  const isSelected = (choice) =>
    isMulti ? current.vegetables.includes(choice) : current[stepKey] === choice;

  const toggleChoice = (choice) => {
    if (isMulti) {
      setCurrent((prev) => ({
        ...prev,
        vegetables: prev.vegetables.includes(choice)
          ? prev.vegetables.filter((v) => v !== choice)
          : [...prev.vegetables, choice],
      }));
    } else {
      setCurrent((prev) => ({ ...prev, [stepKey]: choice }));
    }
  };

  const canAdvance = isMulti ? true : Boolean(current[stepKey]);

  const goNext = () => {
    if (!canAdvance) {
      toast.error(`Pick a ${stepLabel.toLowerCase()} to continue.`);
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const goBack = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="bg-white rounded-3xl shadow-[0_8px_0_0_#EADFCF] border border-[#EFE6D8] p-8">
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s.key} className="flex items-center flex-1 last:flex-none">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                i < step
                  ? "bg-[#C1440E] text-white"
                  : i === step
                    ? "bg-[#C1440E] text-white ring-4 ring-[#F4D9C6]"
                    : "bg-[#EFE6D8] text-[#c2b09c]"
              }`}
            >
              {i < step ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`h-0.5 flex-1 mx-2 ${i < step ? "bg-[#C1440E]" : "bg-[#EFE6D8]"}`}
              />
            )}
          </div>
        ))}
      </div>

      <p className="text-xs font-bold uppercase tracking-wide text-[#8a7361] mb-1">
        Step {step + 1} of {STEPS.length}
      </p>
      <h2 className="text-xl font-black text-[#3A2317] mb-5">
        Choose your {stepLabel.toLowerCase()}
        {isMulti && (
          <span className="text-[#8a7361] font-medium text-sm">
            {" "}
            (pick any number)
          </span>
        )}
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
        {choices.map((choice) => {
          const selected = isSelected(choice);
          return (
            <button
              key={choice}
              type="button"
              onClick={() => toggleChoice(choice)}
              className={`text-left px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                selected
                  ? "border-[#C1440E] bg-[#FDEEE4] text-[#C1440E]"
                  : "border-[#EFE6D8] bg-[#FDF9F2] text-[#3A2317] hover:border-[#e0cbb3]"
              }`}
            >
              <span className="flex items-center justify-between gap-2">
                {choice}
                {selected && <Check className="w-4 h-4 shrink-0" />}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={goBack}
          disabled={step === 0}
          className="btn btn-ghost inline-flex items-center justify-center gap-1.5 px-6 whitespace-nowrap text-[#8a7361] disabled:opacity-0"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={goNext}
            className="btn inline-flex items-center justify-center gap-1.5 px-6 whitespace-nowrap bg-[#C1440E] hover:bg-[#a8390c] text-white border-none rounded-xl shadow-[0_4px_0_0_#8f3009] active:shadow-none active:translate-y-1"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onAddToCart}
            className="btn inline-flex items-center justify-center gap-2 px-6 whitespace-nowrap bg-[#C1440E] hover:bg-[#a8390c] text-white border-none rounded-xl shadow-[0_4px_0_0_#8f3009] active:shadow-none active:translate-y-1"
          >
            <Plus className="w-4 h-4" />
            Add to cart
          </button>
        )}
      </div>
    </div>
  );
}

export default PizzaBuilder;
