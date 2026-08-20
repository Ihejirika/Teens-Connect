import { motion } from "framer-motion";
import RegistrationForm from "../components/ui/RegistrationForm";

export default function Register() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col relative z-0">

            {/* Deep Green Curved Background */}
            <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-green-900 to-green-950 rounded-b-[4rem] shadow-lg -z-10"></div>

            <div className="max-w-3xl mx-auto w-full px-4 pt-32 pb-20 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-12"
                >
                    <span className="inline-block bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-bold tracking-wide mb-4 shadow-sm">
                        FREE TICKET
                    </span>
                    {/* Text is back to white so it pops on the dark green */}
                    <h1 className="text-4xl md:text-5xl font-black text-white mb-4 drop-shadow-md">
                        Secure Your Spot
                    </h1>
                    {/* Description is back to light green */}
                    <p className="text-green-100 text-lg max-w-xl mx-auto">
                        Teens Connect 2026 is strictly by ticket registration. Fill out the details below to reserve your seat for the Diligence conference.
                    </p>
                </motion.div>

                {/* The form will naturally overlap the bottom of the green curve */}
                <RegistrationForm />
            </div>
        </div>
    );
}