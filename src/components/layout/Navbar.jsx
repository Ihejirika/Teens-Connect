import { useState } from "react";
import { Link } from "react-router-dom";

export default function Navbar() {
    // This state tracks if the mobile menu is open or closed
    const [isOpen, setIsOpen] = useState(false);

    // A helper function to close the menu when a link is clicked
    const closeMenu = () => setIsOpen(false);

    return (
        <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    {/* Logo / Brand */}
                    <div className="flex-shrink-0 flex items-center">
                        <Link to="/" onClick={closeMenu} className="flex items-center gap-2">
                            <img
                                src="/favicon.ico"
                                alt="Teens Connect Logo"
                                className="h-10 w-auto drop-shadow-sm"
                            />
                            <span className="text-2xl font-black text-green-700 tracking-tighter hidden sm:block">
                                TEENS CONNECT
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex space-x-8 items-center">
                        <Link to="/" className="text-gray-600 hover:text-green-700 font-medium transition">
                            Home
                        </Link>
                        <Link to="/about" className="text-gray-600 hover:text-green-700 font-medium transition">
                            About
                        </Link>
                        <Link to="/gallery" className="text-gray-600 hover:text-green-700 font-medium transition">
                            Gallery
                        </Link>
                        <Link to="/register" className="bg-orange-500 text-white px-6 py-2 rounded-full font-bold hover:bg-orange-600 transition shadow-sm hover:shadow-md">
                            Register
                        </Link>
                    </div>

                    {/* Mobile Menu Button (Hamburger) */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="text-gray-600 hover:text-green-700 focus:outline-none"
                        >
                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {/* Changes icon from hamburger to "X" depending on state */}
                                {isOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                                )}
                            </svg>
                        </button>
                    </div>

                </div>
            </div>

            {/* Mobile Menu Dropdown */}
            {isOpen && (
                <div className="md:hidden bg-white border-b border-gray-100 shadow-lg absolute w-full left-0 top-16">
                    <div className="px-4 pt-2 pb-6 space-y-2 flex flex-col shadow-inner">
                        <Link
                            to="/"
                            onClick={closeMenu}
                            className="block px-3 py-3 rounded-md text-base font-medium text-gray-800 hover:bg-green-50 hover:text-green-700"
                        >
                            Home
                        </Link>
                        <Link
                            to="/about"
                            onClick={closeMenu}
                            className="block px-3 py-3 rounded-md text-base font-medium text-gray-800 hover:bg-green-50 hover:text-green-700"
                        >
                            About
                        </Link>
                        <Link
                            to="/gallery"
                            onClick={closeMenu}
                            className="block px-3 py-3 rounded-md text-base font-medium text-gray-800 hover:bg-green-50 hover:text-green-700"
                        >
                            Gallery
                        </Link>
                        <Link
                            to="/register"
                            onClick={closeMenu}
                            className="block mt-4 px-3 py-3 rounded-md text-base font-bold text-white bg-orange-500 hover:bg-orange-600 text-center shadow-sm"
                        >
                            Secure Your Ticket
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    );
}