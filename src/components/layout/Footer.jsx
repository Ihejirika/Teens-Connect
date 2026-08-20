import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTiktok, faFacebook, faYoutube } from "@fortawesome/free-brands-svg-icons";

export default function Footer() {
    return (
        <footer className="bg-green-950 text-green-50 pt-16 pb-8 border-t-4 border-orange-500 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Main Footer Content */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-12">

                    {/* Column 1: Brand & Mission */}
                    <div>
                        <Link to="/" className="flex items-center gap-2 mb-4">
                            <img
                                src="/favicon.ico"
                                alt="Teens Connect Logo"
                                className="h-10 w-auto bg-white p-1 rounded-md"
                            />
                            <span className="text-2xl font-black text-white tracking-tighter">
                                TEENS CONNECT
                            </span>
                        </Link>
                        <p className="text-green-200/80 text-sm leading-relaxed max-w-sm">
                            A safe, colourful, and Christ-centered space for teenagers to grow in faith, discover their gifts, and connect with peers.
                        </p>
                    </div>

                    {/* Column 2: Quick Links */}
                    <div>
                        <h3 className="text-white font-bold text-lg mb-4">Quick Links</h3>
                        <ul className="space-y-3">
                            <li>
                                <Link to="/" className="text-green-200/80 hover:text-orange-400 transition">Home</Link>
                            </li>
                            <li>
                                <Link to="/about" className="text-green-200/80 hover:text-orange-400 transition">About the Event</Link>
                            </li>
                            <li>
                                <Link to="/register" className="text-green-200/80 hover:text-orange-400 transition">Secure Your Ticket</Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Contact & Socials */}
                    <div>
                        <h3 className="text-white font-bold text-lg mb-4">Connect With Us</h3>
                        <p className="text-green-200/80 text-sm mb-4">
                            Lemaco Hall, Plot 24/26 Ada-George Road, <br />
                            Port Harcourt.
                        </p>

                        {/* Social Media Buttons */}
                        <div className="flex gap-4 mt-6">
                            <a
                                href="https://www.tiktok.com/@teens..connect?is_from_webapp=1&sender_device=pc"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-10 h-10 rounded-full bg-green-900 flex items-center justify-center hover:bg-orange-500 hover:-translate-y-1 transition-all text-white shadow-md"
                            >
                                <FontAwesomeIcon icon={faTiktok} size="lg" />
                            </a>
                            {/* Facebook Link Added Here */}
                            <a
                                href="https://www.facebook.com/reel/2825044907889743"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-10 h-10 rounded-full bg-green-900 flex items-center justify-center hover:bg-orange-500 hover:-translate-y-1 transition-all text-white shadow-md"
                            >
                                <FontAwesomeIcon icon={faFacebook} size="lg" />
                            </a>
                            <a
                                href="https://youtube.com/@teens_connect?si=WSr1eU8gluqBPOEe"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-10 h-10 rounded-full bg-green-900 flex items-center justify-center hover:bg-orange-500 hover:-translate-y-1 transition-all text-white shadow-md"
                            >
                                <FontAwesomeIcon icon={faYoutube} size="lg" />
                            </a>
                        </div>
                    </div>

                </div>

                {/* Bottom Copyright Bar */}
                <div className="pt-8 border-t border-green-800/50 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-green-400/60 text-sm">
                        &copy; {new Date().getFullYear()} Teens Connect. All rights reserved.
                    </p>
                    <p className="text-green-400/60 text-sm flex items-center gap-1">
                        Built by Drexter's Tech.
                    </p>
                </div>

            </div>
        </footer>
    );
}