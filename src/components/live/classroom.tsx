"use client";

import { useEffect, useRef, useState } from "react";
import { useBoard, Whiteboard, type BoardStrings } from "./whiteboard";

type Strings = BoardStrings & {
  board: string;
  video: string;
  record: string;
  stopRecord: string;
  recording: string;
  recordHint: string;
  recordUnsupported: string;
  recordSaved: string;
  leaveWarn: string;
  tips: string;
};

/**
 * The classroom: the video call (Daily Prebuilt in a frame: cameras, mics, chat,
 * screen sharing, hand raising, mute/remove for the teacher) and the whiteboard.
 * When the board is shown, it takes the big space and the call moves beside it
 * (under it on phones).
 */
export function Classroom({ liveId, src, teacher, title, strings }: { liveId: string; src: string; teacher: boolean; title: string; strings: Strings }) {
  const { board, actions } = useBoard(liveId, teacher);
  // The teacher can open their board privately (to prepare) before showing it.
  const [teacherBoard, setTeacherBoard] = useState(false);
  const showBoard = teacher ? teacherBoard || board.open : board.open;
  // Phones: which one is big when the board is on.
  const [phoneTab, setPhoneTab] = useState<"board" | "video">("board");

  return (
    <div className="classroom mx-auto flex max-w-[110rem] flex-col gap-2 px-2 pb-3 sm:px-4">
      <div className="flex flex-wrap items-center gap-2">
        {teacher && (
          <button
            type="button"
            onClick={() => setTeacherBoard((v) => !v)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${showBoard ? "bg-gold-400 text-navy-900" : "bg-white/10 hover:bg-white/20"}`}
          >
            🧑‍🏫 {strings.board}
          </button>
        )}
        {showBoard && (
          <div className="flex rounded-full bg-white/10 p-0.5 lg:hidden">
            {(["board", "video"] as const).map((k) => (
              <button key={k} type="button" onClick={() => setPhoneTab(k)} className={`rounded-full px-3 py-1 text-xs font-semibold ${phoneTab === k ? "bg-white text-navy-900" : "text-white/80"}`}>
                {k === "board" ? `🧑‍🏫 ${strings.board}` : `📹 ${strings.video}`}
              </button>
            ))}
          </div>
        )}
        {teacher && <Recorder title={title} strings={strings} />}
        {!teacher && <p className="text-xs text-white/60">{strings.tips}</p>}
      </div>

      <div className={`grid min-h-0 gap-3 ${showBoard ? "lg:grid-cols-[minmax(0,1fr)_26rem]" : ""}`}>
        {showBoard && (
          <div className={`${phoneTab === "board" ? "" : "hidden"} min-h-0 lg:block`}>
            <Whiteboard board={board} actions={actions} teacher={teacher} strings={strings} />
          </div>
        )}
        {/* The call stays mounted when the board opens, so nobody is cut off. */}
        <div
          className={`${showBoard && phoneTab === "board" ? "h-[38dvh]" : "h-[calc(100dvh-9rem)]"} ${showBoard ? "lg:h-[calc(100dvh-9rem)]" : ""} min-h-[18rem] overflow-hidden rounded-2xl bg-black shadow-lg`}
        >
          <iframe
            src={src}
            title={title}
            className="h-full w-full"
            allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Teacher: record the lesson for free in the browser (Chrome / Edge on a
 * computer). The teacher picks "This tab", so the recording shows the call and
 * the board as on screen, with the students' voices (tab sound) and the
 * teacher's microphone mixed in. The file downloads when recording stops.
 */
function Recorder({ title, strings }: { title: string; strings: Strings }) {
  const [state, setState] = useState<"idle" | "on" | "saved" | "unsupported">("idle");
  const [secs, setSecs] = useState(0);
  const rec = useRef<{ recorder: MediaRecorder; streams: MediaStream[]; ctx: AudioContext; chunks: Blob[]; type: string } | null>(null);

  useEffect(() => {
    if (state !== "on") return;
    const started = Date.now();
    const timer = setInterval(() => setSecs(Math.floor((Date.now() - started) / 1000)), 1000);
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = strings.leaveWarn;
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      clearInterval(timer);
      window.removeEventListener("beforeunload", warn);
    };
  }, [state, strings.leaveWarn]);

  const start = async () => {
    if (!navigator.mediaDevices?.getDisplayMedia || typeof MediaRecorder === "undefined") {
      setState("unsupported");
      return;
    }
    let display: MediaStream;
    try {
      display = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 24 },
        audio: true,
        // Chrome: offer this tab first and keep the tab's own sound.
        preferCurrentTab: true,
        selfBrowserSurface: "include",
        systemAudio: "include",
      } as DisplayMediaStreamOptions);
    } catch {
      return;
    }
    const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).catch(() => null);
    const ctx = new AudioContext();
    const mix = ctx.createMediaStreamDestination();
    for (const s of [display, mic]) if (s && s.getAudioTracks().length) ctx.createMediaStreamSource(s).connect(mix);
    const stream = new MediaStream([...display.getVideoTracks(), ...mix.stream.getAudioTracks()]);
    const type =
      ["video/mp4;codecs=avc1,mp4a.40.2", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
    const recorder = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 1_500_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    recorder.onstop = () => finish();
    // The browser's own "Stop sharing" button ends the recording too.
    display.getVideoTracks()[0]?.addEventListener("ended", () => recorder.state !== "inactive" && recorder.stop());
    rec.current = { recorder, streams: [display, ...(mic ? [mic] : [])], ctx, chunks, type: type || "video/webm" };
    recorder.start(10_000);
    setSecs(0);
    setState("on");
  };

  const finish = () => {
    const r = rec.current;
    if (!r) return;
    rec.current = null;
    r.streams.forEach((s) => s.getTracks().forEach((t) => t.stop()));
    r.ctx.close().catch(() => {});
    const ext = r.type.startsWith("video/mp4") ? "mp4" : "webm";
    const blob = new Blob(r.chunks, { type: r.type.split(";")[0] });
    const a = document.createElement("a");
    const day = new Date().toISOString().slice(0, 10);
    a.href = URL.createObjectURL(blob);
    a.download = `live-${day}-${title.replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 40)}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    setState("saved");
  };

  const stop = () => rec.current?.recorder.state !== "inactive" && rec.current?.recorder.stop();
  const mmss = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

  return (
    <div className="classroom-recorder flex flex-wrap items-center gap-2">
      {state === "on" ? (
        <button type="button" onClick={stop} className="rounded-full bg-crimson-600 px-4 py-1.5 text-sm font-semibold hover:bg-crimson-700">
          <span className="me-1 inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-white" /> {strings.stopRecord} <span dir="ltr">{mmss}</span>
        </button>
      ) : (
        <button type="button" onClick={start} title={strings.recordHint} className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold hover:bg-white/20">
          ⏺ {strings.record}
        </button>
      )}
      {state === "idle" && <span className="hidden text-xs text-white/55 xl:inline">{strings.recordHint}</span>}
      {state === "saved" && <span className="text-xs text-teal-300">{strings.recordSaved}</span>}
      {state === "unsupported" && <span className="text-xs text-gold-300">{strings.recordUnsupported}</span>}
    </div>
  );
}
