import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  RiArrowDownSLine,
  RiCameraLine,
  RiCheckLine,
  RiFileCopyLine,
  RiMicLine,
  RiMicOffLine,
  RiVideoOffLine,
  RiVideoOnLine,
  RiVolumeUpLine,
} from "react-icons/ri";

import type { Devices, JoinOptions, LobbyProps } from "../types/lobbyTypes";
import { useNavigate, useParams } from "react-router";

const participantText = (n: number) => {
  if (n <= 0) return "No one else is here";
  if (n === 1) return "1 person is in this meeting";
  return `${n} people are in this meeting`;
};

/* ---------- small pieces ---------- */

const RoundToggle: React.FC<{
  on: boolean;
  onClick: () => void;
  labelOn: string;
  labelOff: string;
  iconOn: React.ReactNode;
  iconOff: React.ReactNode;
}> = ({ on, onClick, labelOn, labelOff, iconOn, iconOff }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={!on}
    aria-label={on ? labelOn : labelOff}
    title={on ? labelOn : labelOff}
    className={`flex h-12 w-12 items-center justify-center rounded-full border text-2xl text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
      on
        ? "border-white/60 bg-white/10 hover:bg-white/25"
        : "border-red-600 bg-red-600 hover:bg-red-700"
    }`}
  >
    {on ? iconOn : iconOff}
  </button>
);

const LevelMeter: React.FC<{ level: number; active: boolean }> = ({
  level,
  active,
}) => {
  const bars = [0.08, 0.2, 0.35, 0.5, 0.7];
  return (
    <div
      className="flex h-6 items-end gap-0.5"
      role="img"
      aria-label={active ? "Microphone level" : "Microphone is off"}
    >
      {bars.map((threshold, i) => (
        <span
          key={i}
          style={{ height: `${40 + i * 15}%` }}
          className={`w-1 rounded-full transition-colors duration-75 ${
            active && level > threshold ? "bg-green-400" : "bg-white/30"
          }`}
        />
      ))}
    </div>
  );
};

const DeviceSelect: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  options: MediaDeviceInfo[];
  fallback: string;
  onChange: (id: string) => void;
}> = ({ icon, label, value, options, fallback, onChange }) => (
  <label className="relative block">
    <span className="sr-only">{label}</span>
    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-gray-500">
      {icon}
    </span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={options.length === 0}
      className="w-full appearance-none truncate rounded-full border border-gray-300 bg-white py-2.5 pl-10 pr-9 text-sm text-gray-800 outline-none transition hover:border-gray-400 focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/20 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
    >
      {options.length === 0 && <option value="">{fallback}</option>}
      {options.map((d, i) => (
        <option key={d.deviceId || i} value={d.deviceId}>
          {d.label || `${label} ${i + 1}`}
        </option>
      ))}
    </select>
    <RiArrowDownSLine className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-lg text-gray-500" />
  </label>
);

/* ---------- main screen ---------- */

const Lobby: React.FC<LobbyProps> = ({ participantCount = 0, onJoin }) => {
  // const { socket } = useSocket();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState("");
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [level, setLevel] = useState(0);
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");

  const { roomId } = useParams();
  const navigate = useNavigate();

  const [devices, setDevices] = useState<Devices>({
    mics: [],
    speakers: [],
    cams: [],
  });
  const [micId, setMicId] = useState("");
  const [speakerId, setSpeakerId] = useState("");
  const [camId, setCamId] = useState("");

  const micOnRef = useRef(micOn);
  const camOnRef = useRef(camOn);
  micOnRef.current = micOn;
  camOnRef.current = camOn;

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const refreshDevices = useCallback(async () => {
    const all = await navigator.mediaDevices.enumerateDevices();
    setDevices({
      mics: all.filter((d) => d.kind === "audioinput"),
      speakers: all.filter((d) => d.kind === "audiooutput"),
      cams: all.filter((d) => d.kind === "videoinput"),
    });
  }, []);

  /* Get camera + mic. Re-runs when the user picks another device. */
  useEffect(() => {
    let cancelled = false;

    const current = streamRef.current;
    const sameMic =
      !!current &&
      (!micId || current.getAudioTracks()[0]?.getSettings().deviceId === micId);
    const sameCam =
      !!current &&
      (!camId || current.getVideoTracks()[0]?.getSettings().deviceId === camId);
    if (current && sameMic && sameCam) return;

    (async () => {
      try {
        const next = await navigator.mediaDevices.getUserMedia({
          audio: micId ? { deviceId: { exact: micId } } : true,
          video: camId ? { deviceId: { exact: camId } } : true,
        });
        if (cancelled) {
          next.getTracks().forEach((t) => t.stop());
          return;
        }
        stopStream();
        next.getAudioTracks().forEach((t) => (t.enabled = micOnRef.current));
        next.getVideoTracks().forEach((t) => (t.enabled = camOnRef.current));
        streamRef.current = next;
        setStream(next);
        setError("");

        await refreshDevices();
        if (!micId)
          setMicId(next.getAudioTracks()[0]?.getSettings().deviceId ?? "");
        if (!camId)
          setCamId(next.getVideoTracks()[0]?.getSettings().deviceId ?? "");
      } catch (err) {
        if (cancelled) return;
        const denied =
          err instanceof DOMException && err.name === "NotAllowedError";
        setError(
          denied
            ? "Camera and microphone access is blocked. Allow it in your browser's site settings, then reload."
            : "Couldn't start your camera or microphone. Check that no other app is using them.",
        );
        refreshDevices().catch(() => undefined);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [micId, camId, refreshDevices]);

  useEffect(() => () => stopStream(), []);

  /* Show the stream in the <video> */
  // useEffect(() => {
  //   if (videoRef.current) videoRef.current.srcObject = stream;
  //   socket.on("room-created", (roomId: string) => {
  //     console.log("Room created:", roomId);

  //     setRoomId(roomId);
  //   });

  //   return () => {
  //     socket.off("room-created");
  //   };
  // }, [stream, socket]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  /* Speaker choice (Chrome / Edge only; others keep the default output) */
  useEffect(() => {
    const el = videoRef.current as
      | (HTMLVideoElement & { setSinkId?: (id: string) => Promise<void> })
      | null;
    if (el?.setSinkId && speakerId)
      el.setSinkId(speakerId).catch(() => undefined);
  }, [speakerId]);

  /* Apply toggles to the live tracks */
  useEffect(() => {
    stream?.getAudioTracks().forEach((t) => (t.enabled = micOn));
  }, [micOn, stream]);
  useEffect(() => {
    stream?.getVideoTracks().forEach((t) => (t.enabled = camOn));
  }, [camOn, stream]);

  /* Mic level meter */
  useEffect(() => {
    if (!stream || stream.getAudioTracks().length === 0) return;
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctx();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    let raf = 0;

    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (const v of data) {
        const n = (v - 128) / 128;
        sum += n * n;
      }
      setLevel(Math.min(1, Math.sqrt(sum / data.length) * 4));
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ctx.close().catch(() => undefined);
    };
  }, [stream]);

  /* Plug / unplug devices while on this screen */
  useEffect(() => {
    const md = navigator.mediaDevices;
    md.addEventListener("devicechange", refreshDevices);
    return () => md.removeEventListener("devicechange", refreshDevices);
  }, [refreshDevices]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomId ?? "");
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard can be blocked; ignore */
    }
  };

  const options = (): JoinOptions => ({
    name: name.trim(),
    micOn,
    camOn,
    micId,
    speakerId,
    camId,
  });

  const canJoin = name.trim().length > 0;

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!canJoin || !roomId) return;
    onJoin?.(options());
    navigate(`/meeting/${roomId}`);
  };

  const initial = name.trim().charAt(0).toUpperCase();
  const showVideo = camOn && !!stream && !error;

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Top bar: meeting code */}
      <header className="border-b border-gray-200">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div>
            <p className="text-xs text-gray-500">Meeting code</p>
            {/* <p className="font-mono text-base font-medium tracking-wide">
              {roomId || "Creating meeting..."}
            </p> */}
            <p className="font-mono text-base font-medium tracking-wide">
              {roomId || "Invalid meeting ID"}
            </p>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-[#1A73E8] transition hover:bg-[#1A73E8]/10 focus-visible:outline-2 focus-visible:outline-[#1A73E8]"
          >
            {copied ? <RiCheckLine /> : <RiFileCopyLine />}
            {copied ? "Copied" : "Copy code"}
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-16 lg:py-14">
        {/* Left: preview + devices */}
        <section className="flex flex-col gap-5">
          <div className="relative aspect-video overflow-hidden rounded-3xl bg-gray-900">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full -scale-x-100 object-cover ${
                showVideo ? "" : "invisible"
              }`}
            />

            {!showVideo && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center text-white">
                {error ? (
                  <p className="max-w-sm text-sm text-gray-300">{error}</p>
                ) : (
                  <>
                    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-700 text-3xl font-medium">
                      {initial || <RiCameraLine />}
                    </span>
                    <p className="text-sm text-gray-300">
                      {stream ? "Camera is off" : "Starting camera…"}
                    </p>
                  </>
                )}
              </div>
            )}

            {/* dark gradient for control legibility */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-black/75 via-black/30 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 p-4 sm:p-5">
              <RoundToggle
                on={micOn}
                onClick={() => setMicOn((v) => !v)}
                labelOn="Turn off microphone"
                labelOff="Turn on microphone"
                iconOn={<RiMicLine />}
                iconOff={<RiMicOffLine />}
              />
              <RoundToggle
                on={camOn}
                onClick={() => setCamOn((v) => !v)}
                labelOn="Turn off camera"
                labelOff="Turn on camera"
                iconOn={<RiVideoOnLine />}
                iconOff={<RiVideoOffLine />}
              />
            </div>

            <div className="absolute bottom-5 left-5">
              <LevelMeter level={level} active={micOn && !error} />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <DeviceSelect
              icon={<RiMicLine />}
              label="Microphone"
              value={micId}
              options={devices.mics}
              fallback="No microphone found"
              onChange={setMicId}
            />
            <DeviceSelect
              icon={<RiVolumeUpLine />}
              label="Speaker"
              value={speakerId}
              options={devices.speakers}
              fallback="System default speaker"
              onChange={setSpeakerId}
            />
            <DeviceSelect
              icon={<RiVideoOnLine />}
              label="Camera"
              value={camId}
              options={devices.cams}
              fallback="No camera found"
              onChange={setCamId}
            />
          </div>
        </section>

        {/* Right: join form */}
        <section className="flex flex-col gap-6 lg:max-w-sm">
          <div>
            <h1 className="text-3xl font-medium tracking-tight">
              Ready to join?
            </h1>
            <p className="mt-2 text-gray-600">
              {participantText(participantCount)}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label
                htmlFor="display-name"
                className="mb-1.5 block text-sm text-gray-700"
              >
                Your name
              </label>
              <input
                id="display-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                autoComplete="name"
                maxLength={50}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/20"
              />
            </div>

            <button
              type="submit"
              disabled={!canJoin}
              className="w-full rounded-full bg-[#1A73E8] px-6 py-3.5 text-base font-medium text-white transition hover:bg-[#1765cc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A73E8] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
            >
              Join now
            </button>

            {/* <button
              type="button"
              onClick={() => canJoin && onPresent?.(options())}
              disabled={!canJoin}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-gray-300 px-6 py-3 text-base font-medium text-[#1A73E8] transition hover:bg-[#1A73E8]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A73E8] disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-transparent"
            >
              <RiComputerLine className="text-xl" />
              Present
            </button> */}

            {!canJoin && (
              <p className="text-sm text-gray-500">Enter your name to join.</p>
            )}
          </form>
        </section>
      </main>
    </div>
  );
};

export default Lobby;
