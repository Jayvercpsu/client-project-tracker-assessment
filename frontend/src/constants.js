export const STATUSES = ['Planning', 'In Progress', 'On Hold', 'Completed']
export const PRIORITIES = ['Low', 'Medium', 'High']

export const STATUS_STYLES = {
  Planning: 'bg-slate-100 text-slate-700 ring-slate-200',
  'In Progress': 'bg-blue-50 text-blue-700 ring-blue-200',
  'On Hold': 'bg-amber-50 text-amber-700 ring-amber-200',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
}

export const PRIORITY_STYLES = {
  Low: 'bg-slate-100 text-slate-600 ring-slate-200',
  Medium: 'bg-sky-50 text-sky-700 ring-sky-200',
  High: 'bg-rose-50 text-rose-700 ring-rose-200',
}

export function emptyProject() {
  return {
    clientName: '',
    projectName: '',
    description: '',
    status: 'Planning',
    priority: 'Medium',
    startDate: '',
    dueDate: '',
  }
}