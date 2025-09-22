import { useState } from "react";
import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import "./Sidebar.css";

//TODO: get icons from material UI and put them in front of the links

function Sidebar() {
  return (
    <nav className="sidebarList">
      <ul>
        <li>
          <Link to="/dashboard" className="sidebarLink">
            Dashboard
          </Link>
        </li>
        <li>
          <Link to="/scan" className="sidebarLink">
            Scans
          </Link>
        </li>
        <li>
          <Link to="/device" className="sidebarLink">
            Device
          </Link>
        </li>
        <li>
          <Link to="/network" className="sidebarLink">
            Network
          </Link>
        </li>
        <li>
          <Link to="/options" className="sidebarLink">
            Options
          </Link>
        </li>
      </ul>
    </nav>
  );
}

export default Sidebar;
