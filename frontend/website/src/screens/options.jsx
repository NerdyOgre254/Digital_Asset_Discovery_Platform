import { useState } from "react";
import React from "react";
import Sidebar from "../components/sidebar";
import "./options.css";

function Options() {
  return (
    <div className="optionsContainer">
      <div className="optionsSidebar">
        <Sidebar />
      </div>
      <div className="optionsMainColumn">
        <p>OPTIONS</p>
      </div>
    </div>
  );
}

export default Options;
