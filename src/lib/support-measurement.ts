type Command =
  | ["init", { pixelId: string }]
  | ["measure", "lead_created", { type: "customer_action" }, { event_id: string; opt_out: true }];

type Pixel = ((...command: Command) => void) & { q?: Command[] };

export function measureSupportLead(pixelId: string, eventId: string) {
  if (!pixelId) return;

  try {
    const browser = window as Window & { oaiq?: Pixel };
    if (!browser.oaiq) {
      const queue: Command[] = [];
      const pixel: Pixel = (...command) => { queue.push(command); };
      pixel.q = queue;
      browser.oaiq = pixel;

      const script = document.createElement("script");
      script.async = true;
      script.src = "https://bzrcdn.openai.com/sdk/oaiq.min.js";
      document.head.append(script);
      pixel("init", { pixelId });
    }

    browser.oaiq("measure", "lead_created", { type: "customer_action" }, { event_id: eventId, opt_out: true });
  } catch {
    // Measurement must never interfere with the submission confirmation.
  }
}
