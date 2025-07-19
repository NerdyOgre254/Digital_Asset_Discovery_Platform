import React, { useEffect, useState } from "react";

const StatusChecker = () => {
  const [status, setStatus] = useState("checking");
  const [dbstatus, setDbStatus] = useState("checking");

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await fetch("/status");
        if (response.ok) {
          setStatus("online");
        } else {
          setStatus("offline");
        }
      } catch (error) {
        setStatus("offline");
      }
    };
    checkStatus();
  }, []);

  useEffect(() => {
    const checkDbStatus = async () => {
      try {
        const response = await fetch("/status/db");
        const data = await response.text(); // or response.json() if API returns JSON
        setDbStatus(data);
      } catch (error) {
        setDbStatus(error);
      }
    };
    checkDbStatus();
  }, []);

  return (
    <div className="p-4 rounded-xl shadow-md bg-white text-center w-64">
      <h2 className="text-xl font-semibold">Service Status</h2>
      <p className={`mt-2 text-lg ${status === "online" ? "text-green-600" : "text-red-600"}`}>
        {status === "checking" ? "Checking..." : status === "online" ? "Backend Online" : "Backend Offline"}
      </p>
      <p className="mt-2 text-lg">
        {dbstatus}
      </p>
    </div>
  );
};

export default StatusChecker;