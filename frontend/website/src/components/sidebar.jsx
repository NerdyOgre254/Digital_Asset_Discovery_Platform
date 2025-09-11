import { useState } from "react";
import React from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

function Sidebar() {
  return (
    <nav>
      <ul>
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
