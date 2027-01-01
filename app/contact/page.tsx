import type { Metadata } from "next";
import { shareMetadata } from "@/lib/seo";

const title = "Contact";
const description = "Write the house. A note, then a reply.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata("/contact", { title, description }),
};

export default function ContactPage() {
  return (
    <div className="shell">
      <header className="page-head">
        <p className="kicker">Contact</p>
        <h1>Write the house</h1>
        <p className="lede">Send a note. We will write back.</p>
      </header>
      <form className="form" action="/contact" method="post">
        <label>
          Name
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          Email
          <input type="email" name="email" required autoComplete="email" />
        </label>
        <label>
          Message
          <textarea name="message" required />
        </label>
        <button className="btn btn-house" type="submit">
          Send
        </button>
      </form>
      <p className="muted">This contact form does not store messages. The house list keeps an address only when Shopify or the house database is configured.</p>
    </div>
  );
}
