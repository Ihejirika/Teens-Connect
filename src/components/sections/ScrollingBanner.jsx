import { motion } from "framer-motion";

export default function ScrollingBanner() {
    // A styled separator to give the lightning bolts that popping orange color
    const Separator = () => <span className="text-orange-400 mx-4">⚡</span>;

    const BannerContent = () => (
        <div className="flex items-center">
            TEENS CONNECT 2026 <Separator />
            DILIGENCE CONFERENCE <Separator />
            LEMACO HALL, MARQUEE & GARDEN (LE PLATINUM HALL), 24/26 ADA-GEORGE ROAD <Separator />
        </div>
    );

    return (
        <div className="bg-green-800 py-3 overflow-hidden flex whitespace-nowrap border-y-2 border-green-900 z-40 relative shadow-inner">
            <motion.div
                className="flex items-center font-bold text-white uppercase tracking-wider text-sm md:text-base"
                animate={{ x: ["0%", "-50%"] }}
                transition={{
                    repeat: Infinity,
                    ease: "linear",
                    duration: 35, // Slightly slower for a more premium feel
                }}
            >
                {/* Rendering the content multiple times for a seamless loop */}
                <BannerContent />
                <BannerContent />
                <BannerContent />
                <BannerContent />
            </motion.div>
        </div>
    );
}