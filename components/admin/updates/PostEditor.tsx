"use client";

import { ExternalLink, ImagePlus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { fieldClass } from "@/components/admin/gallery/ItemFields";
import Markdown from "@/components/Markdown";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Post, PostStatus } from "@/lib/content";
import { afterSave, type Draft, sameDraft, toDraft } from "@/lib/draft";
import { leavesPage } from "@/lib/leaveGuard";
import { insertPhoto } from "@/lib/markdownEdit";
import { slugify } from "@/lib/slug";
import { uploadErrorMessage, uploadImage } from "@/lib/uploadImage";

// Writes and edits one update. With no `initial`, it's a new post that
// gets created (as a draft) on the first save.
export default function PostEditor({ initial }: { initial?: Post }) {
  const router = useRouter();

  // `saved` is the post as the server last confirmed it; `draft` is what's
  // in the form. They differ while there are unsaved changes.
  const [saved, setSaved] = useState<Post | undefined>(initial);
  const [draft, setDraft] = useState<Draft>(() => toDraft(initial));
  // Until the owner types in the address field, it follows the title.
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [busy, setBusy] = useState<"" | "save" | "status" | "cover" | "photo">("");
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);

  // Always the latest draft, for code that finishes after an await (an
  // upload) and must not overwrite what the owner typed meanwhile.
  const latestDraft = useRef(draft);
  useEffect(() => {
    latestDraft.current = draft;
  }, [draft]);

  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);

  const dirty = !sameDraft(draft, toDraft(saved));
  const published = saved?.status === "PUBLISHED";
  const slugChangedWhilePublished = published && draft.slug !== saved?.slug;

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    // Closing the tab, reloading, or going to another site: the browser
    // shows its own generic prompt (the text can't be customized).
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    // Dashboard links (Leads, Gallery...) and Logout change the page
    // without unloading it, so the browser never asks. We listen to every
    // click on the document in the *capture* phase, which runs before the
    // link's own (React/Next.js) click handler, and cancel the click if
    // the owner chooses to stay.
    const confirmLeave = (e: MouseEvent) => {
      // Ctrl/Cmd-click etc. opens a new tab: nothing is lost.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const el = e.target instanceof Element ? e.target.closest("a[href], [data-leaves-page]") : null;
      if (!el) return;
      const leaving =
        el instanceof HTMLAnchorElement ? leavesPage(el.href, el.getAttribute("target"), window.location.href) : true;
      if (leaving && !window.confirm("You have unsaved changes. Leave without saving?")) {
        e.preventDefault(); // stops a normal link
        e.stopPropagation(); // stops Next.js's <Link> and onClick handlers
      }
    };
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", confirmLeave, true); // true = capture phase
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", confirmLeave, true);
    };
  }, [dirty]);

  function update(change: Partial<Draft>) {
    setDraft((d) => ({ ...d, ...change }));
  }

  function setTitle(title: string) {
    update(slugTouched ? { title } : { title, slug: slugify(title) });
  }

  function payload(sent: Draft, status?: PostStatus) {
    return {
      title: sent.title,
      slug: sent.slug,
      summary: sent.summary,
      body: sent.body,
      coverImageId: sent.cover?.id ?? null,
      ...(status && { status }),
    };
  }

  // Every save goes through here. On failure the form keeps everything the
  // owner typed; only the message changes.
  async function run(kind: typeof busy, action: () => Promise<string>) {
    setBusy(kind);
    setMessage(null);
    try {
      setMessage({ error: false, text: await action() });
    } catch (err) {
      setMessage({ error: true, text: uploadErrorMessage(err) });
    } finally {
      setBusy("");
    }
  }

  function save(status?: PostStatus) {
    // The form as it is now. The owner can keep typing while the request
    // is in flight; afterSave keeps that newer text when the reply lands.
    const sent = draft;
    return run(status ? "status" : "save", async () => {
      if (!saved) {
        // New post: create it as a draft.
        const res = await api.post<Post>("/api/admin/posts", payload(sent));
        setSaved(res.data);
        setDraft((current) => afterSave(current, sent, res.data));
        // Show the post's own address (so a reload opens it) without
        // navigating: router.replace would load a new page and editor,
        // dropping anything typed meanwhile. Next.js keeps its router in
        // step with history.replaceState.
        window.history.replaceState(null, "", `/admin/updates/${res.data.id}`);
        return "Draft saved.";
      }
      const res = await api.patch<Post>(`/api/admin/posts/${saved.id}`, payload(sent, status ?? saved.status));
      setSaved(res.data);
      setDraft((current) => afterSave(current, sent, res.data));
      if (status === "PUBLISHED") return "Published. It will appear on the website within about 5 minutes.";
      if (status === "DRAFT") return "Unpublished. It will disappear from the website within about 5 minutes.";
      return "Saved.";
    });
  }

  async function remove() {
    if (!saved) return;
    try {
      await api.delete(`/api/admin/posts/${saved.id}`);
      router.push("/admin/updates");
    } catch (err) {
      setMessage({ error: true, text: uploadErrorMessage(err) });
    }
  }

  function chooseCover(file: File | undefined) {
    if (!file) return;
    run("cover", async () => {
      update({ cover: await uploadImage(file) });
      return "Cover photo added. Save to keep it.";
    });
  }

  function insertBodyPhoto(file: File | undefined) {
    const textarea = bodyRef.current;
    if (!file || !textarea) return;
    // Remember the cursor now; the upload takes a few seconds.
    const { selectionStart, selectionEnd } = textarea;
    run("photo", async () => {
      const image = await uploadImage(file);
      const result = insertPhoto(latestDraft.current.body, selectionStart, selectionEnd, image.url);
      update({ body: result.text });
      // After React puts the new text in the box, select the placeholder
      // description so the owner can type over it.
      requestAnimationFrame(() => {
        textarea.focus();
        textarea.setSelectionRange(result.selectStart, result.selectEnd);
      });
      return "Photo added. Replace “Describe the photo” with a short description.";
    });
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{saved ? "Edit update" : "New update"}</h1>
        {published && (
          <a
            href={`/updates/${saved!.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
          >
            View on site <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </div>

      {message && (
        <p
          role={message.error ? "alert" : "status"}
          className={
            message.error
              ? "rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
              : "rounded-md border border-border bg-card px-4 py-3 text-sm"
          }
        >
          {message.text}
        </p>
      )}

      <label className="block text-sm">
        Title
        <input
          className={`${fieldClass} text-base`}
          value={draft.title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={160}
        />
      </label>

      <label className="block text-sm">
        Address
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground">/updates/</span>
          <input
            className={fieldClass}
            value={draft.slug}
            onChange={(e) => {
              setSlugTouched(true);
              update({ slug: e.target.value });
            }}
            maxLength={120}
          />
        </div>
        {slugChangedWhilePublished && (
          <span role="alert" className="mt-1 block text-xs text-amber-300">
            Changing the address of a published update breaks links people already have.
          </span>
        )}
      </label>

      <label className="block text-sm">
        Summary
        <textarea
          className={fieldClass}
          rows={2}
          value={draft.summary}
          onChange={(e) => update({ summary: e.target.value })}
          maxLength={300}
        />
        <span className="mt-1 block text-right text-xs text-muted-foreground">
          {draft.summary.length}/300 · shown in the list of updates
        </span>
      </label>

      <div className="space-y-2 text-sm">
        <p>Cover photo</p>
        {draft.cover && (
          <Image
            src={draft.cover.url}
            alt=""
            width={draft.cover.width}
            height={draft.cover.height}
            sizes="768px"
            className="max-h-64 w-auto rounded-lg"
          />
        )}
        <input
          ref={coverInput}
          type="file"
          accept="image/jpeg,image/png"
          className="hidden"
          onChange={(e) => {
            chooseCover(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => coverInput.current?.click()} disabled={busy !== ""}>
            {busy === "cover" ? "Uploading…" : draft.cover ? "Replace cover" : "Add cover photo"}
          </Button>
          {draft.cover && (
            <Button variant="outline" onClick={() => update({ cover: null })}>
              Remove cover
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <div role="tablist" aria-label="Body" className="flex gap-1">
            {(["write", "preview"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={
                  tab === t
                    ? "rounded-md bg-muted px-3 py-1.5 font-medium"
                    : "rounded-md px-3 py-1.5 text-muted-foreground hover:text-foreground"
                }
              >
                {t === "write" ? "Write" : "Preview"}
              </button>
            ))}
          </div>
          {tab === "write" && (
            <>
              <input
                ref={photoInput}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={(e) => {
                  insertBodyPhoto(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <Button variant="outline" size="sm" onClick={() => photoInput.current?.click()} disabled={busy !== ""}>
                <ImagePlus aria-hidden="true" /> {busy === "photo" ? "Uploading…" : "Insert photo"}
              </Button>
            </>
          )}
        </div>

        {tab === "write" ? (
          <>
            <textarea
              ref={bodyRef}
              aria-label="Body"
              className={`${fieldClass} min-h-80 font-mono`}
              value={draft.body}
              onChange={(e) => update({ body: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              **bold**, *italic*, ## Heading, - list, [link](https://…). Leave a blank line between paragraphs.
            </p>
          </>
        ) : (
          <div className="min-h-80 rounded-md border border-border p-4">
            {draft.body.trim() ? (
              <Markdown source={draft.body} />
            ) : (
              <p className="text-muted-foreground">Nothing to preview yet.</p>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-6">
        <Button size="lg" onClick={() => save()} disabled={busy !== "" || !draft.title.trim()}>
          {busy === "save" ? "Saving…" : saved ? "Save" : "Save draft"}
        </Button>
        {saved && (
          <Button
            size="lg"
            variant="outline"
            onClick={() => save(published ? "DRAFT" : "PUBLISHED")}
            disabled={busy !== "" || !draft.title.trim()}
          >
            {busy === "status" ? "Working…" : published ? "Unpublish" : "Publish"}
          </Button>
        )}
        {dirty && <span className="text-sm text-muted-foreground">Unsaved changes</span>}
        {saved && (
          <ConfirmDialog
            title="Delete this update?"
            description={`"${saved.title}" will be removed${published ? " from the website" : ""}. This can't be undone.`}
            confirmLabel="Delete"
            onConfirm={remove}
            trigger={
              <Button size="lg" variant="destructive" className="ml-auto">
                <Trash2 aria-hidden="true" /> Delete
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}
