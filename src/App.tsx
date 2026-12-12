import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Portfolio from './studio/Portfolio';
export default function App() {
  return <BrowserRouter><Routes>
    <Route path="/" element={<Portfolio />} />
    <Route path="/myworks" element={<Portfolio workFirst />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></BrowserRouter>;
}
