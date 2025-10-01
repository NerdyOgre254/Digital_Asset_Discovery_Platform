import React from "react";
import { Link } from "react-router-dom";

//TODO: get icons from material UI and put them in front of the links

function Sidebar() {
  return (
    <nav className="text-left bg-secondary-bg w-full h-full">
      <ul className="list-none">
        <li className="border-[10px] border-solid rounded-[5px] border-accent m-1.5 bg-accent">
          <Link to="/dashboard" className="text-black no-underline text-[20pt]">
            Dashboard
          </Link>
        </li>
        <li className="border-[10px] border-solid rounded-[5px] border-accent m-1.5 bg-accent">
          <Link to="/scan" className="text-black no-underline text-[20pt]">
            Scans
          </Link>
        </li>
        <li className="border-[10px] border-solid rounded-[5px] border-accent m-1.5 bg-accent">
          <Link to="/device" className="text-black no-underline text-[20pt]">
            Device
          </Link>
        </li>
        <li className="border-[10px] border-solid rounded-[5px] border-accent m-1.5 bg-accent">
          <Link to="/network" className="text-black no-underline text-[20pt]">
            Network
          </Link>
        </li>
        <li className="border-[10px] border-solid rounded-[5px] border-accent m-1.5 bg-accent">
          <Link to="/options" className="text-black no-underline text-[20pt]">
            Options
          </Link>
        </li>
      </ul>
    </nav>
  );
}

export default Sidebar;
