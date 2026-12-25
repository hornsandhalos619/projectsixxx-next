import type { Metadata } from "next";
import Link from "next/link";
import { SubmitWorkForm } from "@/components/SubmitWorkForm";
import { HOUSE_SUBMISSIONS_EMAIL, WORK_CATEGORIES, type WorkCategoryId } from "@/lib/submissions-shared";
import { shareMetadata } from "@/lib/seo";

const title = "Submit Work";
const description =
  "Send original work, local-artist pieces, or custom art to Horns & Halos / Project SiXXX for review and possible online listing.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata("/submit", { title, description }),
};

function asCategory(value: string | string[] | undefined): WorkCategoryId | "" {
  const raw = Array.isArray(value) ? value[0] : value;
  return WORK_CATEGORIES.some((item) => item.id === raw) ? (raw as WorkCategoryId) : "";
}

export default async function SubmitPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const params = await searchParams;
  const defaultCategory = asCategory(params.category);

  return (
    <div className="shell">
      <header className="page-head">
        <p className="kicker">Submissions</p>
        <h1>Submit work</h1>
        <p className="lede">
          Graphic, print, 3D, apparel, physical pieces, and custom art for 6 /
          Horns &amp; Halos / Project SiXXX to review. Listing is a house
          decision, not a checkout.
        </p>
      </header>
      <p className="muted">
        After review, approved local makers can appear in the{" "}
        <Link href="/gallery/local">Local Artists Gallery</Link>
        {" · "}
        <Link href="/gallery/local#custom-art">Custom Art</Link>.
      </p>
      <SubmitWorkForm defaultCategory={defaultCategory} />
      <p className="muted" style={{ marginTop: "1.25rem" }}>
        The house keeps the note for review. Write{" "}
        <a href={`mailto:${HOUSE_SUBMISSIONS_EMAIL}`}>{HOUSE_SUBMISSIONS_EMAIL}</a>{" "}
        if a file cannot travel as a link.
      </p>
    </div>
  );
}
