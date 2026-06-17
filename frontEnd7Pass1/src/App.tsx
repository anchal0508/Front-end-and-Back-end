import { useEffect, useState } from "react"
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom"
import API from "./axiosConfig";

interface UserDetails {
  name: string;
  email?: string;
};

function App() {
  const [user, setUser] = useState<UserDetails | null>();
  const location = useLocation();
  const navigation = useNavigate();
  useEffect(() => {
    const verifySession = async () => {
      try {
        const response = await API.get('/users/me');
        
        if (response.status === 200) {
          setUser(response.data.user);
        }
      } catch (error: any) {
        if(error.response && error.response.status === 401){
          ;
        }
        setUser(null);
      }
    }
    verifySession();
  }, [location.pathname]);

 


  const handleLogout = async () => {
    try {
      const response = await API.post('/users/logout');
      if (response.status === 200) {
        setUser(null);
        navigation('/login');
      }

    } catch (error) {
      console.error("Logout failed on server:", error);
      setUser(null);
      navigation('/login');
    }

  };



  return (
    <div className="base-container">
      <nav className="navbar">
        {/* Left Side: Navigation Links */}
        <div className="nav-left">
          <Link to='/' className="nav-link">Home</Link>
          {user && <>
          <Link to='/dashboard' className="nav-link">Dashboard</Link>
          <Link to='/expense' className="nav-link">Expenses</Link>
          </>}
        </div>

        {/* Right Side: User Profile or Login/Signup */}
        <div className="nav-right">
          {user ? (
            <div className="user-profile">
              <div className="user-info">
                <span className="welcome-txt">Welcome, <strong>{user.name}</strong></span>
                {user.email && <span className="email-txt">{user.email}</span>}
              </div>
              <button className="logout-btn" onClick={handleLogout}>LogOut</button>
            </div>
          ) : (
            <div className="auth-links">
              <Link to='/login' className="nav-link">Login</Link>
              <Link to='/signup' className="nav-link">SignUp</Link>
            </div>
          )}
        </div>
      </nav>

      <Outlet />

      <footer>
        <span>@Anchal Koshta </span>| <span>555-Transformation </span>|<span> abcrob.in</span>
      </footer>
    </div>
  )
}

export default App
