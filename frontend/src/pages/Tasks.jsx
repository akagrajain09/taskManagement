import { useEffect, useState } from 'react'
import { getTasks, getAllTasks, createTask, updateTask, deleteTask } from '../services/api'
import { useAuth } from '../context/AuthContext'

const EMPTY_FORM = { title: '', description: '', status: 'todo', priority: 'medium', dueDate: '' }

const Tasks = () => {
  const { isAdmin } = useAuth()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editTask, setEditTask] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [filterStatus, setFilterStatus] = useState('')

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const res = isAdmin ? await getAllTasks() : await getTasks({ status: filterStatus || undefined })
      setTasks(res.data.data.tasks || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch tasks.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTasks() }, [filterStatus])

  const openCreate = () => { setEditTask(null); setForm(EMPTY_FORM); setShowModal(true) }
  const openEdit = (task) => {
    setEditTask(task)
    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    })
    setShowModal(true)
  }
  const closeModal = () => { setShowModal(false); setEditTask(null); setForm(EMPTY_FORM) }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      const payload = { ...form, dueDate: form.dueDate || undefined }
      if (editTask) {
        await updateTask(editTask._id, payload)
        setSuccess('Task updated successfully!')
      } else {
        await createTask(payload)
        setSuccess('Task created successfully!')
      }
      closeModal()
      fetchTasks()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return
    try {
      await deleteTask(id)
      setSuccess('Task deleted.')
      fetchTasks()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.')
    }
  }

  const badgeStatus = (s) => s === 'todo' ? 'badge-todo' : s === 'in-progress' ? 'badge-progress' : 'badge-done'
  const badgePriority = (p) => `badge-${p}`

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h1 className="page-title">{isAdmin ? '🗂 All Tasks (Admin)' : '✅ My Tasks'}</h1>
        {!isAdmin && <button id="create-task-btn" className="btn btn-primary" onClick={openCreate}>+ New Task</button>}
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Filter */}
      {!isAdmin && (
        <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
          <label className="form-label" style={{ margin: 0 }}>Filter:</label>
          {['', 'todo', 'in-progress', 'done'].map(s => (
            <button
              key={s}
              className={`btn btn-sm ${filterStatus === s ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilterStatus(s)}
            >
              {s === '' ? 'All' : s}
            </button>
          ))}
        </div>
      )}

      {/* Task Table */}
      <div className="card">
        {loading ? (
          <p className="text-muted">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <p>No tasks found.</p>
            {!isAdmin && <button className="btn btn-primary mt-4" onClick={openCreate}>Create your first task</button>}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  {isAdmin && <th>Owner</th>}
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  {!isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {tasks.map(task => (
                  <tr key={task._id}>
                    <td>
                      <strong>{task.title}</strong>
                      {task.description && <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: 2 }}>{task.description}</p>}
                    </td>
                    {isAdmin && <td className="text-muted">{task.user?.name || '—'}<br /><span style={{ fontSize: '0.75rem' }}>{task.user?.email}</span></td>}
                    <td><span className={`badge ${badgeStatus(task.status)}`}>{task.status}</span></td>
                    <td><span className={`badge ${badgePriority(task.priority)}`}>{task.priority}</span></td>
                    <td className="text-muted">{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}</td>
                    {!isAdmin && (
                      <td>
                        <div className="actions">
                          <button className="btn btn-outline btn-sm" onClick={() => openEdit(task)}>Edit</button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(task._id)}>Delete</button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">{editTask ? 'Edit Task' : 'New Task'}</h2>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-title">Title *</label>
                <input id="task-title" className="form-control" name="title" value={form.title} onChange={handleChange} required minLength={3} placeholder="Task title" />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="task-desc">Description</label>
                <textarea id="task-desc" className="form-control" name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Optional description" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="task-status">Status</label>
                  <select id="task-status" className="form-control" name="status" value={form.status} onChange={handleChange}>
                    <option value="todo">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="task-priority">Priority</label>
                  <select id="task-priority" className="form-control" name="priority" value={form.priority} onChange={handleChange}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="task-due">Due Date</label>
                <input id="task-due" className="form-control" type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
                <button id="save-task-btn" type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <><span className="spinner"></span> Saving...</> : editTask ? 'Update Task' : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Tasks
