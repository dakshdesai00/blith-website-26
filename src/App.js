import LandingOld from "./pages/landing-old/landing-old";
import Merch from "./pages/merch/merch";
import EventsGallery from "./pages/events-gallery/events-gallery";
import Landing from "./pages/landing/landing";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import CAProgram from "./pages/ca-program/ca-program";
import Register from "./pages/ca-program/register";
import Dashboard from "./pages/ca-program/dashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/landing-old" element={<LandingOld />} />
        <Route path="/merch" element={<Merch />} />
        <Route path="/gallery" element={<EventsGallery />} />
        <Route path="/ca-program" element={<CAProgram />} />
        <Route path="/ca-program/register" element={<Register />} />
        <Route path="/ca-program/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
