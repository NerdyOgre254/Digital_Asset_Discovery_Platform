import { useState } from "react";
import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import "./Sidebar.css";

function Sidebar() {
  return (
    <nav>
      <ul className="sidebarList">
        <li>
          <Link to="/dashboard">Dashboard</Link>
        </li>
        <li>
          <Link to="/scan">Scans</Link>
        </li>
        <li>
          <Link to="/device">Device</Link>
        </li>
        <li>
          <Link to="/network">Network</Link>
        </li>
        <li>
          <Link to="/options">Options</Link>
        </li>
      </ul>
    </nav>
  );
}

export default Sidebar;
