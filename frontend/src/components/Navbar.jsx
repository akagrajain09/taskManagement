import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <Link to="/dashboard" className="navbar-brand">⚡ PrimeTrade</Link>
      {user ? (
        <div className="navbar-nav">
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
          <Link to="/tasks" className="nav-link">Tasks</Link>
          <span className="nav-badge">{user.name} · {user.role}</span>
          {isAdmin && <span className="nav-badge" style={{ background: '#e0e7ff', color: '#4338ca' }}>Admin</span>}
          <button className="btn btn-outline btn-sm" onClick={handleLogout}>Logout</button>
        </div>
      ) : (
        <div className="navbar-nav">
          <Link to="/login" className="nav-link">Login</Link>
          <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
        </div>
      )}
    </nav>
  )
}

export default Navbar
