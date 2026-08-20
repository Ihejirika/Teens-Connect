import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUnity } from "@fortawesome/free-brands-svg-icons";
import { 
  faGamepad, 
  faStar, 
  faComments, 
  faMicrophone, 
  faClipboardCheck 
} from "@fortawesome/free-solid-svg-icons";

export default function EventTimeline() {
  const schedule = [
    {
      time: "09:00 AM",
      title: "Arrival & Registration",
      description: "Get checked in, grab your tag, and show off those blue jeans.",
      icon: <FontAwesomeIcon icon={faClipboardCheck} />,
    },
    {
      time: "09:30 AM",
      title: "Games & Icebreakers",
      description: "Kick off the day with high energy, team games, and networking.",
      icon: <FontAwesomeIcon icon={faGamepad} />,
    },
    {
      time: "10:30 AM",
      title: "Inspiring Keynote Speeches",
      description: "Deep dive into the theme of 'Diligence' with spirit-filled messages.",
      icon: <FontAwesomeIcon icon={faMicrophone} />,
    },
    {
      time: "11:45 AM",
      title: "Interactive Workshops",
      description: "Breakout sessions focusing on practical skills, academics, and faith.",
      icon: <FontAwesomeIcon icon={faUnity} />,
    },
    {
      time: "01:00 PM",
      title: "Panel Discussion",
      description: "Real conversations led by successful teenage coaches. Ask your burning questions.",
      icon: <FontAwesomeIcon icon={faComments} />,
    },
    {
      time: "02:00 PM",
      title: "Talent Shows & Closing",
      description: "Music, dance, spoken word, and creative expressions from teens.",
      icon: <FontAwesomeIcon icon={faStar} />,
    },
  ];

  return (
    <section className="py-20 px-4 bg-white relative">
      <div className="max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-black text-gray-900 mb-4">Event Schedule</h2>
          <p className="text-xl text-gray-600">A packed day of growth, fun, and connection.</p>
        </motion.div>

        <div className="relative border-l-4 border-green-100 ml-4 md:ml-0 md:border-none">
          {/* Desktop Center Line */}
          <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-green-100"></div>

          <div className="space-y-12">
            {schedule.map((item, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative flex flex-col md:flex-row items-center ${
                  index % 2 === 0 ? "md:flex-row-reverse" : ""
                }`}
              >
                {/* Timeline Dot */}
                <div className="absolute left-[-26px] md:left-1/2 transform md:-translate-x-1/2 w-12 h-12 rounded-full bg-white border-4 border-orange-500 shadow-sm flex items-center justify-center z-10 text-xl text-orange-500">
                  {item.icon}
                </div>

                {/* Content Card */}
                <div className={`ml-8 md:ml-0 w-full md:w-5/12 ${
                  index % 2 === 0 ? "md:pl-12 text-left" : "md:pr-12 md:text-right text-left"
                }`}>
                  <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow hover:border-green-200">
                    <span className="inline-block px-3 py-1 bg-green-100 text-green-800 text-sm font-bold rounded-full mb-3">
                      {item.time}
                    </span>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-600">{item.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}