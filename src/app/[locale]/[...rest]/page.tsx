import { notFound } from "next/navigation";

/** Any unknown address shows the site's own "page not found" in the visitor's language. */
export default function UnknownPage() {
  notFound();
}
