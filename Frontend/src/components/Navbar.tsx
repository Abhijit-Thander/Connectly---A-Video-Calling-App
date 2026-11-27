// import React from "react";
// import { CiUser } from "react-icons/ci";
// import { IoVideocamOutline } from "react-icons/io5";
// const Navbar: React.FC = () => {
//   return (
//     <nav className="flex justify-between items-center h-16 px-10 border-b  border-b-gray-300">
//       <div className="flex items-center justify-center gap-3">
//         <div className="bg-blue-500 p-2 rounded-md">
//           <IoVideocamOutline color="white" size={18} />
//         </div>
//         <h1 className="text-xl">Connectly</h1>
//       </div>
//       <div className="bg-blue-500 p-2 rounded-full">
//         <CiUser color="white" size={18} />
//       </div>
//     </nav>
//   );
// };

// export default Navbar;

import React, { useEffect, useState } from "react";
import {
  RiVideoChatFill,
  RiQuestionLine,
  RiSettings3Line,
} from "react-icons/ri";
import { formatDate } from "../utils/formatDate";
import { Link } from "react-router";

const IconButton: React.FC<{
  label: string;
  children: React.ReactNode;
}> = ({ label, children }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-gray-600 transition hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-[#1A73E8]"
  >
    {children}
  </button>
);

const Navbar: React.FC = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-8xl items-center justify-between px-6">
        <Link
          to="/"
          className="flex items-center gap-2"
          aria-label="Connectly home"
        >
          <RiVideoChatFill className="text-3xl text-[#1A73E8]" />
          <span className="text-xl font-medium text-gray-800">Connectly</span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-3">
          <span className="mr-2 hidden text-sm text-gray-600 md:block">
            {formatDate(now)}
          </span>
          <IconButton label="Help">
            <RiQuestionLine />
          </IconButton>
          <IconButton label="Settings">
            <RiSettings3Line />
          </IconButton>
          <button
            type="button"
            className="ml-1 rounded-full bg-[#1A73E8] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#1765cc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A73E8]"
          >
            Sign in
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
