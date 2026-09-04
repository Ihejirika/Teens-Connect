import { motion } from "framer-motion";

export default function Gallery() {
    return (
        <div className="min-h-screen bg-gray-50 pt-12 pb-24 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Page Header */}
                <div className="text-center mb-16 mt-8">
                    <motion.h1
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl md:text-6xl font-black text-gray-900 mb-4"
                    >
                        Event <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-green-800">Gallery</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-lg text-gray-600 max-w-2xl mx-auto font-medium"
                    >
                        Relive the incredible moments, worship, and fiery energy from the past year's Teens Connect!
                    </motion.p>
                </div>

                {/* YouTube Video Grid */}
                <div className="grid md:grid-cols-2 gap-8 lg:gap-12">

                    {/* Video 1 */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="rounded-3xl overflow-hidden shadow-2xl border-[6px] border-white bg-gray-200 aspect-video relative group"
                    >
                        <iframe
                            className="absolute top-0 left-0 w-full h-full"
                            src="https://www.youtube.com/embed/uoUxMfOAvOI?si=ptBgLt-d1nQ5X_Yh"
                            title="Teens Connect 2025"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        ></iframe>
                    </motion.div>

                    {/* Video 2 */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="rounded-3xl overflow-hidden shadow-2xl border-[6px] border-white bg-gray-200 aspect-video relative group"
                    >
                        <iframe
                            className="absolute top-0 left-0 w-full h-full"
                            src="https://www.youtube.com/embed/b3FxwiS1Qm4?si=8NHNVxS8_Bma7NDQ"
                            title="Teens Connect 2026"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        ></iframe>
                    </motion.div>

                </div>
            </div>
        </div>
    );
}