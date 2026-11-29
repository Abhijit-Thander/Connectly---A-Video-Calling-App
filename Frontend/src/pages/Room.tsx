import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  RiChat3Line,
  RiComputerLine,
  RiEmotionLine,
  RiGroupLine,
  RiMicLine,
  RiMicOffFill,
  RiMoreFill,
  RiPhoneFill,
  RiVideoOffLine,
  RiVideoOnLine,
} from "react-icons/ri";
import { useSocket } from "../context/SocketContext";
import { useClock } from "../utils/formatDate";
import { ParticipantTile } from "../components/ParticipantTile";

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const nameOf = (obj: unknown, fallback: string) => {
  const n = (obj as { name?: string } | null | undefined)?.name;
  return n && n.trim() ? n : fallback;
};

/* ------------------------------------------------------------------ */
/* participant tile                                                    */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* control bar pieces                                                  */
/* ------------------------------------------------------------------ */

const CircleButton: React.FC<{
  label: string;
  onClick?: () => void;
  variant?: "default" | "danger" | "active";
  children: React.ReactNode;
}> = ({ label, onClick, variant = "default", children }) => {
  const styles = {
    default: "bg-[#3c4043] text-white hover:bg-[#4a4d51]",
    danger: "bg-[#ea4335] text-white hover:bg-[#d33b2e]",
    active: "bg-[#8ab4f8] text-[#202124] hover:bg-[#9bbff9]",
  }[variant];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8ab4f8] ${styles}`}
    >
      {children}
    </button>
  );
};

const BadgeButton: React.FC<{
  label: string;
  count: number;
  children: React.ReactNode;
}> = ({ label, count, children }) => (
  <button
    type="button"
    aria-label={count > 0 ? `${label}, ${count}` : label}
    title={label}
    className="relative flex h-12 w-12 items-center justify-center rounded-full text-xl text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#8ab4f8]"
  >
    {children}
    {count > 0 && (
      <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#8ab4f8] px-1 text-xs font-medium text-[#202124]">
        {count > 99 ? "99+" : count}
      </span>
    )}
  </button>
);

const REACTIONS = ["👍", "👏", "😂", "❤️", "🎉", "😮"];

/* ------------------------------------------------------------------ */
/* room                                                                */
/* ------------------------------------------------------------------ */

const Room: React.FC = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { socket, user, stream, peers } = useSocket();
  const time = useClock();

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [presenting, setPresenting] = useState(false);
  const [handUp, setHandUp] = useState(false);
  const [hands, setHands] = useState<Record<string, boolean>>({});
  const [reactionOpen, setReactionOpen] = useState(false);
  const [myReaction, setMyReaction] = useState<string | null>(null);
  const [unreadChat] = useState(0); // TODO: drive from your chat state

  // Tell the server we joined (your original logic)
  useEffect(() => {
    if (user) socket.emit("joined-room", { roomId, peerId: user._id });
  }, [roomId, user, socket, stream]);

  // Other people's raised hands. Event name is a placeholder: match your server.
  useEffect(() => {
    const onHand = ({ peerId, raised }: { peerId: string; raised: boolean }) =>
      setHands((h) => ({ ...h, [peerId]: raised }));
    socket.on("hand-toggled", onHand);
    return () => {
      socket.off("hand-toggled", onHand);
    };
  }, [socket]);

  // Reaction disappears after 3s
  useEffect(() => {
    if (!myReaction) return;
    const id = setTimeout(() => setMyReaction(null), 3000);
    return () => clearTimeout(id);
  }, [myReaction]);

  if (!roomId) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#202124] text-gray-300">
        Loading room…
      </div>
    );
  }

  const peerIds = Object.keys(peers);
  const total = peerIds.length + 1;

  const gridCols =
    total <= 1
      ? "grid-cols-1 max-w-3xl"
      : total <= 4
        ? "grid-cols-1 sm:grid-cols-2 max-w-5xl"
        : total <= 6
          ? "grid-cols-2 lg:grid-cols-3 max-w-6xl"
          : "grid-cols-2 lg:grid-cols-4 max-w-7xl";

  const toggleMic = () => {
    const next = !micOn;
    stream
      ?.getAudioTracks()
      .forEach((t: MediaStreamTrack) => (t.enabled = next));
    setMicOn(next);
  };

  const toggleCam = () => {
    const next = !camOn;
    stream
      ?.getVideoTracks()
      .forEach((t: MediaStreamTrack) => (t.enabled = next));
    setCamOn(next);
  };

  const toggleHand = () => {
    const next = !handUp;
    setHandUp(next);
    if (user)
      socket.emit("toggle-hand", { roomId, peerId: user._id, raised: next });
  };

  const leave = () => {
    stream?.getTracks().forEach((t: MediaStreamTrack) => t.stop());
    socket.emit("leave-room", { roomId, peerId: user?._id }); // match your server event
    navigate("/");
  };

  return (
    <div className="flex h-screen flex-col bg-[#202124] text-white">
      {/* Participant grid */}
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-3 sm:p-4">
        <div className={`grid w-full gap-3 ${gridCols}`}>
          <ParticipantTile
            isSelf
            stream={stream}
            name={nameOf(user, "You")}
            micOff={!micOn}
            camOff={!camOn}
            handRaised={handUp}
            reaction={myReaction}
          />
          {peerIds.map((peerId, i) => (
            <ParticipantTile
              key={peerId}
              stream={peers[peerId].stream}
              name={nameOf(peers[peerId], `Participant ${i + 1}`)}
              handRaised={!!hands[peerId]}
            />
          ))}
        </div>
      </main>

      {/* Bottom bar */}
      <footer className="grid h-20 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 sm:px-5">
        {/* left: code + time */}
        <div className="hidden min-w-0 items-center gap-3 text-sm md:flex">
          <span className="font-medium">{time}</span>
          <span className="h-4 w-px bg-white/25" />
          <span className="truncate font-mono tracking-wide text-gray-300">
            {roomId}
          </span>
        </div>
        <div className="md:hidden" />

        {/* center: controls */}
        <div className="relative flex items-center gap-2 sm:gap-3">
          <CircleButton
            label={micOn ? "Turn off microphone" : "Turn on microphone"}
            variant={micOn ? "default" : "danger"}
            onClick={toggleMic}
          >
            {micOn ? <RiMicLine /> : <RiMicOffFill />}
          </CircleButton>

          <CircleButton
            label={camOn ? "Turn off camera" : "Turn on camera"}
            variant={camOn ? "default" : "danger"}
            onClick={toggleCam}
          >
            {camOn ? <RiVideoOnLine /> : <RiVideoOffLine />}
          </CircleButton>

          <CircleButton
            label={presenting ? "Stop presenting" : "Present screen"}
            variant={presenting ? "active" : "default"}
            onClick={() => setPresenting((v) => !v)} // TODO: getDisplayMedia + replace track on peers
          >
            <RiComputerLine />
          </CircleButton>

          <CircleButton
            label={handUp ? "Lower hand" : "Raise hand"}
            variant={handUp ? "active" : "default"}
            onClick={toggleHand}
          >
            <span className="text-xl leading-none">✋</span>
          </CircleButton>

          <div className="relative">
            <CircleButton
              label="Send a reaction"
              variant={reactionOpen ? "active" : "default"}
              onClick={() => setReactionOpen((v) => !v)}
            >
              <RiEmotionLine />
            </CircleButton>
            {reactionOpen && (
              <div className="absolute bottom-14 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-[#3c4043] p-2 shadow-xl">
                {REACTIONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setMyReaction(r);
                      setReactionOpen(false);
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-full text-2xl transition hover:bg-white/10"
                    aria-label={`React ${r}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            )}
          </div>

          <CircleButton label="More options">
            <RiMoreFill />
          </CircleButton>

          <button
            type="button"
            onClick={leave}
            aria-label="Leave call"
            title="Leave call"
            className="ml-1 flex h-12 items-center justify-center rounded-full bg-[#ea4335] px-6 text-xl text-white transition hover:bg-[#d33b2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <RiPhoneFill className="rotate-135" />
          </button>
        </div>

        {/* right: participants + chat */}
        <div className="flex items-center justify-end gap-1">
          <BadgeButton label="Participants" count={total}>
            <RiGroupLine />
          </BadgeButton>
          <BadgeButton label="Chat" count={unreadChat}>
            <RiChat3Line />
          </BadgeButton>
        </div>
      </footer>
    </div>
  );
};

export default Room;
