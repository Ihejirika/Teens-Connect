import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/layout/ScrollToTop";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Register from "./pages/Register";
import Gallery from "./pages/Gallery"; // <-- Import the new Gallery page here
const CheckIn = lazy(() => import("./pages/CheckIn")); // staff-only, loaded on demand
import CustomCursor from "./components/CustomCursor";

function App() {
  return (
    <Router>
      <ScrollToTop />
      <CustomCursor />

      <div className="min-h-screen flex flex-col font-sans text-gray-900 bg-white">
        <Navbar />

        <main className="flex-grow pt-16">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/register" element={<Register />} />
            <Route path="/gallery" element={<Gallery />} /> {/* <-- Add the route here! */}
            <Route path="/checkin" element={<Suspense fallback={null}><CheckIn /></Suspense>} />
          </Routes>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;