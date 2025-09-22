import React from "react";
import "./Banner.css";

//an <h1> with the name centred and a searchbar at the right side
function Banner() {
  return (
    <div className="bannerContainer">
      <span className="bannerName">Digital Asset Discovery Platform</span>
      <input
        className="bannerSearch"
        type="text"
        placeholder="Search..."
      />
    </div>
  );
}

export default Banner;
