import { useState } from "react";
import React from "react";
import "./Banner.css";

//an <h1> with the name centred and a searchbar at the right side
function Banner() {
  const [searchInput, setSearchInput] = useState("");
  return (
    <div>
      <h1 className="bannerName">Digital Asset Discovery Platform</h1>
      <input
        type="text"
        placeholder="Search..."
        onChange={(e) => setSearchInput(e.target.value)}
      />
    </div>
  );
}

export default Banner;
