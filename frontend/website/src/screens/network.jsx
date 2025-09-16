import { useState } from "react";
import React from "react";
import Sidebar from "../components/sidebar";
import "./network.css";

function Network() {
  return (
    <div className="networkContainer">
      <div className="networkSidebar">
        <Sidebar />
      </div>
      <div className="networkMainColumn">
        <p>NETWORK</p>
      </div>
    </div>
  );
}

export default Network;
