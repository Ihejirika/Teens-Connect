import { motion } from "framer-motion";
import ScrollingBanner from "./ScrollingBanner";
import Countdown from "./Countdown"; // <-- Adjust path if Countdown is in the same folder as Hero

export default function Hero() {
    return (
        <>
            <section className="pt-32 pb-20 px-4 bg-gradient-to-br from-green-50 via-yellow-50 to-white min-h-[80vh] flex items-center relative overflow-hidden">
                <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-2 gap-12 items-center relative z-10">

                    {/* Left Column: Text Content */}
                    <div className="text-left">
                        <motion.div
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="inline-block bg-orange-100 text-orange-700 px-4 py-1 rounded-full text-sm font-bold tracking-wide mb-6"
                        >
                            TEENS CONNECT 2026
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="text-6xl md:text-8xl font-black text-gray-900 tracking-tight mb-4"
                        >
                            <span className="text-transparent bg-clip-text bg-gradient-to-b from-green-600 to-green-800 font-serif italic drop-shadow-sm">
                                Diligence
                            </span>
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.4 }}
                            className="text-lg md:text-xl text-gray-700 mb-8 font-medium italic"
                        >
                            "Lazy hands make for poverty, but <span className="font-bold text-green-700">DILIGENT</span> hands bring wealth." <br className="hidden md:block" />
                            <span className="text-sm text-gray-500 not-italic font-normal mt-2 block">— Proverbs 10:4 (NIV)</span>
                        </motion.p>

                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.5, delay: 0.7 }}
                            className="mb-10"
                        >
                            <span className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 border border-blue-200 px-5 py-2 rounded-full font-bold shadow-sm">
                                👖 Dress Code: Blue Jeans
                            </span>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.8 }}
                        >
                            <a
                                href="/register"
                                className="inline-block bg-orange-500 text-white px-8 py-4 rounded-full text-lg font-bold hover:bg-orange-600 transition shadow-lg hover:shadow-orange-500/30"
                            >
                                Secure Your Free Ticket
                            </a>
                        </motion.div>
                    </div>

                    {/* Right Column: The Familiar Flyer Image */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6, delay: 0.5 }}
                        className="relative flex justify-center lg:justify-end"
                    >
                        {/* Decorative background blob for the image */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-green-200 to-orange-200 rounded-3xl blur-2xl opacity-50 transform scale-105"></div>

                        <img
                            src="/flyer.jpg"
                            alt="Teens Connect 2026 Official Flyer"
                            className="relative z-10 w-full max-w-md rounded-2xl shadow-2xl border-4 border-white transform hover:-translate-y-2 transition duration-500"
                        />
                    </motion.div>

                </div>
            </section>

            {/* THE SCROLLING BANNER */}
            <ScrollingBanner />

            {/* THE DARK COUNTDOWN SECTION */}
            {/* Added directly below the banner! */}
            <Countdown />
        </>
    );
}