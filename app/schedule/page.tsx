import type { Metadata } from "next";
import { shareMetadata } from "@/lib/seo";

const title = "Schedule";
const description = "Book a conversation. Tell us the work, and we will answer with time.";

export const metadata: Metadata = {
  title,
  description,
  ...shareMetadata("/schedule", { title, description }),
};

export default function SchedulePage() {
  return (
    <div className="shell">
      <header className="page-head">
        <p className="kicker">Schedule</p>
        <h1>A conversation</h1>
        <p className="lede">Tell us the work. We will answer with time.</p>
      </header>
      <form className="form">
        <label>
          Name
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          Email
          <input type="email" name="email" required autoComplete="email" />
        </label>
        <label>
          Surface
          <select name="surface" defaultValue="web-design">
            <option value="micro">Quick-hit micro-task ($15)</option>
            <option value="pack">Small business pack ($50–$75)</option>
            <option value="automation">Starter automation ($100–$150)</option>
            <option value="web-design">Web design</option>
            <option value="agentic-bots">Agentic bots</option>
            <option value="b2b">B2B</option>
            <option value="gallery">Gallery</option>
            <option value="other">Other / scoped</option>
          </select>
        </label>
        <label>
          When
          <input type="datetime-local" name="when" />
        </label>
        <label>
          Notes
          <textarea name="notes" />
        </label>
        <button className="btn btn-house" type="submit">
          Request time
        </button>
      </form>
    </div>
  );
}
