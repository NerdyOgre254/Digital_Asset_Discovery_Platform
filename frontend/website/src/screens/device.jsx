import React from "react";
import { useState, useEffect } from "react";
import Sidebar from "../components/sidebar";
import "./device.css";

const AssetList = () => {
  const [assetList, setAssetList] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState(null);

  useEffect(() => {
    const fetchAssetList = async () => {
      try {
        const response = await fetch("/access/getdevices", {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("HTTP Error ${response.status}");
        }

        const result = await response.json();
        setAssetList(result);
      } catch (error) {
        setListError(error.message);
      } finally {
        setListLoading(false);
      }
    };

    fetchAssetList();
  }, []);

  const renderAssetAttributes = (asset, index) => {
    return (
      <div key={index}>
        <h2>Item {index + 1}</h2>
        {Object.entries(asset).map(([key, value]) => (
          <div key={key}>
            <strong>{key}:</strong>
            {typeof value === "object" && value !== null
              ? JSON.stringify(value, null, 2)
              : String(value)}
          </div>
        ))}
      </div>
    );
  };

  if (listLoading) {
    return <div>Loading Assets</div>;
  }

  if (listError) {
    return <div>Error: {listError}</div>;
  }

  return (
    <div>
      <h1>Asset List</h1>
      {assetList.length === 0 ? (
        <p>no assets listed</p>
      ) : (
        assetList.map((asset, index) => renderAssetAttributes(asset, index))
      )}
    </div>
  );
};

function Device() {
  return (
    <div className="deviceContainer">
      <div className="deviceSidebar">
        <Sidebar />
      </div>
      <div className="deviceMainColumn">
        <AssetList />
      </div>
    </div>
  );
}

export default Device;
