import { useState } from 'react';
import Input from './Input';
import Textarea from './Textarea';
import Select from './Select';
import Button from './Button';
import ErrorMessage from './ErrorMessage';
import { TASK_STATUS, TASK_PRIORITY } from '../utils/constants';

export default function TaskForm({ initial = {}, members = [], onSubmit, submitLabel = 'Save', error }) {
  const [form, setForm] = useState({
    title: initial.title || '',
    description: initial.description || '',
    status: initial.status || 'Todo',
    priority: initial.priority || 'Medium',
    assignedTo: initial.assignedTo?._id || '',
    dueDate: initial.dueDate ? initial.dueDate.slice(0, 10) : '',
  });
  const [fieldError, setFieldError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const assigneeOptions = [
    { value: '', label: 'Unassigned' },
    ...members.map((m) => ({ value: m._id, label: m.name })),
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFieldError('Title is required');
      return;
    }
    setFieldError('');
    setLoading(true);
    try {
      await onSubmit({
        title: form.title,
        description: form.description,
        status: form.status,
        priority: form.priority,
        assignedTo: form.assignedTo || null,
        dueDate: form.dueDate || null,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <ErrorMessage message={error} />
      <Input label="Title" name="title" value={form.title} onChange={onChange} error={fieldError} />
      <Textarea
        label="Description"
        name="description"
        rows={4}
        value={form.description}
        onChange={onChange}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select label="Status" name="status" value={form.status} onChange={onChange} options={TASK_STATUS} />
        <Select
          label="Priority"
          name="priority"
          value={form.priority}
          onChange={onChange}
          options={TASK_PRIORITY}
        />
        <Select
          label="Assignee"
          name="assignedTo"
          value={form.assignedTo}
          onChange={onChange}
          options={assigneeOptions}
        />
        <Input label="Due date" name="dueDate" type="date" value={form.dueDate} onChange={onChange} />
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? 'Saving...' : submitLabel}
      </Button>
    </form>
  );
}
