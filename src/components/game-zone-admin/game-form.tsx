"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { saveGame, type GameInput } from "@/app/[locale]/admin/game-zone/actions";
import { createClient } from "@/lib/supabase/client";
import { IMAGE_ACCEPT, IMAGE_BUCKET, MAX_IMAGE_BYTES, courseImageUrl } from "@/lib/course-page";
import { Card, ErrorBox, Pill, Spinner, btn, input, label, useToast } from "./ui";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

export function GameForm({
  initial,
  isNew,
  units,
  areas,
  base,
  locale,
  stats,
}: {
  initial: GameInput;
  isNew: boolean;
  units: { unit: number; title: string }[];
  areas: { id: string; title: string }[];
  base: string;
  locale: string;
  stats?: { plays: number; questions: number };
}) {
  const router = useRouter();
  const toast = useToast();
  const [g, setG] = useState<GameInput>(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, start] = useTransition();
  const dirty = JSON.stringify(g) !== saved;
  const up = <K extends keyof GameInput>(k: K, v: GameInput[K]) => setG((x) => ({ ...x, [k]: v }));

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const upload = async (file: File) => {
    if (!/^[a-z0-9-]{2,40}$/.test(g.id)) return toast("error", "Choose the game's address first: the picture is stored under it.");
    if (!IMAGE_ACCEPT.split(",").includes(file.type)) return toast("error", "Use a JPG, PNG, WebP or GIF picture.");
    if (file.size > MAX_IMAGE_BYTES) return toast("error", "The picture is too big (5 MB at most).");
    setUploading(true);
    const ext = file.type.split("/")[1].replace("jpeg", "jpg");
    const path = `game-zone/${g.id}/${Date.now()}.${ext}`;
    const { error: e } = await createClient().storage.from(IMAGE_BUCKET).upload(path, file, { contentType: file.type, upsert: false, cacheControl: "31536000" });
    setUploading(false);
    if (e) return toast("error", "The picture could not be uploaded. Try again.");
    up("thumbnail_path", path);
    toast("info", "Picture uploaded. Save to keep it.");
  };

  const save = () => {
    setError(null);
    start(async () => {
      const r = await saveGame(g, isNew);
      if (!r.ok) {
        setError(r.error);
        return;
      }
      setSaved(JSON.stringify(g));
      toast("ok", isNew ? "Game created with 5 stages. Now add questions to its stages." : "Game saved.");
      if (isNew) router.replace(`${base}/games/${r.data.id}`);
      else router.refresh();
    });
  };

  const thumb = courseImageUrl(g.thumbnail_path);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="grid min-w-0 content-start gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`${base}/games`} className={btn.ghost}>
            ← Games
          </Link>
          <h2 className="font-display text-2xl font-semibold text-navy-900">{isNew ? "New game" : g.title || "Edit game"}</h2>
          {dirty && <Pill tone="gold">Unsaved changes</Pill>}
        </div>

        <Card className="grid gap-5">
          <div>
            <label className={label} htmlFor="g-title">
              Title
            </label>
            <input
              id="g-title"
              className={input}
              value={g.title}
              maxLength={120}
              onChange={(e) => {
                up("title", e.target.value);
                if (isNew && !slugTouched) up("id", slugify(e.target.value));
              }}
              placeholder="e.g. Word Race"
            />
          </div>
          <div>
            <label className={label} htmlFor="g-id">
              Address
            </label>
            <div className="flex items-center gap-1 text-sm text-muted">
              <span className="whitespace-nowrap">/games/</span>
              <input
                id="g-id"
                className={`${input} font-mono`}
                value={g.id}
                maxLength={40}
                disabled={!isNew}
                onChange={(e) => {
                  setSlugTouched(true);
                  up("id", e.target.value.toLowerCase());
                }}
              />
            </div>
            <p className="mt-1 text-xs text-muted">
              {isNew ? "Small letters, numbers and dashes. It cannot change later: students' XP records use it." : "The address cannot change: students' XP records use it."}
            </p>
          </div>
          <div>
            <label className={label} htmlFor="g-desc">
              Short description <span className="font-normal text-muted">(on the Game Zone card)</span>
            </label>
            <textarea id="g-desc" className={`${input} min-h-20`} value={g.description} maxLength={2000} onChange={(e) => up("description", e.target.value)} />
          </div>
          <div>
            <label className={label} htmlFor="g-instr">
              Story / instructions <span className="font-normal text-muted">(on the game&apos;s first screen)</span>
            </label>
            <textarea id="g-instr" className={`${input} min-h-28`} value={g.instructions} maxLength={4000} onChange={(e) => up("instructions", e.target.value)} />
          </div>
        </Card>

        <Card className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="g-cat">
              Category
            </label>
            <select id="g-cat" className={input} value={g.category} onChange={(e) => up("category", e.target.value)}>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
            <label className="mt-2 flex cursor-pointer items-start gap-2 text-sm text-navy-900">
              <input type="checkbox" className="mt-0.5 accent-[#2f5bea]" checked={g.category_only === true} onChange={(e) => up("category_only", e.target.checked)} />
              <span>
                Only {areas.find((a) => a.id === g.category)?.title ?? g.category} questions
                <span className="block text-xs text-muted">Questions of other skills cannot be placed in this game, and are never played in it.</span>
              </span>
            </label>
          </div>
          <div>
            <label className={label} htmlFor="g-diff">
              Difficulty
            </label>
            <select id="g-diff" className={input} value={g.difficulty} onChange={(e) => up("difficulty", e.target.value as GameInput["difficulty"])}>
              <option value="mixed">Mixed (students choose)</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
          <div>
            <label className={label} htmlFor="g-pos">
              Order on the Game Zone
            </label>
            <input id="g-pos" type="number" min={0} max={1000} className={`${input} max-w-32`} value={g.position} onChange={(e) => up("position", Number(e.target.value))} />
            <p className="mt-1 text-xs text-muted">Smaller numbers come first.</p>
          </div>
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between">
              <p className={label}>Units in this game</p>
              <span className="flex gap-3 text-xs">
                <button type="button" className="font-semibold text-[#2449c4] hover:underline" onClick={() => up("units", units.map((u) => u.unit))}>
                  All
                </button>
                <button type="button" className="font-semibold text-[#2449c4] hover:underline" onClick={() => up("units", [])}>
                  None
                </button>
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {units.map((u) => {
                const on = g.units.includes(u.unit);
                return (
                  <label key={u.unit} className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2 text-sm ${on ? "border-[#2f5bea] bg-[#eef2ff]" : "border-navy-100"}`}>
                    <input
                      type="checkbox"
                      className="accent-[#2f5bea]"
                      checked={on}
                      onChange={() => up("units", on ? g.units.filter((x) => x !== u.unit) : [...g.units, u.unit])}
                    />
                    <span>
                      <b>{u.unit}.</b> {u.title}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        </Card>

        <div className="z-10 -mx-1 grid gap-3 rounded-2xl border border-navy-100 bg-white/95 p-4 shadow-[0_-8px_24px_-12px_rgba(14,35,96,0.25)] backdrop-blur [@media(min-height:760px)]:sticky [@media(min-height:760px)]:bottom-0">
          {error && <ErrorBox>{error}</ErrorBox>}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={btn.primary} disabled={saving || uploading} onClick={save}>
              {saving && <Spinner />} {isNew ? "Create game" : "Save"}
            </button>
            {!isNew && (
              <>
                <Link href={`${base}/stages?game=${g.id}`} className={btn.secondary}>
                  🗺️ Stages and questions
                </Link>
                <a href={`/${locale}/games/${g.id}`} target="_blank" rel="noopener" className={btn.ghost}>
                  ▶ Preview as a student
                </a>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid content-start gap-5">
        <Card>
          <p className={label}>Picture</p>
          <div className="relative aspect-video overflow-hidden rounded-xl bg-[radial-gradient(400px_200px_at_85%_0%,rgba(47,107,255,0.5),transparent),linear-gradient(135deg,#112c73,#0a1a47)]">
            {thumb ? (
              // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded picture of any size, served by storage
              <img src={thumb} alt="" className="h-full w-full object-cover" />
            ) : (
              <div aria-hidden className="flex h-full items-center justify-center text-5xl">
                🎮
              </div>
            )}
            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-navy-950/50 text-white">
                <Spinner />
              </div>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className={`${btn.secondary} cursor-pointer`}>
              {g.thumbnail_path ? "Change picture" : "Upload a picture"}
              <input
                type="file"
                accept={IMAGE_ACCEPT}
                className="sr-only"
                disabled={uploading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) void upload(f);
                }}
              />
            </label>
            {g.thumbnail_path && (
              <button type="button" className={btn.ghost} onClick={() => up("thumbnail_path", null)}>
                Remove
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-muted">JPG, PNG, WebP or GIF, 5 MB at most. A wide picture (16:9) looks best.</p>
        </Card>

        <Card className="grid gap-4">
          <p className={label}>Visibility</p>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 accent-[#2f5bea]" checked={g.is_published} onChange={(e) => up("is_published", e.target.checked)} />
            <span>
              <b className="text-navy-900">Published</b>
              <span className="block text-muted">Students can see it on the Game Zone.</span>
            </span>
          </label>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" className="mt-0.5 accent-[#2f5bea]" checked={g.is_active} onChange={(e) => up("is_active", e.target.checked)} />
            <span>
              <b className="text-navy-900">Switched on</b>
              <span className="block text-muted">Switch off to close it for a while without unpublishing it.</span>
            </span>
          </label>
          {isNew && <p className="rounded-lg bg-navy-50 px-3 py-2 text-xs text-navy-800">A new game has no questions yet. Leave it unpublished, add questions to its stages, preview it, then publish.</p>}
          {stats && (
            <p className="text-xs text-muted">
              {stats.questions} question placements · played {stats.plays} time{stats.plays === 1 ? "" : "s"}
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
