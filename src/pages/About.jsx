import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Founder from "../components/Founder"; // <-- Import the new Founder component

export default function About() {
    return (
        <div className="bg-white pb-20">
            {/* About Page Header */}
            <section className="pt-32 pb-16 px-4 bg-gradient-to-br from-green-900 to-green-950 text-center">
                <div className="max-w-3xl mx-auto text-white relative z-10">
                    <motion.h1
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="text-5xl md:text-6xl font-black mb-6"
                    >
                        About <span className="text-orange-500">Teens Connect</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="text-lg md:text-xl text-green-100 font-medium leading-relaxed"
                    >
                        A safe, colourful, and Christ-centered space designed specifically for teenagers to grow in faith, discover their unique gifts, and build lifelong friendships.
                    </motion.p>
                </div>
            </section>

            {/* Main Content Area */}
            <section className="py-20 px-4 max-w-5xl mx-auto">
                <div className="grid md:grid-cols-2 gap-16 items-center">

                    {/* Text Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
                        <p className="text-gray-600 mb-6 leading-relaxed">
                            Navigating the teenage years can be challenging, but no one has to do it alone. Teens Connect was born out of a desire to create an environment where young people can freely express themselves, ask tough questions, and receive godly guidance from mentors who truly understand them.
                        </p>
                        <p className="text-gray-600 leading-relaxed mb-8">
                            Whether through high-energy games, inspiring worship, or practical workshops, our goal is to equip the next generation with the spiritual and mental tools they need to thrive in today's world.
                        </p>

                        <h2 className="text-3xl font-bold text-gray-900 mb-6">The 2026 Theme: Diligence</h2>
                        <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-r-2xl mb-6">
                            <p className="text-gray-800 font-medium italic mb-2">
                                "Lazy hands make for poverty, but diligent hands bring wealth."
                            </p>
                            <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">— Proverbs 10:4</p>
                        </div>
                        <p className="text-gray-600 leading-relaxed">
                            This year, we are diving deep into the concept of hard work, focus, and spiritual discipline. We want to show teenagers that success—both spiritually and academically—is not an accident, but the result of intentional, consistent effort powered by grace.
                        </p>
                    </motion.div>

                    {/* Image Grid */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="grid grid-cols-2 gap-4"
                    >
                        <div className="bg-gray-200 rounded-3xl h-64 overflow-hidden shadow-sm">
                            <img src="/group-photo-2.jpeg" alt="Teens having fun" className="w-full h-full object-cover" />
                        </div>
                        <div className="bg-gray-200 rounded-3xl h-64 overflow-hidden shadow-sm mt-8">
                            <img src="/session-1.jpeg" alt="Group of friends" className="w-full h-full object-cover" />
                        </div>
                    </motion.div>

                </div>
            </section>

            {/* THE FOUNDER SECTION */}
            {/* Added here so it flows naturally after the mission statement */}
            <Founder />

            {/* Call to Action Section */}
            <section className="px-4 pb-10">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="max-w-4xl mx-auto bg-green-50 rounded-[3rem] p-12 text-center border border-green-100 shadow-sm"
                >
                    <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">Ready to join the movement?</h2>
                    <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
                        Grab your blue jeans and get ready for a day that will shift your perspective. Registration is completely free, but spaces are limited!
                    </p>
                    <Link
                        to="/register"
                        className="inline-block bg-orange-500 text-white px-10 py-4 rounded-full text-lg font-bold hover:bg-orange-600 transition shadow-lg hover:shadow-orange-500/30"
                    >
                        Register Now
                    </Link>
                </motion.div>
            </section>
        </div>
    );
}