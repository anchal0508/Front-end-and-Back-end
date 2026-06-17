import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Home from './site/Home.tsx'
import ProtectedRoutes from './ProtectedRoutes.tsx'
import Dashboard from './site/Dashboard.tsx'
import Login from './site/Login.tsx'
import SignUp from './site/SignUp.tsx'
import ForgotPasswordPage from './site/ForgotPasswordPage.tsx'
import PasswordVerification from './site/PasswordVerification.tsx'
import ExpenseManager from './site/ExpenseManager.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          <Route path='/' element={<Home />} />
          <Route path='/login' element={<Login />} />
          <Route path='/signup' element={<SignUp />} />
          <Route path='/forgotpassword' element={<ForgotPasswordPage />} />
          <Route path='/reset-password/:id' element={<PasswordVerification />} />
          <Route element={<ProtectedRoutes />}>
            <Route path='/dashboard' element={<Dashboard />} />
            <Route path='/expense' element={<ExpenseManager />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
