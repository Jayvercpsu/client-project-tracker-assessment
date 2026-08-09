import { PRIORITIES, STATUSES } from '../constants'

const FIELDS = [
  { name: 'clientName', label: 'Client Name', type: 'text', required: true },
  { name: 'projectName', label: 'Project Name', type: 'text', required: true },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'status', label: 'Status', type: 'select', options: STATUSES, required: true },
  { name: 'priority', label: 'Priority', type: 'select', options: PRIORITIES, required: true },
  { name: 'startDate', label: 'Start Date', type: 'date', required: true },
  { name: 'dueDate', label: 'Due Date', type: 'date', required: true },
]

const inputClass =
  'block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500'
const labelClass = 'block text-sm font-medium text-slate-700'

function Field({ field, value, error, onChange }) {
  return (
    <div className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
      <label htmlFor={field.name} className={labelClass}>
        {field.label}
        {field.required && <span className="text-rose-500"> *</span>}
      </label>
      {field.type === 'select' ? (
        <select
          id={field.name}
          name={field.name}
          value={value}
          onChange={onChange}
          className={inputClass}
        >
          {field.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea
          id={field.name}
          name={field.name}
          rows={3}
          value={value}
          onChange={onChange}
          className={`${inputClass} mt-1`}
        />
      ) : (
        <input
          id={field.name}
          type={field.type}
          name={field.name}
          value={value}
          onChange={onChange}
          className={`${inputClass} mt-1`}
        />
      )}
      {error && <p className="mt-1 text-sm text-rose-600">{error}</p>}
    </div>
  )
}

export default function ProjectForm({ project, errors, onChange, onSubmit, onCancel, submitting }) {
  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <Field
            key={field.name}
            field={field}
            value={project[field.name]}
            error={errors[field.name]}
            onChange={onChange}
          />
        ))}
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Saving…' : 'Save Project'}
        </button>
      </div>
    </form>
  )
}