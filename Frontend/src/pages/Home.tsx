import React, { useState } from "react";
import { useNavigate } from "react-router";
import {
  RiShieldCheckLine,
  RiLinkM,
  RiGroupLine,
  RiVideoAddLine,
} from "react-icons/ri";

import Navbar from "../components/Navbar";
import heroImg from "../assets/heroImg.jpg";
import { useSocket } from "../context/SocketContext";

const features = [
  {
    icon: RiLinkM,
    title: "Share one link",
    text: "Start a meeting and send the link. No sign-up needed to join.",
  },
  {
    icon: RiGroupLine,
    title: "Meet with everyone",
    text: "Bring your team, class or family into one room.",
  },
  {
    icon: RiShieldCheckLine,
    title: "Private by default",
    text: "Only people with your link or code can enter the room.",
  },
];

const Home: React.FC = () => {
  const { socket } = useSocket();
  const [input, setInput] = useState("");
  const navigate = useNavigate();

  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const extractRoomId = (value: string): string => {
    const trimmed = value.trim();

    if (!trimmed) return "";

    try {
      const url = new URL(trimmed);

      const segments = url.pathname.split("/").filter(Boolean);

      if (segments[0] !== "meeting") return "";

      return segments[1] ?? "";
    } catch {
      // Input is a raw room ID
      return trimmed;
    }
  };

  const handleCreateMeeting = () => {
    if (!socket || !socket.connected || creating) {
      setCreateError("Server connection is unavailable.");
      return;
    }

    setCreating(true);
    setCreateError("");

    socket.emit(
      "create-room",
      (response: { success: boolean; roomId?: string; message?: string }) => {
        setCreating(false);

        if (!response.success || !response.roomId) {
          setCreateError(response.message || "Failed to create meeting.");
          return;
        }

        navigate(`/meeting/${response.roomId}/lobby`);
      },
    );
  };

  const handleJoin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const roomId = extractRoomId(input);

    if (!roomId) {
      setCreateError("Please enter a valid meeting ID or link.");
      return;
    }

    navigate(`/meeting/${roomId}/lobby`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto flex max-w-6xl flex-col items-center gap-12 px-6 py-12 md:flex-row md:justify-between md:py-20">
          <div className="flex max-w-lg flex-col gap-6">
            <h1 className="text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
              Video calls and meetings for everyone
            </h1>
            <p className="text-lg text-gray-600">
              Connect, collaborate, and celebrate from anywhere with Connectly.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* <CreateRoom /> */}
              <button
                onClick={handleCreateMeeting}
                disabled={creating}
                className="flex gap-2 items-center rounded-full px-4 py-2 text-white bg-[#1A73E8] hover:bg-[#1765cc]"
              >
                <RiVideoAddLine />
                <span>{creating ? "Creating meeting..." : "New meeting"}</span>
              </button>

              {createError && (
                <p className="text-sm text-red-600">{createError}</p>
              )}

              <form
                onSubmit={handleJoin}
                className="flex flex-1 items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  aria-label="Meeting code or link"
                  placeholder="Enter a code or link"
                  className="w-full min-w-0 rounded-full border border-gray-300 px-5 py-2.5 outline-none transition focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/20"
                />
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="rounded-full px-4 py-2.5 font-medium text-[#1A73E8] transition hover:bg-[#1A73E8]/10 focus-visible:outline-2 focus-visible:outline-[#1A73E8] disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-transparent"
                >
                  Join
                </button>
              </form>
            </div>

            <hr className="border-gray-200" />

            <p className="text-sm text-gray-500">
              Have a link already? Paste it above to join the meeting.
            </p>
          </div>

          <div className="flex w-full max-w-md flex-col items-center gap-6">
            <div className="w-full overflow-hidden rounded-3xl border border-gray-200 bg-[#E8F0FE] p-4">
              <img
                src={heroImg}
                alt="People in a video meeting"
                className="mx-auto w-full rounded-2xl object-contain"
              />
            </div>
            <div className="text-center">
              <h2 className="text-xl font-medium">Get a link you can share</h2>
              <p className="mt-1 text-gray-600">
                Click New meeting to get a link you can send to people you want
                to meet with.
              </p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-t border-gray-200 bg-gray-50">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 md:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E8F0FE] text-xl text-[#1A73E8]">
                  <Icon />
                </span>
                <div>
                  <h3 className="font-medium">{title}</h3>
                  <p className="mt-1 text-sm text-gray-600">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-200 px-6 py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} Connectly
      </footer>
    </div>
  );
};

export default Home;
