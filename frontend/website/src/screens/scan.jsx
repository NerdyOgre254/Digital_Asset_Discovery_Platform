import { useState } from "react";
import React from "react";
import Sidebar from "../components/sidebar";
import "./scan.css";

function Scan() {
  const runScan = () => {
    alert("Running Scan Now");
  };

  return (
    <div className="scanContainer">
      <div className="scanSidebar">
        <Sidebar />
      </div>
      <div className="scanMainColumn">
        <button onClick={runScan}>Run new Scan</button>
        <table>
          <caption>Previous Scans</caption>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Date</th>
              <th scope="col">Status</th>
              <th scope="col">View</th>
              <th scope="col">Save</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Test_Scan_01</th>
              <td>24/4/2025</td>
              <td>Running</td>
              <td>VIEW BUTTON</td>
              <td>DOWNLOAD BUTTON</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Scan;
