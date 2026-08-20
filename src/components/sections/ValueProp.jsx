import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUnity } from "@fortawesome/free-brands-svg-icons";
import { faGamepad, faStar, faComments, faMicrophone } from "@fortawesome/free-solid-svg-icons";

export default function ValueProp() {
    const features = [
        {
            title: "Games",
            desc: "High-energy fun, icebreakers, and team-building activities to kick off the day.",
            icon: <FontAwesomeIcon icon={faGamepad} bounce />,
            accent: "orange"
        },
        {
            title: "Talent Shows",
            desc: "A dedicated stage to showcase creativity, music, dance, and spoken word.",
            icon: <FontAwesomeIcon icon={faStar} flip style={{ color: "rgb(255, 212, 59)" }} />,
            accent: "green"
        },
        {
            title: "Interactive Workshops",
            desc: "Engaging breakout sessions focused on practical life skills and spiritual growth.",
            icon: <FontAwesomeIcon icon={faUnity} spinPulse />,
            accent: "orange"
        },
        {
            title: "Inspiring Keynotes",
            desc: "Spirit-filled messages diving deep into the theme of 'Diligence'.",
            icon: <FontAwesomeIcon icon={faMicrophone} />,
            accent: "green"
        },
        {
            title: "Panel Discussion",
            desc: "Real, relatable conversations led by successful teenage coaches.",
            icon: <FontAwesomeIcon icon={faComments} beat style={{ color: "rgb(30, 48, 80)" }} />,
            accent: "orange"
        },
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.15 }
        }
    };

    const cardVariants = {
        hidden: { opacity: 0, y: 30 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    };

    return (
        <section id="expect" className="py-20 px-4 bg-gray-50">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-4xl font-black text-gray-900 mb-4">Event Features</h2>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Experience a dynamic atmosphere designed specifically for teenagers to connect, learn, and grow.
                    </p>
                </motion.div>

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: "-50px" }}
                    className="flex flex-wrap justify-center gap-8"
                >
                    {features.map((item, index) => (
                        <motion.div
                            key={index}
                            variants={cardVariants}
                            whileHover={{ y: -5 }}
                            className={`bg-white p-8 rounded-3xl border-2 shadow-sm hover:shadow-md transition-all w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.5rem)] ${item.accent === 'orange'
                                ? 'border-orange-50 hover:border-orange-300'
                                : 'border-green-50 hover:border-green-300'
                                }`}
                        >
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl mb-6 ${item.accent === 'orange' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-700'
                                }`}>
                                {item.icon}
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                            <p className="text-gray-600 leading-relaxed">{item.desc}</p>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
}