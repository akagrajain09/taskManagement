import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getTasks, getAllUsers } from '../services/api'

const Dashboard = () => {
  const { user, isAdmin } = useAuth()
  const [stats, setStats] = useState({ total: 0, todo: 0, inProgress: 0, done: 0 })
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const taskRes = await getTasks()
        const tasks = taskRes.data.data.tasks || []
        setStats({
          total: tasks.length,
          todo: tasks.filter(t => t.status === 'todo').length,
          inProgress: tasks.filter(t => t.status === 'in-progress').length,
          done: tasks.filter(t => t.status === 'done').length,
        })

        if (isAdmin) {
          const usersRes = await getAllUsers()
          setUsers(usersRes.data.data.users || [])
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [isAdmin])

  if (loading) return <div className="page-wrapper text-muted">Loading dashboard...</div>

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div>
          <h1 className="page-title">👋 Hello, {user?.name}</h1>
          <p className="text-muted">Role: <span className={`badge badge-${user?.role}`}>{user?.role}</span></p>
        </div>
        <Link to="/tasks" className="btn btn-primary">+ New Task</Link>
      </div>

      {/* Task Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.total}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: '#64748b' }}>{stats.todo}</div>
          <div className="stat-label">To Do</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: '#1d4ed8' }}>{stats.inProgress}</div>
          <div className="stat-label">In Progress</div>
        </div>
        <div className="stat-card">
          <div className="stat-number" style={{ color: '#16a34a' }}>{stats.done}</div>
          <div className="stat-label">Done</div>
        </div>
      </div>

      {/* Admin: User Table */}
      {isAdmin && (
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>All Users ({users.length})</h2>
          {users.length === 0 ? (
            <p className="text-muted">No users found.</p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                      <td>
                        <span className={`badge ${u.isActive ? 'badge-done' : 'badge-high'}`}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="text-muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* User: Quick links */}
      {!isAdmin && (
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>Quick Actions</h2>
          <p className="text-muted" style={{ marginBottom: 16 }}>Manage your tasks from the Tasks page.</p>
          <Link to="/tasks" className="btn btn-primary">Go to My Tasks →</Link>
        </div>
      )}
    </div>
  )
}

export default Dashboard
