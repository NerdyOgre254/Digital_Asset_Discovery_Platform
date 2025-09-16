import { useState } from "react";
import React from "react";
import Sidebar from "../components/sidebar";
import "./device.css";

function Device() {
  return (
    <div className="deviceContainer">
      <div className="deviceSidebar">
        <Sidebar />
      </div>
      <div className="deviceMainColumn">DEVICE</div>
    </div>
  );
}

export default Device;
