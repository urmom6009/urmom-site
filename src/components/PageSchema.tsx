import { canonicalURL, type pageMetadata, siteURL, studioName } from "@/lib/site";

export type SchemaMetadata = Pick<ReturnType<typeof pageMetadata>, "title" | "description" | "alternates">;

const home = canonicalURL("/");
const organization = { "@id": home + "#organization" };
const website = { "@id": home + "#website" };

const studioGraph = [
  {
    "@type": "Organization",
    ...organization,
    name: studioName,
    url: home,
    logo: new URL("/brand/mobile-icon.png", siteURL).href,
    founder: { "@type": "Person", name: "Colin Vargas" },
    location: { "@type": "Place", name: "Phoenix, Arizona" },
  },
  { "@type": "WebSite", ...website, name: studioName, url: home, publisher: organization },
];

const services: Record<string, { name: string; serviceType: string[]; areaServed?: string }> = {
  "/home/": {
    name: "Home tech support",
    serviceType: ["Device setup", "Home network troubleshooting", "Backup support"],
    areaServed: "Metro Phoenix, Arizona",
  },
  "/sm-biz/": {
    name: "Small-business tech support",
    serviceType: ["Workstation setup", "Shared account access", "Small-business network support"],
    areaServed: "Metro Phoenix, Arizona",
  },
  "/book/": {
    name: "Technical setup and support",
    serviceType: ["Personal device support", "Team systems and workflows", "Infrastructure planning"],
  },
  "/tech-support/": {
    name: "Phoenix tech support",
    serviceType: ["Home tech support", "Small business tech support"],
    areaServed: "Metro Phoenix, Arizona",
  },
};

export default function PageSchema({ metadata }: { metadata: SchemaMetadata }) {
  const url = metadata.alternates.canonical;
  const path = new URL(url).pathname;
  const service = services[path];
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      ...(path === "/" ? studioGraph : []),
      {
        "@type": path === "/about/" ? "AboutPage" : path === "/contact/" ? "ContactPage" : "WebPage",
        "@id": url + "#webpage",
        url,
        name: metadata.title,
        description: metadata.description,
        isPartOf: website,
        ...(service && { mainEntity: { "@type": "Service", ...service, provider: organization } }),
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, "\\u003c") }} />;
}
