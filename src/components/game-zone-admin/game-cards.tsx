"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deleteGame, duplicateGame, setGameFlag } from "@/app/[locale]/admin/game-zone/actions";
import { LEVEL_LABEL } from "@/lib/game-zone/admin";
import { Pill, Spinner, btn, input, label, useConfirm, useToast } from "./ui";

export type GameCard = {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryTitle: string;
  difficulty: string;
  units: number[];
  position: number;
  is_published: boolean;
  is_active: boolean;
  updated_at: string;
  thumb: string | null;
  plays: number;
  questions: number;
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

function Switch({ on, busy, onChange, labelOn, labelOff }: { on: boolean; busy: boolean; onChange: () => void; labelOn: string; labelOff: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={busy}
      onClick={onChange}
      className="group inline-flex items-center gap-2 text-sm font-semibold text-navy-900 disabled:opacity-60"
    >
      <span className={`relative h-6 w-11 rounded-full transition ${on ? "bg-[#2f5bea]" : "bg-navy-100"}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${on ? "left-[1.4rem]" : "left-0.5"}`} />
      </span>
      {busy ? <Spinner /> : on ? labelOn : labelOff}
    </button>
  );
}

export function GameCards({ games, base, locale }: { games: GameCard[]; base: string; locale: string }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [busy, setBusy] = useState<string | null>(null);
  const [dup, setDup] = useState<{ source: GameCard; title: string; id: string } | null>(null);
  const [dupError, setDupError] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const flag = async (g: GameCard, f: "is_published" | "is_active") => {
    const next = !g[f];
    if (f === "is_published" && next && g.questions === 0) {
      toast("error", "This game has no questions yet. Add questions to its stages before publishing it.");
      return;
    }
    if (
      !next &&
      g.plays > 0 &&
      !(await confirm({
        title: f === "is_published" ? `Unpublish “${g.title}”?` : `Switch off “${g.title}”?`,
        body: "Students will no longer see it. Their progress and XP stay, and you can turn it back on at any time.",
        confirm: f === "is_published" ? "Unpublish" : "Switch off",
      }))
    )
      return;
    setBusy(`${f}-${g.id}`);
    const r = await setGameFlag(g.id, f, next);
    setBusy(null);
    if (!r.ok) return toast("error", r.error);
    toast("ok", f === "is_published" ? (next ? "Published: students can see it." : "Unpublished.") : next ? "Switched on." : "Switched off.");
    router.refresh();
  };

  const remove = async (g: GameCard) => {
    const ok = await confirm({
      title: `Delete “${g.title}”?`,
      body:
        g.plays > 0 ? (
          "Students have played this game, so it cannot be deleted. Unpublish or switch it off instead."
        ) : (
          <>
            Its stages and settings are deleted. Its questions stay in the bank. <b>This cannot be undone.</b>
          </>
        ),
      confirm: g.plays > 0 ? "OK" : "Delete",
      danger: g.plays === 0,
    });
    if (!ok || g.plays > 0) return;
    setBusy(`del-${g.id}`);
    const r = await deleteGame(g.id);
    setBusy(null);
    if (!r.ok) return toast("error", r.error);
    toast("ok", "Game deleted.");
    router.refresh();
  };

  const openDup = (g: GameCard) => {
    setDup({ source: g, title: `${g.title} (copy)`, id: slugify(`${g.id}-copy`) });
    setDupError(null);
    dialog.current?.showModal();
  };

  const doDup = async () => {
    if (!dup) return;
    setBusy("dup");
    setDupError(null);
    const r = await duplicateGame(dup.source.id, dup.id, dup.title);
    setBusy(null);
    if (!r.ok) return setDupError(r.error);
    dialog.current?.close();
    toast("ok", "Copy created as a draft, with the same stages, questions and XP values.");
    router.push(`${base}/games/${r.data}`);
  };

  return (
    <>
      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {games.map((g) => (
          <article key={g.id} className="flex flex-col overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-[0_1px_2px_rgba(14,35,96,0.05)]">
            <div className="relative h-36 bg-[radial-gradient(400px_200px_at_85%_0%,rgba(47,107,255,0.5),transparent),linear-gradient(135deg,#112c73,#0a1a47)]">
              {g.thumb ? (
                // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded picture of any size, served by storage
                <img src={g.thumb} alt="" className="h-full w-full object-cover" />
              ) : (
                <div aria-hidden className="flex h-full items-center justify-center text-6xl">
                  {g.id === "lost-treasure" ? "🏝️" : "🎮"}
                </div>
              )}
              <div className="absolute start-3 top-3 flex gap-1.5">
                {g.is_published ? <Pill tone="green">Published</Pill> : <Pill tone="gold">Draft</Pill>}
                {!g.is_active && <Pill tone="red">Switched off</Pill>}
              </div>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h3 className="font-display text-xl font-semibold text-navy-900">{g.title}</h3>
              <p className="font-mono text-xs text-muted">/games/{g.id}</p>
              {g.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{g.description}</p>}
              <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-navy-50 px-2 py-2">
                  <dt className="text-muted">Questions</dt>
                  <dd className="text-lg font-bold text-navy-900 tabular-nums">{g.questions}</dd>
                </div>
                <div className="rounded-lg bg-navy-50 px-2 py-2">
                  <dt className="text-muted">Adventures</dt>
                  <dd className="text-lg font-bold text-navy-900 tabular-nums">{g.plays}</dd>
                </div>
                <div className="rounded-lg bg-navy-50 px-2 py-2">
                  <dt className="text-muted">Units</dt>
                  <dd className="text-lg font-bold text-navy-900 tabular-nums">{g.units.length}</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-muted">
                {g.categoryTitle} · {LEVEL_LABEL[g.difficulty] ?? g.difficulty} · order {g.position}
              </p>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-navy-100 pt-4">
                <Switch on={g.is_published} busy={busy === `is_published-${g.id}`} onChange={() => flag(g, "is_published")} labelOn="Published" labelOff="Not published" />
                <Switch on={g.is_active} busy={busy === `is_active-${g.id}`} onChange={() => flag(g, "is_active")} labelOn="On" labelOff="Off" />
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-1 pt-4">
                <Link href={`${base}/games/${g.id}`} className={btn.secondary}>
                  ✎ Edit
                </Link>
                <Link href={`${base}/stages?game=${g.id}`} className={btn.ghost}>
                  🗺️ Stages
                </Link>
                <a href={`/${locale}/games/${g.id}`} target="_blank" rel="noopener" className={btn.ghost} title="Play it as a student (opens a new tab)">
                  ▶ Preview
                </a>
                <span className="flex-1" />
                <button type="button" className={btn.ghost} title="Duplicate" aria-label={`Duplicate ${g.title}`} disabled={busy !== null} onClick={() => openDup(g)}>
                  ⧉
                </button>
                <button type="button" className={`${btn.ghost} text-crimson-700`} title="Delete" aria-label={`Delete ${g.title}`} disabled={busy !== null} onClick={() => remove(g)}>
                  {busy === `del-${g.id}` ? <Spinner /> : "🗑"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <dialog ref={dialog} className="m-auto w-[min(30rem,calc(100vw-2rem))] rounded-2xl p-0 shadow-2xl backdrop:bg-navy-950/50">
        {dup && (
          <form
            className="grid gap-4 p-6"
            onSubmit={(e) => {
              e.preventDefault();
              void doDup();
            }}
          >
            <h3 className="text-lg font-semibold text-navy-900">Duplicate “{dup.source.title}”</h3>
            <p className="-mt-2 text-sm text-muted">The copy gets the same stages, questions and XP values. It starts unpublished, without the picture.</p>
            <div>
              <label className={label} htmlFor="dup-title">
                Title of the copy
              </label>
              <input
                id="dup-title"
                className={input}
                value={dup.title}
                maxLength={120}
                onChange={(e) => setDup({ ...dup, title: e.target.value, id: slugify(e.target.value) || dup.id })}
              />
            </div>
            <div>
              <label className={label} htmlFor="dup-id">
                Address
              </label>
              <div className="flex items-center gap-1 text-sm text-muted">
                /games/
                <input id="dup-id" className={`${input} font-mono`} value={dup.id} maxLength={40} onChange={(e) => setDup({ ...dup, id: e.target.value.toLowerCase() })} />
              </div>
              <p className="mt-1 text-xs text-muted">Small letters, numbers and dashes. It cannot change later.</p>
            </div>
            {dupError && <p className="text-sm text-crimson-700">{dupError}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" className={btn.secondary} onClick={() => dialog.current?.close()}>
                Cancel
              </button>
              <button type="submit" className={btn.primary} disabled={busy === "dup"}>
                {busy === "dup" && <Spinner />} Duplicate
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
