import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import RoomEntry from "./pages/RoomEntry.jsx";
import Editor from "./pages/Editor.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RoomEntry />} />
        <Route path="/editor/:roomId" element={<Editor />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
