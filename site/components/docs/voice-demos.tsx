"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button, Chip, SegmentedSelect } from "yunui";
import { ChatComposer } from "yunui/chat";
import { AgentOrb, audioLevel, bell, CallControls, callState, CameraPreview, crystal, lit, LiveCallShell, LiveCaptions, orbStates, type AgentOrbHandle, type AudioLevelReader, type LiveCaption, type OrbMoment, type OrbMove, type OrbMoveName, type OrbState } from "yunui/voice";

/** Loudness like that of speech, for a page that has no microphone: syllables in phrases, with breaths. */
const speech = () => {
  const t = performance.now() / 1000;
  const phrase = Math.max(0, Math.min(1, Math.sin(t * 0.9) * 1.4 + 0.9));
  return phrase * (0.18 + 0.82 * Math.abs(Math.sin(t * 6.3 + Math.sin(t * 2.1) * 1.6)) ** 0.8) * (0.65 + 0.35 * Math.sin(t * 1.7 + 2));
};
const STATES = Object.keys(orbStates) as OrbState[];
const MOMENTS: OrbMoment[] = ["insight", "done", "noticed", "interrupted", "refused", "arrived"];

export function AgentOrbDemo() {
  const [state, setState] = useState<OrbState>("thinking");
  const [tone, setTone] = useState<"prism" | "ink" | "brand">("prism");
  const orb = useRef<AgentOrbHandle>(null);
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <AgentOrb ref={orb} state={state} level={speech} tone={tone} size={240} hold={5} />
      <div className="flex max-w-xl flex-wrap justify-center gap-1.5">{STATES.map((each) => <Chip key={each} pressed={state === each} onClick={() => setState(each)}>{each}</Chip>)}</div>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {MOMENTS.map((each) => <Button key={each} size="xs" variant="ghost" onClick={() => orb.current?.moment(each)}>{each}</Button>)}
        <SegmentedSelect value={tone} onChange={setTone} options={[{ value: "prism", label: "Prism" }, { value: "ink", label: "Ink" }, { value: "brand", label: "Brand" }]} />
      </div>
    </div>
  );
}

export function AgentOrbMovesDemo() {
  return (
    <div className="flex w-full flex-col gap-6">
      {STATES.map((state) => (
        <section key={state}>
          <div className="row-heading pb-2 text-2xs font-semibold text-muted-foreground">{state}</div>
          <div className="flex flex-wrap gap-x-5 gap-y-3">
            {orbStates[state].map((move: OrbMoveName) => (
              <figure key={move} className="m-0 flex flex-col items-center gap-1.5">
                <AgentOrb state={state} move={move} level={speech} size={104} />
                <figcaption className="text-2xs text-muted-foreground">{move}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function AgentOrbSeedsDemo() {
  return <div className="flex flex-wrap justify-center gap-5">{["atlas", "birch", "cobalt", "dune", "ember", "fjord"].map((seed) => <AgentOrb key={seed} seed={seed} state="thinking" move="lattice" size={128} label={seed} />)}</div>;
}

export function AgentOrbSizesDemo() {
  return <div className="flex flex-wrap items-center justify-center gap-7">{[160, 96, 56, 32, 20].map((size) => <AgentOrb key={size} state="working" size={size} />)}</div>;
}

const HEART = [".##.##.", "#######", "#######", ".#####.", "..###..", "...#..."];
const DIGITS: Record<string, string> = { "0": "####.##.##.####", "1": ".#.##..#..#.###", "2": "###..#####..###", "3": "###..####..####", "4": "#.##.####..#..#", "5": "####..###..####", "6": "####..####.####", "7": "###..#..#..#..#", "8": "####.#####.####", "9": "####.####..####", ":": "....#.....#...." };
/** "12:05" as rows of signs. */
const written = (text: string) => Array.from({ length: 5 }, (_, row) => [...text].map((sign) => (DIGITS[sign] ?? "").slice(row * 3, row * 3 + 3).padEnd(3, ".")).join("."));

export function AgentOrbPixelsDemo() {
  const orb = useRef<AgentOrbHandle>(null);
  const [mode, setMode] = useState("draw");
  useEffect(() => {
    const it = orb.current!;
    it.clear();
    if (mode === "heart") return it.show(HEART);
    if (mode === "picture") {
      const picture = new Image();
      picture.src = "/yuhuanstudio-logo.png";
      return it.show(picture, { color: true, scale: 0.95 });
    }
    if (mode === "clock") {
      let away = () => {};
      const tick = () => { away(); const now = new Date(); away = it.show(written(`${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`), { under: 0.4 }); };
      tick();
      const timer = setInterval(tick, 20_000);
      return () => { clearInterval(timer); away(); };
    }
    if (mode === "paint") return it.paint((cell, { t }) => ({ light: 0.5 + 0.5 * Math.sin(cell.column * 0.5 + t * 2) * Math.cos(cell.row * 0.5 - t), color: `oklch(0.75 0.13 ${(cell.column * 9 + t * 40) % 360})` }));
  }, [mode]);
  const draw = (event: React.PointerEvent) => {
    if (mode !== "draw" || (event.type === "pointermove" && !event.buttons)) return;
    const cell = orb.current?.cellFrom(event.clientX, event.clientY);
    if (cell) orb.current!.set(cell.column, cell.row, { light: 1, color: event.shiftKey ? "tomato" : undefined });
  };
  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div onPointerDown={draw} onPointerMove={draw} className="touch-none"><AgentOrb ref={orb} state="idle" across={31} size={260} label="An orb to draw on" /></div>
      <SegmentedSelect value={mode} onChange={setMode} options={[{ value: "draw", label: "Draw on it" }, { value: "heart", label: "Rows" }, { value: "clock", label: "Clock" }, { value: "picture", label: "Picture" }, { value: "paint", label: "Function" }]} />
    </div>
  );
}

const pulse: OrbMove = (cell, frame) => 0.05 + 0.9 * bell(cell.d - (frame.t * 0.35) % 1.2, 0.12) * lit(crystal(cell, frame, 9, 0.4), 1.6);

export function AgentOrbCustomDemo() {
  return <AgentOrb state="working" moves={{ working: [pulse, "crystal"] }} hold={6} size={200} />;
}

type Step = { state: OrbState; ms?: number; say?: string; note?: string; moment?: OrbMoment };
const TALK: Step[] = [
  { state: "listening", ms: 2400 },
  { state: "hearing", say: "Why was yesterday's deployment slow? Fix it if you can." },
  { state: "thinking", ms: 3600 },
  { state: "searching", ms: 3400, note: "Reading yesterday's log" },
  { state: "speaking", say: "Found it. The run at three took four minutes more, all of it spent on downloading browsers.", moment: "insight" },
  { state: "asking", ms: 4200, note: "Keep them in the image?" },
  { state: "hearing", say: "Yes, do that." },
  { state: "working", ms: 5600, note: "Changing the image" },
  { state: "speaking", say: "Done. It takes twelve minutes now.", moment: "done" },
  { state: "idle", ms: 6000 },
];

/** A scripted conversation: no request is sent. With "Use my microphone" the orb hears for itself. */
function useScript(playing: boolean, orb: React.RefObject<AgentOrbHandle | null>) {
  const [now, setNow] = useState<{ state: OrbState; note?: string }>({ state: "connecting" });
  const [captions, setCaptions] = useState<LiveCaption[]>([]);
  const cut = useRef<() => void>(() => {});
  useEffect(() => {
    if (!playing) return;
    let on = true;
    let timer: ReturnType<typeof setTimeout>;
    const wait = (ms: number) => new Promise<boolean>((done) => { timer = setTimeout(() => done(false), ms); cut.current = () => { clearTimeout(timer); done(true); }; });
    void (async () => {
      setNow({ state: "connecting" });
      setCaptions([]);
      await wait(2800);
      for (let n = 0; on; n += 1) {
        const step = TALK[n % TALK.length]!;
        if (step.moment) orb.current?.moment(step.moment);
        setNow({ state: step.state, note: step.note });
        if (step.state === "idle") setCaptions([]);
        if (!step.say) { await wait(step.ms ?? 1000); continue; }
        const id = `${n}`;
        const from = step.state === "hearing" ? "user" as const : "agent" as const;
        const words = step.say.split(" ");
        let stopped = false;
        for (let i = 1; on && i <= words.length && !stopped; i += 1) {
          const text = words.slice(0, i).join(" ");
          setCaptions((all) => [...all.filter((each) => each.id !== id), { id, from, text, live: true }]);
          stopped = (await wait(210)) && from === "agent";
        }
        if (!on) return;
        setCaptions((all) => all.map((each) => (each.id === id ? { ...each, live: false, interrupted: stopped } : each)));
        orb.current?.moment(stopped ? "interrupted" : from === "user" ? "noticed" : "arrived");
        if (stopped) setNow({ state: "listening" });
        await wait(stopped ? 1800 : 700);
      }
    })();
    return () => { on = false; clearTimeout(timer); };
  }, [playing, orb]);
  return { ...now, captions, interrupt: () => cut.current() };
}

export function LiveCallDemo() {
  const orb = useRef<AgentOrbHandle>(null);
  const [open, setOpen] = useState(true);
  const [mic, setMic] = useState(true);
  const [camera, setCamera] = useState(false);
  const [words, setWords] = useState(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [refused, setRefused] = useState<string>();
  const call = useScript(open, orb);
  // known only in the browser: the server draws the button as it is where a camera can be asked for
  const [canFilm, setCanFilm] = useState(true);
  useEffect(() => setCanFilm(!!navigator.mediaDevices?.getUserMedia), []);
  useEffect(() => {
    if (!camera) return;
    let gone = false;
    let got: MediaStream | undefined;
    setRefused(undefined);
    Promise.resolve(navigator.mediaDevices?.getUserMedia({ video: true }) ?? Promise.reject(new Error())).then((next) => { got = next; if (gone) next.getTracks().forEach((track) => track.stop()); else setStream(next); }, () => setRefused("The camera could not be opened"));
    return () => { gone = true; got?.getTracks().forEach((track) => track.stop()); setStream(null); };
  }, [camera]);
  const state = !open ? "ended" : !mic && (call.state === "listening" || call.state === "hearing" || call.state === "idle") ? "muted" : call.state;
  return (
    <div className="h-[38rem] w-full overflow-hidden rounded-2xl border border-border">
      <LiveCallShell
        header="Live conversation · scripted, no request is sent"
        orb={(small) => <AgentOrb ref={orb} state={state} level={speech} size={small ? 84 : "min(16rem, 58cqw, 40cqh)"} onPress={() => (open ? call.interrupt() : setOpen(true))} label={open ? undefined : "Start again"} />}
        status={call.note && open ? call.note : ({ ended: "Ended", hearing: "Hearing you", listening: "Listening" } as Partial<Record<OrbState, string>>)[state] ?? `${state[0]!.toUpperCase()}${state.slice(1)}`}
        captions={words ? <LiveCaptions captions={open ? call.captions : []} /> : undefined}
        picture={camera ? <CameraPreview stream={stream} mirrored error={refused} /> : undefined}
        controls={<CallControls microphone={{ on: mic, onChange: setMic }} camera={{ on: camera, onChange: setCamera, disabledReason: canFilm ? undefined : "This page is not open over https" }} captions={{ on: words, onChange: setWords }} onHangUp={() => setOpen(false)} />}
      />
    </div>
  );
}

export function LivePillDemo() {
  return <LiveCallShell variant="pill" orb={<AgentOrb state="speaking" level={speech} size={28} />} header="Atlas" status="4:12" controls={<CallControls microphone={{ on: true, onChange: () => {} }} onHangUp={() => {}} className="gap-1!" />} />;
}

export function AgentOrbMicrophoneDemo() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [refused, setRefused] = useState(false);
  const [loud, setLoud] = useState(false);
  const reader = useMemo<AudioLevelReader | null>(() => (stream ? audioLevel(stream) : null), [stream]);
  useEffect(() => {
    if (!reader) return;
    let last = 0;
    const timer = setInterval(() => { if (reader.read() > 0.22) last = Date.now(); setLoud(Date.now() - last < 700); }, 60);
    return () => { clearInterval(timer); reader.stop(); };
  }, [reader]);
  useEffect(() => () => stream?.getTracks().forEach((track) => track.stop()), [stream]);
  const level = useCallback(() => reader?.read() ?? 0, [reader]);
  const start = () => Promise.resolve(navigator.mediaDevices?.getUserMedia({ audio: true }) ?? Promise.reject(new Error())).then(setStream, () => setRefused(true));
  return (
    <div className="flex flex-col items-center gap-5">
      <AgentOrb state={stream ? callState({ userSpeaking: loud }) : "idle"} level={level} size={200} />
      <Button size="sm" variant="outline" onClick={() => (stream ? setStream(null) : void start())}>{stream ? "Stop" : "Use my microphone"}</Button>
      {refused && <p className="m-0 text-xs text-muted-foreground">The microphone could not be opened. It needs https and your permission.</p>}
    </div>
  );
}

export function ComposerCallDemo() {
  const [value, setValue] = useState("");
  const [calls, setCalls] = useState(0);
  return (
    <div className="w-full max-w-md">
      <ChatComposer value={value} onChange={setValue} onSend={() => setValue("")} onCall={() => setCalls((n) => n + 1)} />
      <p className="m-0 mt-2 text-xs text-muted-foreground">{calls ? `Asked for ${calls} times` : "Empty: the round button begins a conversation. Write, and it sends."}</p>
    </div>
  );
}
