import { useState } from "react";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
} from "lucide-react";
import {
  SUPPORTED_NETBANKING_BANKS,
  type PaymentMethodType,
  type SavedPaymentMethodRecord,
} from "../../core/domain/paymentsCreditsModels";
import {
  addMaskedCardPaymentMethod,
  addNetBankingMethod,
  addUpiPaymentMethod,
  listSavedPaymentMethods,
  removeSavedPaymentMethod,
  selectDefaultPaymentMethod,
} from "../../core/services/mobilePaymentsCreditsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileTextField } from "../../shared/ui/MobileTextField";

type PaymentMethodsScreenProps = {
  returnToCheckout?: boolean;
  onBack: () => void;
  onMethodSelected?: (method: SavedPaymentMethodRecord) => void;
  onOpenOrderHistory: () => void;
  onOpenWallet: () => void;
};

export function PaymentMethodsScreen({
  returnToCheckout = false,
  onBack,
  onMethodSelected,
  onOpenOrderHistory,
  onOpenWallet,
}: PaymentMethodsScreenProps) {
  const [methods, setMethods] = useState<SavedPaymentMethodRecord[]>(() =>
    listSavedPaymentMethods(),
  );
  const [addKind, setAddKind] = useState<Exclude<PaymentMethodType, "play_billing">>("upi");
  const [upiVpa, setUpiVpa] = useState("");
  const [cardBrand, setCardBrand] = useState("Visa");
  const [cardLast4, setCardLast4] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [selectedBank, setSelectedBank] = useState<string>(
    SUPPORTED_NETBANKING_BANKS[0],
  );
  const [banner, setBanner] = useState<{
    tone: "success" | "error" | "info";
    message: string;
  } | null>(null);

  const defaultMethod = methods.find((m) => m.isDefault) ?? methods[0];

  function handleSelectDefault(method: SavedPaymentMethodRecord) {
    const updated = selectDefaultPaymentMethod(method.id);
    setMethods(updated);
    setBanner({
      tone: "success",
      message: `${method.label} set as your default checkout method.`,
    });
    if (returnToCheckout && onMethodSelected) {
      onMethodSelected({ ...method, isDefault: true });
    }
  }

  function handleRemoveMethod(methodId: string) {
    const res = removeSavedPaymentMethod(methodId);
    if (!res.ok) {
      setBanner({ tone: "error", message: res.error });
      return;
    }
    setMethods(res.methods);
    setBanner({ tone: "info", message: "Payment method removed." });
  }

  function handleAddUpi() {
    const res = addUpiPaymentMethod(upiVpa);
    if (!res.ok) {
      setBanner({ tone: "error", message: res.error });
      return;
    }
    setMethods(res.methods);
    setUpiVpa("");
    setBanner({
      tone: "success",
      message: `Added ${res.created.maskedDetail} and set as default.`,
    });
  }

  function handleAddCard() {
    const res = addMaskedCardPaymentMethod({
      rawDigitsOrLast4: cardLast4,
      brand: cardBrand,
      expiryMmYy: cardExpiry,
    });
    if (!res.ok) {
      setBanner({ tone: "error", message: res.error });
      return;
    }
    setMethods(res.methods);
    setCardLast4("");
    setCardExpiry("");
    setBanner({
      tone: "success",
      message: `Added masked ${res.created.maskedDetail}. No full card number stored.`,
    });
  }

  function handleAddNetBanking() {
    const res = addNetBankingMethod(selectedBank);
    if (!res.ok) {
      setBanner({ tone: "error", message: res.error });
      return;
    }
    setMethods(res.methods);
    setBanner({
      tone: "success",
      message: `${res.created.label} selected as default checkout rail.`,
    });
  }

  function renderIcon(type: PaymentMethodType) {
    if (type === "upi") return <Smartphone size={17} />;
    if (type === "card") return <CreditCard size={17} />;
    if (type === "netbanking") return <Building2 size={17} />;
    return <ShieldCheck size={17} />;
  }

  return (
    <section className="mobile-content" aria-label="Payment Methods">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <ArrowLeft size={19} />
          </button>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Payment Methods
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Masked INR rails · Play Billing, UPI, Cards & NetBanking
            </p>
          </div>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div
          className="mobile-card flex items-start gap-2.5 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <ShieldCheck size={17} className="mt-0.5 shrink-0 text-emerald-400" />
          <p className="leading-relaxed" style={{ color: "var(--mobile-muted)" }}>
            <strong>Financial Data Protection:</strong> Only masked references
            (e.g., last 4 digits or masked VPA) stay on your device. Full PAN,
            CVV, PINs, or payment gateway secrets are never stored in the APK.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider opacity-70">
            Saved Methods ({methods.length})
          </h2>
          {methods.map((method) => (
            <div
              key={method.id}
              className="mobile-card flex items-center justify-between gap-2.5 p-3.5"
              style={{
                borderColor: method.isDefault
                  ? "rgba(139, 92, 246, 0.7)"
                  : "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <button
                type="button"
                onClick={() => handleSelectDefault(method)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <div
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                    method.isDefault
                      ? "bg-violet-500/25 text-violet-300"
                      : "bg-white/5 text-white/75"
                  }`}
                >
                  {renderIcon(method.type)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold">
                      {method.label}
                    </span>
                    {method.isDefault && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        <CheckCircle2 size={10} />
                        Default
                      </span>
                    )}
                  </div>
                  <div
                    className="truncate text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {method.maskedDetail}
                  </div>
                </div>
              </button>

              {methods.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveMethod(method.id)}
                  aria-label={`Remove ${method.label}`}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-rose-500/30 text-rose-300"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>
          ))}
        </div>

        {returnToCheckout && defaultMethod && onMethodSelected && (
          <MobileButton
            variant="primary"
            fullWidth
            onClick={() => onMethodSelected(defaultMethod)}
          >
            <CheckCircle2 size={16} />
            <span>Continue With {defaultMethod.label}</span>
          </MobileButton>
        )}

        <div
          className="mobile-card flex flex-col gap-3 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center gap-2 text-sm font-extrabold">
            <Plus size={16} className="text-violet-400" />
            Add Payment Rail
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: "upi", label: "UPI ID" },
                { id: "card", label: "Masked Card" },
                { id: "netbanking", label: "NetBanking" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setAddKind(opt.id)}
                className={`mobile-pill justify-center ${
                  addKind === opt.id ? "mobile-pill-active" : ""
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {addKind === "upi" ? (
            <div className="flex flex-col gap-2.5">
              <MobileTextField
                label="UPI VPA Handle"
                value={upiVpa}
                onChange={(e) => setUpiVpa(e.target.value)}
                placeholder="example@okicici"
                autoComplete="off"
                helperText="Masked locally after validation (e.g. ex••••@okicici)."
              />
              <MobileButton variant="secondary" fullWidth onClick={handleAddUpi}>
                <span>Save & Set Default UPI</span>
              </MobileButton>
            </div>
          ) : addKind === "card" ? (
            <div className="flex flex-col gap-2.5">
              <div className="grid grid-cols-3 gap-1.5">
                {["Visa", "Mastercard", "RuPay"].map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => setCardBrand(brand)}
                    className={`mobile-pill justify-center ${
                      cardBrand === brand ? "mobile-pill-active" : ""
                    }`}
                  >
                    {brand}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <MobileTextField
                  label="Last 4 Digits Only"
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value)}
                  placeholder="4242"
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="off"
                />
                <MobileTextField
                  label="Expiry (MM/YY)"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  placeholder="08/29"
                  autoComplete="off"
                  maxLength={5}
                />
              </div>
              <MobileButton variant="secondary" fullWidth onClick={handleAddCard}>
                <span>Save Masked Card Label</span>
              </MobileButton>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap gap-1.5">
                {SUPPORTED_NETBANKING_BANKS.map((bank) => (
                  <button
                    key={bank}
                    type="button"
                    onClick={() => setSelectedBank(bank)}
                    className={`mobile-pill ${
                      selectedBank === bank ? "mobile-pill-active" : ""
                    }`}
                  >
                    {bank}
                  </button>
                ))}
              </div>
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={handleAddNetBanking}
              >
                <span>Set {selectedBank} as Default</span>
              </MobileButton>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <MobileButton variant="secondary" onClick={onOpenWallet}>
            <span>AI Credit Wallet</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onOpenOrderHistory}>
            <span>Order History</span>
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
