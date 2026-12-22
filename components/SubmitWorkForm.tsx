"use client";

import { FormEvent, useState } from "react";
import {
  HOUSE_SUBMISSIONS_EMAIL,
  WORK_CATEGORIES,
  type WorkCategoryId,
} from "@/lib/submissions-shared";

type Status = "idle" | "pending" | "ok" | "err";

export function SubmitWorkForm({
  defaultCategory = "",
}: {
  defaultCategory?: WorkCategoryId | "";
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("pending");
    setError("");
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          creator: String(data.get("creator") ?? ""),
          email: String(data.get("email") ?? ""),
          portfolioUrl: String(data.get("portfolioUrl") ?? ""),
          title: String(data.get("title") ?? ""),
          category: String(data.get("category") ?? ""),
          description: String(data.get("description") ?? ""),
          workLinks: String(data.get("workLinks") ?? ""),
          rightsConfirmed: data.get("rightsConfirmed") === "on",
          website: String(data.get("website") ?? ""),
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      if (response.ok) {
        setStatus("ok");
        form.reset();
        return;
      }
      setStatus("err");
      setError(payload.error || "The house could not keep that submission. Try again.");
    } catch {
      setStatus("err");
      setError("The house could not keep that submission. Try again.");
    }
  }

  if (status === "ok") {
    return (
      <div className="admin-banner admin-banner--ok" role="status">
        <p>
          Received. Horns &amp; Halos / Project SiXXX will review the work for a
          possible online listing. A submission is not a listing.
        </p>
        <p className="muted">
          Questions:{" "}
          <a href={`mailto:${HOUSE_SUBMISSIONS_EMAIL}`}>{HOUSE_SUBMISSIONS_EMAIL}</a>
        </p>
      </div>
    );
  }

  return (
    <form className="form form--wide" onSubmit={onSubmit}>
      <label>
        Name or handle
        <input name="creator" required autoComplete="nickname" maxLength={120} disabled={status === "pending"} />
      </label>
      <label>
        Email
        <input
          type="email"
          name="email"
          required
          autoComplete="email"
          inputMode="email"
          maxLength={320}
          disabled={status === "pending"}
        />
      </label>
      <label>
        Portfolio or social URL <span className="muted">(optional)</span>
        <input
          type="url"
          name="portfolioUrl"
          inputMode="url"
          placeholder="https://"
          maxLength={2000}
          disabled={status === "pending"}
        />
      </label>
      <label>
        Work title
        <input name="title" required maxLength={200} disabled={status === "pending"} />
      </label>
      <label>
        Work type
        <select
          name="category"
          required
          defaultValue={defaultCategory}
          disabled={status === "pending"}
        >
          <option value="" disabled>
            Choose one
          </option>
          {WORK_CATEGORIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Description, suggested price, and notes
        <textarea name="description" required maxLength={4000} disabled={status === "pending"} />
      </label>
      <label>
        Links to view or download the work
        <textarea
          name="workLinks"
          required
          placeholder={"https://\nOne URL per line"}
          disabled={status === "pending"}
        />
      </label>
      <label className="form-check">
        <input type="checkbox" name="rightsConfirmed" required disabled={status === "pending"} />
        <span>
          I own this work, or I have permission to submit it, and I authorize
          Horns &amp; Halos / Project SiXXX to review it for online listing.
        </span>
      </label>
      <div className="hp" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button className="btn btn-house" type="submit" disabled={status === "pending"}>
        {status === "pending" ? "Sending" : "Submit work"}
      </button>
      {status === "err" ? (
        <p className="admin-banner admin-banner--err" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
