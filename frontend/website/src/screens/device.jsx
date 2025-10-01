import React, { useState, useEffect } from "react";
import Sidebar from "../components/sidebar";

const AssetList = () => {
  //states for assets, CVEs, load and error states
  const [assetList, setAssetList] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState(null);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [cveData, setCveData] = useState({});
  const [loading, setLoading] = useState({});

  //fetches CVE for a unique assetId
  const fetchCves = async (assetId) => {
    if (cveData[assetId]) {
      return;
    }
    //track load status for multiple objects, sets all to true to enable further work
    setLoading((prev) => ({ ...prev, [assetId]: true }));

    //note use of backticks (`) to allow variable string composition inline rather than a separate string creation function
    try {
      const response = await fetch(`/access/devices/${assetId}/cves`);

      //add response validation
      if (!response.ok) {
        throw new Error(
          `HTTP Error ${response.status}: ${response.statusText}`
        );
      }

      //check content type before parsing
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        throw new Error(
          `Expected JSON but received: ${text.substring(0, 100)}`
        );
      }

      const cves = await response.json();
      setCveData((prev) => ({ ...prev, [assetId]: cves }));
    } catch (error) {
      console.error("Error fetching CVEs: ", error);
      setCveData((prev) => ({
        ...prev,
        [assetId]: { error: `CVE Load Failure: ${error.message}` },
      }));
    } finally {
      setLoading((prev) => ({ ...prev, [assetId]: false }));
    }
  };

  //event handler for clicking asset dropdown
  const handleAssetClick = async (asset) => {
    const assetId = asset.id;
    if (selectedAsset === assetId) {
      setSelectedAsset(null);
    } else {
      setSelectedAsset(assetId);
      await fetchCves(assetId);
    }
  };

  //CVE detail rendering
  const renderCves = (assetId) => {
    if (loading[assetId]) {
      return <div className="cve-loading">Loading CVE...</div>;
    }

    //null check
    const cves = cveData[assetId];
    if (!cves) return null;

    //error check
    if (cves.error) {
      return <div className="cve-error">Error: {cves.error}</div>;
    }

    //no CVEs check
    if (!cves.length) {
      return <div className="cve-empty">No CVEs found for this asset.</div>;
    }

    //CVE return with formatting
    return (
      <div className="cve-list">
        <h4>CVEs ({cves.length})</h4>
        {cves.map((cve, index) => (
          <div key={cve.id || index} className="cve-item">
            <div className="cve-id">{cve.id}</div>
            <div className="cve-severity">
              Severity:{" "}
              <span className={`severity-${cve.severity?.toLowerCase()}`}>
                {cve.severity}
              </span>
            </div>
            <div className="cve-description">{cve.description}</div>
            {cve.score && <div className="cve-score">Score: {cve.score}</div>}
          </div>
        ))}
      </div>
    );
  };

  //fetches list of assets
  const fetchAssetList = async () => {
    try {
      const response = await fetch("/access/getdevices", {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      //error response
      if (!response.ok) {
        throw new Error(
          `HTTP Error ${response.status}: ${response.statusText}`
        );
      }

      //content type validation
      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        throw new Error(
          `Expected JSON but received: ${text.substring(0, 100)}`
        );
      }

      const result = await response.json();
      setAssetList(result);
    } catch (error) {
      console.error("Asset list fetch error:", error);
      setListError(error.message);
    } finally {
      setListLoading(false);
    }
  };

  // useEffect only for initial data loading hence empty dependency array at end
  useEffect(() => {
    fetchAssetList();
  }, []);

  //actual rendering done here
  const renderAssetAttributes = (asset, index) => {
    const assetId = asset.id;
    const isExpanded = selectedAsset === assetId;

    //arrows pulled direct from character map ↓ (U+2193) → (U+2192)
    return (
      <div key={index} className={`asset-item ${isExpanded ? "expanded" : ""}`}>
        <div
          className="asset-header"
          onClick={() => handleAssetClick(asset, index)}
          style={{ cursor: "pointer" }}
        >
          <h2>
            Item {index + 1}{" "}
            <span className="expand-indicator">{isExpanded ? "↓" : "→"}</span>
          </h2>
        </div>

        <div className="asset-details">
          {Object.entries(asset).map(([key, value]) => (
            <div key={key} className="asset-attribute">
              <strong>{key}:</strong>
              <span className="asset-value">
                {typeof value === "object" && value !== null
                  ? JSON.stringify(value, null, 2)
                  : String(value)}
              </span>
            </div>
          ))}
        </div>

        {isExpanded && <div className="cve-section">{renderCves(assetId)}</div>}
      </div>
    );
  };

  if (listLoading) {
    return <div>Loading Assets...</div>;
  }

  if (listError) {
    return <div>Error: {listError}</div>;
  }

  return (
    <div>
      <h1>Asset List</h1>
      {assetList.length === 0 ? (
        <p>No assets listed</p>
      ) : (
        assetList.map((asset, index) => renderAssetAttributes(asset, index))
      )}
    </div>
  );
};

const Device = () => {
  return (
    <div className="flex min-h-screen w-full flex-row justify-left text-center">
      <div className="order-1 bg-secondary-bg flex-grow">
        <Sidebar />
      </div>
      <div className="order-2 bg-primary-bg flex-grow-[6] text-white">
        <AssetList />
      </div>
    </div>
  );
};

export default Device;
