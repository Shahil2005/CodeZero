import { useState } from 'react';
import Input from './Input';
import Textarea from './Textarea';
import Button from './Button';
import ErrorMessage from './ErrorMessage';

export default function ProjectForm({ initial = {}, onSubmit, submitLabel = 'Save', error }) {
  const [form, setForm] = useState({
    name: initial.name || '',
    description: initial.description || '',
  });
  const [fieldError, setFieldError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFieldError('Project name is required');
      return;
    }
    setFieldError('');
    setLoading(true);
    try {
      await onSubmit(form);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <ErrorMessage message={error} />
      <Input
        label="Name"
        name="name"
        value={form.name}
        onChange={onChange}
        error={fieldError}
      />
      <Textarea
        label="Description"
        name="description"
        rows={4}
        value={form.description}
        onChange={onChange}
      />
      <Button type="submit" disabled={loading}>
        {loading ? 'Saving...' : submitLabel}
      </Button>
    </form>
  );
}
