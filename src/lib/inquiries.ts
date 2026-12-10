export const inquiries = [
  {
    kind: "general",
    path: "/contact", anchor: "inquiry", label: "Your note", button: "Send note",
    subject: "Studio inquiry", confirmation: "Your note was sent. I’ll reply by email.",
  },
  {
    kind: "chord",
    path: "/chord", anchor: "feedback", label: "How do you handle bookings today?", button: "Send feedback",
    subject: "Chord booking feedback", confirmation: "Your feedback was sent. Thanks for sharing how you book shows.",
  },
  {
    kind: "beta",
    path: "/chord", anchor: "beta", label: "Anything you’d like me to know? (optional)", button: "Register interest",
    subject: "Chord beta interest", confirmation: "Your interest was registered. I’ll email you if there’s a beta to try.",
  },
  {
    kind: "technical_help",
    path: "/tech-support", anchor: "request", label: "What do you need help with?", button: "Send request",
    subject: "Tech-support request", confirmation: "Your request was sent. I’ll reply by email.",
  },
] as const;

type Inquiry = (typeof inquiries)[number];
export type InquiryKind = Inquiry["kind"];
const byKind = new Map<string, Inquiry>(inquiries.map(inquiry => [inquiry.kind, inquiry]));

export const inquiryRoles = ["Artist", "Venue or booker", "Promoter", "Other"] as const;

export function isInquiryKind(value: string): value is InquiryKind {
  return byKind.has(value);
}

export function inquiryDetails(kind: InquiryKind): Inquiry {
  const details = byKind.get(kind);
  if (!details) throw new Error("Unknown inquiry kind");
  return details;
}
