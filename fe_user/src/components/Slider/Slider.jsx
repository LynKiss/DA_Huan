import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

// Placeholder images for an AC theme. Replace with your actual banners.
const placeholderImages = [
  "https://xiaomistorehanoi.com.vn/wp-content/uploads/2025/05/1.jpg",
  "https://xiaomistorehanoi.com.vn/wp-content/uploads/2024/12/he-sinh-thai-xiaomi.png",
  "https://xiaomistorehanoi.com.vn/wp-content/uploads/2024/12/he-sinh-thai-xiaomi.png",
  "https://xiaomistorehanoi.com.vn/wp-content/uploads/2025/04/Bao-quan-thuc-pham-luon-tuoi-ngon.png",
];

const Slider = () => {
  return (
    <div className="relative w-full h-[300px] sm:h-[350px] md:h-[400px] lg:h-[450px] xl:h-[500px] overflow-hidden rounded-xl shadow-lg group">
      {/* Global styles for Swiper pagination dots within this component's scope */}
      <style jsx global>{`
        .custom-swiper-pagination .swiper-pagination-bullet {
          width: 10px;
          height: 10px;
          background-color: rgba(255, 255, 255, 0.6);
          opacity: 1;
          transition: background-color 0.3s, transform 0.3s;
          margin: 0 5px !important; 
        }
        .custom-swiper-pagination .swiper-pagination-bullet-active {
          background-color: #ffffff;
          transform: scale(1.2);
        }
        /* Adjust Swiper's default pagination position if needed */
        .swiper-horizontal > .swiper-pagination-bullets.custom-swiper-pagination, 
        .swiper-pagination-bullets.swiper-pagination-horizontal.custom-swiper-pagination {
            bottom: 20px !important; 
        }
      `}</style>
      <Swiper
        modules={[Navigation, Autoplay, Pagination]}
        spaceBetween={0}
        slidesPerView={1}
        loop
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        navigation={{ 
          nextEl: ".swiper-button-next-custom", 
          prevEl: ".swiper-button-prev-custom" 
        }}
        pagination={{ clickable: true, el: '.custom-swiper-pagination' }} // Use a class for custom styling target
        className="h-full"
      >
        {placeholderImages.map((img, index) => (
          <SwiperSlide key={index}>
            <img
              src={img}
              alt={`Ưu đãi điều hòa ${index + 1}`}
              className="w-full h-full object-cover"
            />
            {/* Optional: Text overlay on slides */}
            {/* <div className="absolute bottom-8 left-8 p-4 bg-black/40 rounded-md">
              <h3 className="text-white text-xl md:text-3xl font-bold">Khám phá Công nghệ Mới</h3>
              <p className="text-gray-200 text-sm md:text-base mt-1">Mát lạnh tức thì, tiết kiệm điện năng.</p>
            </div> */}
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom Navigation Buttons: Appear on hover over the slider (due to 'group' class on parent) */}
      <button className="swiper-button-prev-custom absolute top-1/2 -translate-y-1/2 left-3 md:left-5 bg-black/25 text-white p-2.5 rounded-full z-10 hover:bg-black/40 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 md:w-6 md:h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
      </button>
      <button className="swiper-button-next-custom absolute top-1/2 -translate-y-1/2 right-3 md:right-5 bg-black/25 text-white p-2.5 rounded-full z-10 hover:bg-black/40 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5 md:w-6 md:h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </button>
      
      {/* This div will be used by Swiper for pagination bullets, styled via <style jsx global> */}
      <div className="custom-swiper-pagination"></div>
    </div>
  );
};

export default Slider;