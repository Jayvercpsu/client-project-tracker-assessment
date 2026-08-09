import { PriorityBadge, StatusBadge } from './Badge'

export default function ProjectList({ projects, onEdit, onDelete }) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              {['Client', 'Project', 'Status', 'Priority', 'Due Date', 'Actions'].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {projects.map((project) => (
              <tr key={project.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-sm font-medium text-slate-900">{project.clientName}</td>
                <td className="px-4 py-3 text-sm text-slate-700">
                  <div className="font-medium text-slate-900">{project.projectName}</div>
                  {project.description && (
                    <div className="max-w-[300px] truncate text-xs text-slate-500">
                      {project.description}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={project.status} />
                </td>
                <td className="px-4 py-3">
                  <PriorityBadge priority={project.priority} />
                </td>
                <td className="px-4 py-3 text-sm whitespace-nowrap text-slate-700">
                  {project.dueDate}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(project)}
                      className="rounded-md px-2 py-1 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(project)}
                      className="rounded-md px-2 py-1 text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}