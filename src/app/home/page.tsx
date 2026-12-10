import ServicePage from "@/components/ServicePage";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "/home",
  "Home tech support in Metro Phoenix · Urmom Systems",
  "Get patient, practical help with your computer, phone, tablet, printer, email or home Wi-Fi. Colin offers remote and on-site support by appointment in Metro Phoenix.",
  { image: "/brand/support-card.png", imageAlt: "Urmom Systems tech help for Metro Phoenix homes and businesses." },
);

const topics = [
  { title: "A new or unfamiliar device", description: "Set up a phone, tablet, or computer. We can work through the everyday things you want to do with it, at your pace." },
  { title: "Wi-Fi and printers", description: "Track down dropped connections, reconnect a printer, or get the devices in your home talking to one another again." },
  { title: "Email, apps, and backups", description: "Get email working across your devices, adjust an app’s settings, or set up a backup for the files you care about." },
];

export default function HomeSupportPage() {
  return (
    <ServicePage metadata={metadata} title="Home tech support"
      description="I help people get comfortable with the technology they use at home. Whether you’re setting up a new phone or trying to figure out why the printer stopped working, we can work through it together."
      topics={topics} requestDetail="Tell me which device you’re using and what you’re trying to do. I’ll follow up about the next step and whether remote or on-site help makes sense." />
  );
}
