import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import NewEmployee from './NewEmployee'
import ProfileImage from './ProfileImage'
import LinkedinHeader from './LinkedinHeader'
import IndexPage from './IndexPage'
import Powerpoint from './Powerpoint'
import SvgCrop from './SvgCrop'

const root = document.getElementById('root')
if (root) {
  createRoot(root).render(
    <StrictMode>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/" element={<IndexPage />} />
          <Route path="/badge" element={<App />} />
          <Route path="/linkedin-banner" element={<LinkedinHeader />} />
          <Route path="/new-employee" element={<NewEmployee />} />
          <Route path="/profile" element={<ProfileImage />} />
          <Route path="/powerpoint" element={<Powerpoint />} />
          <Route path="/svg-crop" element={<SvgCrop />} />
        </Routes>
      </BrowserRouter>
    </StrictMode>
  )
}
