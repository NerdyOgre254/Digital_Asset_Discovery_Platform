import { useState } from "react";
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./dashboard.css";
import Sidebar from "../components/sidebar";
import NotificationBox from "../components/NotificationBox";
import Banner from "../components/Banner";

/* 
TODO LIST
1. Sidebar with navigation links (Home, Scans, Devices, Vulnerabilities) and settings links (settings, account, logout)
2. Top bar with logo, DADP/Scanhouse title, search bar
3. Main column with welcome message, icons for number of devices found, vulnerabilities found, and last scan
4. Notifications column with new notifications, event log and new devices/vulnerabilities listed

NOTES
1. Needs a container for all flexbox content
2. Banner should stay at the top 
3. Sidebar should stay at the left

BLOCK
  {banner}
  INLINE
    {sidebar}
    {main}
    {notif}

*/
function MainColumn() {
  return (
    <div className="mainColumnContainer">
      <h1>Welcome</h1>
      <p>Scan networks and discover digital assets</p>
      <p>14 devices found</p>
      <p>6 vulnerabilities</p>
      <p>Last Scan: 8 hours ago</p>
    </div>
  );
}

function Dashboard() {
  return (
    <>
      <div className="banner">
        <Banner />
      </div>
      <div className="container">
        <div className="sidebar">
          <Sidebar />
        </div>
        <div className="mainColumn">
          <MainColumn />
        </div>
        <div className="notificationColumn">
          <NotificationBox />
        </div>
      </div>
    </>
  );
}

export default Dashboard;
