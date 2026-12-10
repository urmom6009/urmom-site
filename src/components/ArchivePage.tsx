import type { ReactNode } from "react";

import PageSchema, { type SchemaMetadata } from "./PageSchema";

interface ArchivePageProps {
  metadata?: SchemaMetadata;
  title: string;
  description: string;
  section?: string;
  children: ReactNode;
}

export default function ArchivePage({
  metadata,
  title,
  description,
  section = "Founder’s archive",
  children,
}: ArchivePageProps) {
  return (
    <div className="studio-wrap">
      {metadata && <PageSchema metadata={metadata} />}
      <header className="inner-head">
        <p className="kicker">{section}</p>
        <h1>{title}</h1>
        <p className="lead">{description}</p>
      </header>
      {children}
    </div>
  );
}
