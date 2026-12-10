import ArchivePage from "@/components/ArchivePage";
import { pageMetadata } from "@/lib/site";

const page = {
  title: "Page not found",
  description: "This link doesn’t lead to a page on Urmom Systems.",
};

export const metadata = pageMetadata("/404", page.title, page.description, { noindex: true });

export default function NotFound() {
  return (
    <ArchivePage {...page} section="404">
      <div className="content-band">
        <a className="action-link" href="/">Back to the studio <span aria-hidden="true">→</span></a>
      </div>
    </ArchivePage>
  );
}
