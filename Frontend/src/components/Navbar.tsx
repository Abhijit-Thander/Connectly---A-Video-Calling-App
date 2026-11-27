import React from "react";
import { CiUser } from "react-icons/ci";
import { IoVideocamOutline } from "react-icons/io5";
const Navbar: React.FC = () => {
  return (
    <nav className="flex justify-between items-center h-16 px-10 border-b  border-b-gray-300">
      <div className="flex items-center justify-center gap-3">
        <div className="bg-blue-500 p-2 rounded-md">
          <IoVideocamOutline color="white" size={18} />
        </div>
        <h1 className="text-xl">Connectly</h1>
      </div>
      <div className="bg-blue-500 p-2 rounded-full">
        <CiUser color="white" size={18} />
      </div>
    </nav>
  );
};

export default Navbar;
