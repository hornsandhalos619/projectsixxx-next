import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { canSeeSubmissionsAdmin } from "@/config/roles";
import { getViewer } from "@/lib/session";
import { categoryLabel, listSubmissions } from "@/lib/submissions";

export const metadata: Metadata = { title: "Submissions console" };
export const dynamic = "force-dynamic";

export default async function AdminSubmissionsPage() {
  const viewer = await getViewer();
  if (!canSeeSubmissionsAdmin(viewer.role)) notFound();
  const rows = await listSubmissions();

  return (
    <div className="shell">
      <header className="page-head">
        <p className="kicker">Submissions console</p>
        <h1>Incoming work</h1>
        <p className="lede">
          Public notes from /submit. Review here, then list online only if the
          house accepts the piece.
        </p>
      </header>
      {rows.length === 0 ? (
        <p className="muted">No submissions kept yet.</p>
      ) : (
        <div className="journal-desk">
          <table>
            <thead>
              <tr>
                <th>When</th>
                <th>Creator</th>
                <th>Work</th>
                <th>Links</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.createdAt.slice(0, 10)}</td>
                  <td>
                    {row.creator}
                    <br />
                    <a href={`mailto:${row.email}`}>{row.email}</a>
                    {row.portfolioUrl ? (
                      <>
                        <br />
                        <a href={row.portfolioUrl} rel="noopener noreferrer" target="_blank">
                          Portfolio
                        </a>
                      </>
                    ) : null}
                  </td>
                  <td>
                    <strong>{row.title}</strong>
                    <br />
                    <span className="muted">{categoryLabel(row.category)}</span>
                    <p>{row.description}</p>
                  </td>
                  <td>
                    {row.workLinks.map((href) => (
                      <div key={href}>
                        <a href={href} rel="noopener noreferrer" target="_blank">
                          {href}
                        </a>
                      </div>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
