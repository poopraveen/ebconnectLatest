import { BrowserRouter, Routes, Route } from 'react-router-dom'
import EhdWelcomePage from './pages/EhdWelcomePage'
import EhdUserInfoPage from './pages/EhdUserInfoPage'
import EhdScreenPage from './pages/EhdScreenPage'
import EhdQuestionsPage from './pages/EhdDeclarePage'
import EhdOtpPage from './pages/EhdOtpPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/ehd" element={<EhdWelcomePage />} />
        <Route path="/ehd/userInfo" element={<EhdUserInfoPage />} />
        <Route path="/ehd/screen" element={<EhdScreenPage />} />
        <Route path="/ehd/questions" element={<EhdQuestionsPage />} />
        <Route path="/ehd/otp" element={<EhdOtpPage />} />
        <Route path="*" element={<EhdWelcomePage />} />
      </Routes>
    </BrowserRouter>
  )
}
