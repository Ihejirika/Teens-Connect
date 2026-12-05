import { useState } from "react";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheckCircle, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { supabase } from "../../utils/supabase";
import TicketCard from "./TicketCard";

export default function RegistrationForm() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [ticket, setTicket] = useState(null); // { ticket_code, full_name, already_registered }
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        age: "",
        gender: "select"
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        if (formData.gender === "select") {
            alert("Please select a gender.");
            setIsSubmitting(false);
            return;
        }

        try {
            // Saves the registration and returns a unique ticket code (see backend/supabase/migrations)
            const { data, error } = await supabase.rpc("register_attendee", {
                p_full_name: formData.fullName,
                p_email: formData.email,
                p_phone: formData.phone,
                p_age: parseInt(formData.age, 10),
                p_gender: formData.gender,
            });

            if (error) {
                console.error("Supabase error:", error.message);
                alert("Registration failed: " + error.message);
            } else {
                setTicket(data);
            }
        } catch (error) {
            console.error("Network error:", error);
            alert("Failed to connect to the database. Check your internet connection.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (ticket) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-6 md:p-10 rounded-3xl shadow-xl border border-green-100 text-center"
            >
                <FontAwesomeIcon icon={faCheckCircle} className="text-5xl text-green-500 mb-4" />
                <h3 className="text-3xl font-black text-gray-900 mb-2">
                    {ticket.already_registered ? "You're Already Registered!" : "You're All Set!"}
                </h3>
                <p className="text-gray-600 mb-8">
                    {ticket.already_registered
                        ? "We found your existing registration. Here's your ticket again."
                        : "Your registration was successful. We can't wait to see you in your blue jeans!"}
                </p>
                {!ticket.already_registered && (
                    <p className="text-sm text-gray-500 -mt-6 mb-8">
                        We've also emailed this ticket to {formData.email}. Check your spam folder if it isn't there in a few minutes.
                    </p>
                )}

                <TicketCard fullName={ticket.full_name} ticketCode={ticket.ticket_code} />

                <button
                    onClick={() => {
                        setTicket(null);
                        setFormData({ fullName: "", email: "", phone: "", age: "", gender: "select" });
                    }}
                    className="mt-8 text-orange-600 font-bold hover:text-orange-700 transition underline"
                >
                    Register another teenager
                </button>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-gray-100"
        >
            <form onSubmit={handleSubmit} className="space-y-6">

                {/* Full Name */}
                <div>
                    <label htmlFor="fullName" className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                    <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        required
                        value={formData.fullName}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition"
                        placeholder="John Doe"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Email */}
                    <div>
                        <label htmlFor="email" className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            required
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition"
                            placeholder="hello@example.com"
                        />
                    </div>

                    {/* Phone Number */}
                    <div>
                        <label htmlFor="phone" className="block text-sm font-bold text-gray-700 mb-2">Phone Number</label>
                        <input
                            type="tel"
                            id="phone"
                            name="phone"
                            required
                            value={formData.phone}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition"
                            placeholder="0801 234 5678"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Age Group */}
                    <div>
                        <label htmlFor="age" className="block text-sm font-bold text-gray-700 mb-2">Age</label>
                        <input
                            type="number"
                            id="age"
                            name="age"
                            min="13"
                            max="19"
                            required
                            value={formData.age}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition"
                            placeholder="13-19"
                        />
                    </div>

                    {/* Gender */}
                    <div>
                        <label htmlFor="gender" className="block text-sm font-bold text-gray-700 mb-2">Gender</label>
                        <select
                            id="gender"
                            name="gender"
                            value={formData.gender}
                            onChange={handleChange}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition bg-white"
                        >
                            <option value="select" disabled>Select Gender</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                        </select>
                    </div>
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-orange-500 text-white font-bold text-lg py-4 rounded-xl hover:bg-orange-600 transition shadow-md disabled:bg-orange-400 disabled:cursor-not-allowed flex justify-center items-center gap-2 mt-4"
                >
                    {isSubmitting ? (
                        <>
                            <FontAwesomeIcon icon={faSpinner} spin />
                            Processing...
                        </>
                    ) : (
                        "Complete Registration"
                    )}
                </button>

            </form>
        </motion.div>
    );
}