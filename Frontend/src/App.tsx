import { Route, Routes } from "react-router";
import Home from "./pages/Home";
import Room from "./pages/Room";
import Lobby from "./pages/Lobby";

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/meeting/:roomId" element={<Room />} />
        <Route path="/meeting/:roomId/lobby" element={<Lobby />} />
      </Routes>
    </>
  );
}

export default App;
