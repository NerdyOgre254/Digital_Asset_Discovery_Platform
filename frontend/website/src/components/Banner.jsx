import React from "react";

//an <h1> with the name centred and a searchbar at the right side
function Banner() {
  return (
    <div className="flex justify-end items-center">
      <span className="text-[25pt] text-white m-auto">Digital Asset Discovery Platform</span>
      <input
        className="mr-[5%]"
        type="text"
        placeholder="Search..."
      />
    </div>
  );
}

export default Banner;
