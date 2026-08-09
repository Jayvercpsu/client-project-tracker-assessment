import { useEffect, useState } from 'react'
import {
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from './api/projects'
import ConfirmDelete from './components/ConfirmDelete'
import ProjectFormModal from './components/ProjectFormModal'
import ProjectList from './components/ProjectList'
import { emptyProject, PRIORITIES, STATUSES } from './constants'

export default function App() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [sortOrder, setSortOrder] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyProject())
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const [confirmDelete, setConfirmDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function loadProjects() {
    setLoading(true)
    setApiError('')
    try {
      const params = {}
      if (search.trim()) params.search = search.trim()
      if (statusFilter) params.status = statusFilter
      if (priorityFilter) params.priority = priorityFilter
      if (sortOrder) {
        params.sortBy = 'due_date'
        params.sortDirection = sortOrder
      }
      const data = await getProjects(params)
      setProjects(data)
    } catch {
      setApiError('Failed to load projects. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(loadProjects, 300)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, priorityFilter, sortOrder])

  useEffect(() => {
    loadProjects()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function openCreate() {
    setEditing(null)
    setForm(emptyProject())
    setFormErrors({})
    setFormOpen(true)
  }

  function openEdit(project) {
    setEditing(project)
    setForm({
      clientName: project.clientName,
      projectName: project.projectName,
      description: project.description ?? '',
      status: project.status,
      priority: project.priority,
      startDate: project.startDate,
      dueDate: project.dueDate,
    })
    setFormErrors({})
    setFormOpen(true)
  }

  function handleFormChange(event) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setFormErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  async function handleFormSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setFormErrors({})
    try {
      if (editing) {
        await updateProject(editing.id, form)
      } else {
        await createProject(form)
      }
      setFormOpen(false)
      await loadProjects()
    } catch (error) {
      if (error.response?.status === 422) {
        setFormErrors(error.response.data.errors ?? {})
      } else {
        setApiError('Failed to save the project. Please try again.')
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleConfirmDelete() {
    setDeleting(true)
    try {
      await deleteProject(confirmDelete.id)
      setConfirmDelete(null)
      await loadProjects()
    } catch {
      setApiError('Failed to delete the project. Please try again.')
      setConfirmDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const selectClass =
    'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500'

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Client Project Tracker</h1>
            <p className="mt-1 text-sm text-slate-600">
              Track client projects, progress, and priorities in one place.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500"
          >
            + New Project
          </button>
        </header>

        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects…"
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className={selectClass}
              >
                <option value="">All Statuses</option>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className={selectClass}
              >
                <option value="">All Priorities</option>
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className={selectClass}
            >
              <option value="">Sort: Default</option>
              <option value="asc">Due Date: Earliest first</option>
              <option value="desc">Due Date: Latest first</option>
            </select>
          </div>

        {apiError && (
          <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {apiError}
            <button type="button" onClick={loadProjects} className="ml-2 font-medium underline">
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center rounded-lg border border-slate-200 bg-white py-16 text-sm text-slate-500">
            Loading projects…
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <p className="text-sm font-medium text-slate-900">No projects found</p>
            <p className="mt-1 text-sm text-slate-500">
              {search || statusFilter || priorityFilter
                ? 'Try adjusting your search or filters, or create a new project.'
                : 'Create your first project to get started.'}
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500"
            >
              + New Project
            </button>
          </div>
        ) : (
          <ProjectList projects={projects} onEdit={openEdit} onDelete={setConfirmDelete} />
        )}
      </div>

      {formOpen && (
        <ProjectFormModal
          title={editing ? 'Edit Project' : 'Create Project'}
          project={form}
          errors={formErrors}
          submitting={saving}
          onChange={handleFormChange}
          onSubmit={handleFormSubmit}
          onClose={() => setFormOpen(false)}
        />
      )}

      {confirmDelete && (
        <ConfirmDelete
          project={confirmDelete}
          deleting={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </div>
  )
}