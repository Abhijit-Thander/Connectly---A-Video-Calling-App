import React, { useState } from "react";
import { useNavigate } from "react-router";
import { RiShieldCheckLine, RiLinkM, RiGroupLine } from "react-icons/ri";
import CreateRoom from "../components/CreateRoom";
import Navbar from "../components/Navbar";
import heroImg from "../assets/heroImg.jpg";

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

// Accepts either a raw code ("abc-defg-hij") or a full link ending in the code
const extractCode = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    return url.pathname.split("/").filter(Boolean).pop() ?? "";
  } catch {
    return trimmed;
  }
};

const Home: React.FC = () => {
  const [input, setInput] = useState("");
  const navigate = useNavigate();
  const code = extractCode(input);

  const handleJoin = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!code) return;
    navigate(`/meeting/${code}`); // change to your actual room route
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
              <CreateRoom />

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
                  disabled={!code}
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
