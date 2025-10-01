import React from "react";
import Sidebar from "../components/sidebar";

function Options() {
  return (
    <div className="flex min-h-screen w-full flex-row justify-left text-center">
      <div className="order-1 bg-secondary-bg flex-grow">
        <Sidebar />
      </div>
      <div className="order-2 bg-primary-bg flex-grow-[6]">
        <p>OPTIONS</p>
      </div>
    </div>
  );
}

export default Options;
