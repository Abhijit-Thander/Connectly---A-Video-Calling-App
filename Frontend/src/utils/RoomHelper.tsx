import { useEffect, useState } from "react";

const AVATAR_COLORS = [
  "#1a73e8",
  "#a142f4",
  "#e8710a",
  "#188038",
  "#d93025",
  "#12b5cb",
];

export const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

export const colorFor = (name: string) => {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
};

/** Polls a stream so tiles react when tracks are muted / ended. */
export const useStreamStatus = (stream: MediaStream | null | undefined) => {
  const read = () => ({
    hasVideo: !!stream
      ?.getVideoTracks()
      .some((t) => t.readyState === "live" && t.enabled && !t.muted),
    hasAudio: !!stream
      ?.getAudioTracks()
      .some((t) => t.readyState === "live" && t.enabled && !t.muted),
  });
  const [status, setStatus] = useState(read);

  useEffect(() => {
    setStatus(read());
    const id = setInterval(() => setStatus(read()), 500);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stream]);

  return status;
};

/** True while the stream's audio is above a small threshold. */
export const useSpeaking = (
  stream: MediaStream | null | undefined,
  enabled: boolean,
) => {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!stream || !enabled || stream.getAudioTracks().length === 0) {
      setSpeaking(false);
      return;
    }
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctx();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    let holdUntil = 0;

    const id = setInterval(() => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (const v of data) {
        const n = (v - 128) / 128;
        sum += n * n;
      }
      const now = Date.now();
      if (Math.sqrt(sum / data.length) > 0.04) holdUntil = now + 400;
      setSpeaking(now < holdUntil);
    }, 120);

    return () => {
      clearInterval(id);
      ctx.close().catch(() => undefined);
    };
  }, [stream, enabled]);

  return speaking;
};
