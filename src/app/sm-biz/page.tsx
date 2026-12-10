import ServicePage from "@/components/ServicePage";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(
  "/sm-biz",
  "Small business tech support in Metro Phoenix · Urmom Systems",
  "Technical help for Phoenix-area small businesses with workstations, shared tools, staff accounts, networks and recurring device issues. Request remote or on-site support.",
  { image: "/brand/support-card.png", imageAlt: "Urmom Systems tech help for Metro Phoenix homes and businesses." },
);

const topics = [
  { title: "Workstations and networks", description: "Set up work computers, connect shared printers, and troubleshoot a Wi-Fi or device problem that keeps interrupting the day." },
  { title: "Team accounts and access", description: "Get a new teammate set up with email, shared files, and the tools they need. Sort out who should have access when roles change." },
  { title: "Shared tools and workflows", description: "Work through a recurring issue with the software your team uses, or make a routine handoff easier to follow." },
];

export default function SmallBusinessSupportPage() {
  return (
    <ServicePage metadata={metadata} title="Small business tech support"
      description="I help small teams set up the tools they share and figure out what’s getting in the way. Bring me a new workstation, an account issue, or a process that keeps slowing everyone down."
      topics={topics} requestDetail="Tell me which tools are involved, who’s affected, and what the team needs to get back to work. I’ll follow up to talk through the scope." />
  );
}
