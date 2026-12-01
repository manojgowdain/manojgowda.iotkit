"use client";

import { useState } from "react";
import { Copy, Share2 } from "lucide-react";

export default function JobDetailActions({ title }: { title: string }) {
  const [status, setStatus] = useState("");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus("Link copied.");
    } catch (error) {
      console.error("Unable to copy the job link.", error);
      setStatus("Unable to copy the link. Copy it from the address bar.");
    }
  }

  async function shareLink() {
    if (!navigator.share) {
      await copyLink();
      return;
    }

    try {
      await navigator.share({ title, url: window.location.href });
      setStatus("");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("Unable to share the job.", error);
      setStatus("Unable to share this job.");
    }
  }

  return (
    <>
      <button className="button button-outline" onClick={copyLink}>
        <Copy size={15} aria-hidden="true" /> Copy Link
      </button>
      <button className="button button-outline" onClick={shareLink}>
        <Share2 size={15} aria-hidden="true" /> Share
      </button>
      {status && <span className="job-action-status" role="status">{status}</span>}
    </>
  );
}
