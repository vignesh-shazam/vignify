import { useState } from "react";
import { ArrowLeft, CheckCircle2, Headphones, Send, Ticket } from "lucide-react";
import {
  SUPPORT_TICKET_TOPICS,
  type SupportTicketRecord,
  type SupportTicketTopic,
} from "../../core/domain/communitySupportModels";
import { getSavedSupportTickets } from "../../core/services/communitySupportStorage";
import {
  hasConfiguredLiveSupportEndpoint,
  submitSupportTicket,
} from "../../core/services/mobileCommunitySupportService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { MobileTextField } from "../../shared/ui/MobileTextField";

type ContactSupportScreenProps = {
  userId?: string | null;
  defaultEmail?: string | null;
  prefilledOrderRef?: string | null;
  onBack: () => void;
  onOpenFaqs: () => void;
};

export function ContactSupportScreen({
  userId = null,
  defaultEmail = "",
  prefilledOrderRef = "",
  onBack,
  onOpenFaqs,
}: ContactSupportScreenProps) {
  const [topic, setTopic] = useState<SupportTicketTopic>(
    prefilledOrderRef ? "Purchase / Order Issue" : "Account & Auth",
  );
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [contactEmail, setContactEmail] = useState(defaultEmail ?? "");
  const [orderRefId, setOrderRefId] = useState(prefilledOrderRef ?? "");
  const [tickets, setTickets] = useState<SupportTicketRecord[]>(() =>
    getSavedSupportTickets(),
  );
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "warning" | "info";
    message: string;
  } | null>(null);

  const isLiveApi = hasConfiguredLiveSupportEndpoint();

  async function handleSubmitTicket() {
    if (submitting) return;
    setSubmitting(true);
    setBanner(null);

    const res = await submitSupportTicket({
      topic,
      subject,
      description,
      contactEmail,
      orderRefId,
      userId,
    });
    setSubmitting(false);

    if (!res.ok) {
      // Preserve form state on error or offline
      setBanner({ tone: "error", message: res.error });
      return;
    }

    setTickets(getSavedSupportTickets());
    setSubject("");
    setDescription("");
    setBanner({ tone: "success", message: res.message });
  }

  return (
    <section className="mobile-content" aria-label="Contact Support">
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
              Contact Support
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Create a tracked support ticket or inspect prior tickets
            </p>
          </div>
        </div>

        <MobileFeedbackBanner
          tone={isLiveApi ? "info" : "warning"}
          message={
            isLiveApi
              ? "Live support desk dispatch active. Ticket references update directly."
              : "Sandbox Support Mode: Tickets save with a reference ID locally until VITE_SUPPORT_API_URL webhook dispatch is connected."
          }
        />

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-wider opacity-75">
            Topic
          </span>
          <div className="flex flex-wrap gap-1.5">
            {SUPPORT_TICKET_TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                className={`mobile-pill ${topic === t ? "mobile-pill-active" : ""}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <MobileTextField
          label="Reply Email Address"
          type="email"
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
        />

        <MobileTextField
          label="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Brief summary of the problem"
          maxLength={120}
        />

        <MobileTextField
          label="Order / Item Reference (Optional)"
          value={orderRefId}
          onChange={(e) => setOrderRefId(e.target.value)}
          placeholder="ORD-... or Asset ID"
          maxLength={48}
        />

        <div className="vm-field">
          <label className="vm-field-label" htmlFor="support-issue-description">
            Detailed Description
          </label>
          <textarea
            id="support-issue-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Include device model, Android version, and steps to reproduce (15–1,500 chars)..."
            maxLength={1500}
            className="w-full rounded-2xl border bg-transparent p-3 text-sm outline-none"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
              color: "var(--mobile-text)",
            }}
          />
          <p className="vm-field-helper">
            {description.trim().length}/1,500 characters
          </p>
        </div>

        <MobileButton
          variant="primary"
          fullWidth
          busy={submitting}
          onClick={() => void handleSubmitTicket()}
        >
          <Send size={15} />
          <span>Submit Support Ticket</span>
        </MobileButton>

        <MobileButton variant="ghost" fullWidth onClick={onOpenFaqs}>
          <Headphones size={15} />
          <span>Check FAQs First</span>
        </MobileButton>

        <h2 className="pt-1 text-sm font-extrabold">
          My Ticket References ({tickets.length})
        </h2>

        {tickets.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No Support Tickets Yet"
            description="Submitted tickets receive a stable SUP-xxxxxx reference ID here."
          />
        ) : (
          <div className="flex flex-col gap-2">
            {tickets.map((ticket) => (
              <div
                key={ticket.ticketId}
                className="mobile-card flex flex-col gap-1.5 p-3.5 text-xs"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-extrabold">
                    <Ticket size={13} className="text-cyan-400" />
                    {ticket.ticketId}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                    <CheckCircle2 size={10} />
                    {ticket.status.replace("_", " ")}
                  </span>
                </div>
                <div className="text-sm font-bold">{ticket.subject}</div>
                <div style={{ color: "var(--mobile-muted)" }}>
                  {ticket.topic}
                  {ticket.orderRefId ? ` · Ref ${ticket.orderRefId}` : ""}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
