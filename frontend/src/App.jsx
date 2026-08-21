import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import LostFound from "./pages/LostFound";
import Notices from "./pages/Notices";
import Clubs from "./pages/Clubs";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lost-found" element={<LostFound />} />
          <Route path="/notices" element={<Notices />} />
          <Route path="/clubs" element={<Clubs />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
