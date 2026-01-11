import React from "react";
import SanPhamNoiBat from "../../components/Homepage/SanPhamNoiBat"; // Assuming this is "Featured Products"
import TinTuc from "../../components/Homepage/TinTuc";
import Slider from "../../components/Slider/Slider";

const Home = () => {
  return (
    <div className="min-h-screen w-full bg-slate-50 flex flex-col items-center">
      {/* Slider Section */}
      {/* mt-24 (96px) or mt-28 (112px) to account for a fixed header of approx 70-90px height */}
      <div className="w-full max-w-screen-xl mx-auto mt-24 md:mt-28 px-4 xl:px-0">
        <Slider />
      </div>
      
      {/* Featured Products Section */}
      {/* SanPhamNoiBat component should internally manage its max-width and padding similar to TinTuc */}
      <SanPhamNoiBat /> 
      
      {/* News & Articles Section */}
      <TinTuc />
    </div>
  );
};

export default Home;