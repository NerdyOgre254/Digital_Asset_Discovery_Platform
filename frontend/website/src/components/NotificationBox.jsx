import React from "react";

//as per slide 26 of the Application Showcase, each box
function NotificationBox() {
  //state for whether it's been viewed

  //states for grabbing historical log

  //temporary information
  return (
    <>
      <div className="border-[10px] border-solid border-accent rounded-[10px] p-0 m-2.5 bg-accent text-white">
        <p>NEW NOTIFICATIONS</p>
        <p>24th April 2025:</p>
        <p>Scan_01 Completed</p>
        <p>16th April 2025:</p>
        <p>Update Available</p>
      </div>

      <div className="border-[10px] border-solid border-accent rounded-[10px] p-0 m-2.5 bg-accent text-white">
        <p>3 New Devices Discovered</p>
        <ul>
          <li>JBL Flip</li>
          <li>Sony Bravia</li>
          <li>Brother Printer</li>
        </ul>
        <p>2 New Vulnerabilities Discovered</p>
        <ul>
          <li>Default Credentials</li>
          <li>Outdated Version</li>
        </ul>
      </div>
    </>
  );
}

export default NotificationBox;
