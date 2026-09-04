import { motion } from "framer-motion";

export default function Founder() {
    return (
        <section className="py-24 px-6 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12 md:gap-20">
            {/* Left: Founder's Image */}
            <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                className="w-full md:w-1/2 relative"
            >
                {/* Decorative blob behind the image */}
                <div className="absolute inset-0 bg-green-200 rounded-3xl blur-2xl opacity-60 transform -rotate-3 scale-105"></div>

                <img
                    src="/TCC Owner.jpg" // Save her picture in your public folder as founder.jpg
                    alt="Founder of Teens Connect"
                    className="relative z-10 rounded-3xl shadow-2xl border-4 border-white object-cover w-full aspect-[4/5]"
                />
            </motion.div>

            {/* Right: Founder's Bio */}
            <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                className="w-full md:w-1/2"
            >
                <h3 className="text-orange-500 font-bold tracking-[0.2em] uppercase mb-2 text-sm">Meet The Visionary</h3>
                <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6">Deaconess Dr.(MRS) Ihejirika Ugochi Ann </h2>

                <div className="space-y-4 text-lg text-gray-700 leading-relaxed mb-8">
                    <p>
                        Add a short, inspiring bio about the founder here. Talk about why she started Teens Connect, her passion for youth development, and her vision for the upcoming Diligence conference.
                    </p>
                    <p>
                        She believes that the next generation has the power to change the world when equipped with the right mindset and opportunities.
                    </p>
                </div>

                <div className="border-l-4 border-green-600 pl-6 py-2">
                    <p className="text-xl font-serif italic text-green-800 font-medium">
                        "A powerful quote from the founder about empowering teenagers and shaping the future goes right here."
                    </p>
                </div>
            </motion.div>
        </section>
    );
}