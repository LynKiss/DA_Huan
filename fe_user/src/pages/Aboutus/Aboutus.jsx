import React from "react";
import { motion } from "framer-motion";
import { Wind, Users, Award, PackageCheck, PhoneCall, ShieldCheck, Zap } from "lucide-react"; // Using Lucide icons

const AboutUs = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100 },
    },
  };

  const featureItems = [
    {
      Icon: PackageCheck,
      title: "Sản Phẩm Chính Hãng",
      description: "Cam kết 100% sản phẩm điều hòa chính hãng, nguồn gốc rõ ràng, đầy đủ CO/CQ.",
    },
    {
      Icon: Zap, // Represents fast installation
      title: "Lắp Đặt Chuyên Nghiệp",
      description: "Đội ngũ kỹ thuật viên tay nghề cao, lắp đặt nhanh chóng, an toàn và thẩm mỹ.",
    },
    {
      Icon: ShieldCheck,
      title: "Bảo Hành Uy Tín",
      description: "Chính sách bảo hành dài hạn theo tiêu chuẩn nhà sản xuất, hỗ trợ tận tâm.",
    },
    {
      Icon: PhoneCall,
      title: "Hỗ Trợ 24/7",
      description: "Dịch vụ tư vấn và hỗ trợ khách hàng chuyên nghiệp, sẵn sàng giải đáp mọi thắc mắc.",
    },
  ];

  return (
    <section className="py-16 sm:py-20 md:py-24 bg-slate-50 mt-24 md:mt-32"> {/* Increased mt */}
      <div className="container mx-auto max-w-screen-xl px-4">
        {/* Hero Section with Background Image */}
        <motion.div
          className="relative rounded-xl overflow-hidden shadow-xl mb-16 md:mb-20"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <img
            src="https://xiaomistorehanoi.com.vn/wp-content/uploads/2025/05/1.jpg" // Replace with a relevant high-quality image
            alt="Không gian mát lạnh và thoải mái"
            className="w-full h-72 md:h-96 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent flex flex-col items-center justify-center text-center p-6 md:p-10">
            <motion.h1
              className="text-3xl md:text-5xl font-extrabold text-white mb-4 leading-tight"
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              Về CoolComfort
            </motion.h1>
            <motion.p
              className="text-base md:text-lg text-slate-100 max-w-3xl mx-auto leading-relaxed"
              variants={itemVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              CoolComfort tự hào là đơn vị hàng đầu cung cấp giải pháp điều hòa không khí toàn diện, mang đến không gian sống mát mẻ, trong lành và tiện nghi cho hàng ngàn gia đình Việt.
            </motion.p>
          </div>
        </motion.div>

        {/* Our Mission & Vision Section */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 mb-16 md:mb-20 items-center"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible" // Animate when in view
          viewport={{ once: true, amount: 0.3 }} // Configure viewport trigger
        >
          <motion.div variants={itemVariants} className="text-center md:text-left">
            <Wind size={48} className="text-blue-600 mb-4 mx-auto md:mx-0" />
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3">
              Sứ Mệnh Của Chúng Tôi
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Tại CoolComfort, sứ mệnh của chúng tôi là nâng cao chất lượng cuộc sống bằng cách cung cấp các sản phẩm điều hòa không khí chất lượng cao, tiết kiệm năng lượng cùng dịch vụ lắp đặt và hậu mãi chuyên nghiệp. Chúng tôi cam kết mang lại sự hài lòng tối đa cho mọi khách hàng.
            </p>
          </motion.div>
          <motion.div variants={itemVariants} className="text-center md:text-left">
            <Award size={48} className="text-amber-500 mb-4 mx-auto md:mx-0" />
            <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3">
              Tầm Nhìn Đến 2030
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Trở thành thương hiệu phân phối và lắp đặt điều hòa uy tín số 1 tại Việt Nam, được khách hàng tin tưởng lựa chọn nhờ chất lượng sản phẩm vượt trội, dịch vụ khách hàng xuất sắc và không ngừng đổi mới công nghệ để mang đến những giải pháp không khí tối ưu nhất.
            </p>
          </motion.div>
        </motion.div>

        {/* Why Choose Us Section */}
        <div className="mb-16 md:mb-20 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">
            Tại Sao Chọn CoolComfort?
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed mb-10 md:mb-12">
            Chúng tôi không chỉ bán điều hòa, chúng tôi mang đến giải pháp làm mát toàn diện và sự an tâm cho ngôi nhà của bạn.
          </p>
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
          >
            {featureItems.map((item, index) => (
              <motion.div
                key={index}
                className="bg-white p-6 rounded-xl shadow-lg flex flex-col items-center text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
                variants={itemVariants}
                whileHover={{ scale: 1.03 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <item.Icon size={40} className="text-blue-600 mb-5 p-2 bg-blue-100 rounded-full" />
                <h3 className="text-lg font-semibold text-slate-800 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Our Team Section (Optional) */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
        >
          <Users size={48} className="text-blue-600 mb-4 mx-auto" />
          <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mb-3">
            Đội Ngũ Chuyên Gia
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto leading-relaxed">
            Đội ngũ kỹ thuật viên và tư vấn viên của CoolComfort được đào tạo bài bản, giàu kinh nghiệm và luôn tận tâm với công việc, đảm bảo mang đến dịch vụ tốt nhất cho khách hàng.
          </p>
          {/* You can add team member cards here if desired */}
        </motion.div>
      </div>
    </section>
  );
};

export default AboutUs;