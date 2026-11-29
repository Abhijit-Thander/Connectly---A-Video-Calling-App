import { useEffect, useRef } from "react";
import { RiMicOffFill } from "react-icons/ri";
import type { TileProps } from "../types/lobbyTypes";
import { colorFor, initialsOf, useSpeaking, useStreamStatus } from "../utils/RoomHelper";

export const ParticipantTile: React.FC<TileProps> = ({
  stream,
  name,
  isSelf = false,
  micOff,
  camOff,
  handRaised = false,
  reaction = null,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const status = useStreamStatus(stream);

  const noMic = isSelf ? !!micOff || !status.hasAudio : !status.hasAudio;
  const noCam = isSelf ? !!camOff || !status.hasVideo : !status.hasVideo;
  const speaking = useSpeaking(stream, !noMic);

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = stream ?? null;
  }, [stream]);

  return (
    <div
      className={`relative aspect-video min-h-0 overflow-hidden rounded-2xl bg-[#3c4043] transition-shadow duration-200 ${
        speaking
          ? "ring-2 ring-[#8ab4f8] shadow-[0_0_22px_4px_rgba(138,180,248,0.55)]"
          : "ring-1 ring-white/5"
      }`}
    >
      {/* Video stays mounted so remote audio keeps playing when the camera is off */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={isSelf}
        className={`h-full w-full object-cover ${isSelf ? "-scale-x-100" : ""} ${
          noCam ? "invisible" : ""
        }`}
      />

      {noCam && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            className="flex h-20 w-20 items-center justify-center rounded-full text-3xl font-medium text-white sm:h-24 sm:w-24"
            style={{ backgroundColor: colorFor(name) }}
          >
            {initialsOf(name)}
          </span>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/60 to-transparent" />

      {handRaised && (
        <span
          className="absolute left-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#f9ab00] text-lg shadow"
          aria-label={`${name} raised a hand`}
          title="Hand raised"
        >
          ✋
        </span>
      )}

      {reaction && (
        <span
          className="absolute right-3 top-3 text-4xl drop-shadow"
          aria-hidden
        >
          {reaction}
        </span>
      )}

      <span className="absolute bottom-3 left-3 max-w-[70%] truncate text-sm font-medium text-white drop-shadow">
        {name}
        {isSelf ? " (You)" : ""}
      </span>

      {noMic && (
        <span
          className="absolute bottom-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-black/55 text-sm text-white"
          aria-label={`${name} is muted`}
          title="Muted"
        >
          <RiMicOffFill />
        </span>
      )}
    </div>
  );
};
