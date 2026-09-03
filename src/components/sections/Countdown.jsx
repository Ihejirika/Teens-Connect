import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function Countdown() {
    // Set your target date here (Format: YYYY-MM-DDTHH:MM:SS)
    const targetDate = new Date("2027-10-24T09:00:00");

    const calculateTimeLeft = () => {
        const difference = +targetDate - +new Date();
        let timeLeft = {};

        if (difference > 0) {
            timeLeft = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60)
            };
        } else {
            // Event has started
            timeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };
        }
        return timeLeft;
    };

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
        const timer = setTimeout(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);
        return () => clearTimeout(timer);
    });

    // Reusable UI block matching the brand's green and orange
    const TimeBlock = ({ value, label }) => (
        <div className="bg-green-800/60 rounded-2xl p-4 md:p-8 w-24 md:w-36 flex flex-col items-center justify-center border border-green-700 shadow-xl backdrop-blur-md transition transform hover:-translate-y-1 hover:shadow-orange-500/20">
            <span className="text-4xl md:text-6xl font-black text-orange-400 mb-2 drop-shadow-md">
                {String(value).padStart(2, '0')}
            </span>
            <span className="text-xs md:text-sm text-green-100 uppercase tracking-widest font-semibold">{label}</span>
        </div>
    );

    return (
        <section className="bg-green-900 py-24 px-4 flex flex-col items-center justify-center text-center relative overflow-hidden border-b-[8px] border-orange-500">
            {/* Subtle orange background glow to make the green pop */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-orange-500/10 blur-[100px] rounded-full pointer-events-none"></div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6 }}
                className="relative z-10"
            >
                <p className="text-orange-400 text-sm md:text-base font-bold tracking-[0.2em] uppercase mb-4 drop-shadow-sm">
                    The Countdown Is On
                </p>
                <h2 className="text-white text-3xl md:text-5xl font-black uppercase tracking-wider mb-12 drop-shadow-lg">
                    See You There!
                </h2>

                <div className="flex flex-wrap justify-center gap-4 md:gap-6">
                    <TimeBlock value={timeLeft.days} label="Days" />
                    <TimeBlock value={timeLeft.hours} label="Hours" />
                    <TimeBlock value={timeLeft.minutes} label="Mins" />
                    <TimeBlock value={timeLeft.seconds} label="Secs" />
                </div>
            </motion.div>
        </section>
    );
}