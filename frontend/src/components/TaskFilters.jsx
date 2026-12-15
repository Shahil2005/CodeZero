import Input from './Input';
import Select from './Select';
import { TASK_STATUS, TASK_PRIORITY } from '../utils/constants';

const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Created date' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
];

const ORDER_OPTIONS = [
  { value: 'desc', label: 'Descending' },
  { value: 'asc', label: 'Ascending' },
];

export default function TaskFilters({ filters, onChange, members = [] }) {
  const update = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Input
        placeholder="Search by title..."
        value={filters.search}
        onChange={(e) => update('search', e.target.value)}
      />
      <Select
        value={filters.status}
        onChange={(e) => update('status', e.target.value)}
        options={[{ value: '', label: 'All statuses' }, ...TASK_STATUS]}
      />
      <Select
        value={filters.priority}
        onChange={(e) => update('priority', e.target.value)}
        options={[{ value: '', label: 'All priorities' }, ...TASK_PRIORITY]}
      />
      <Select
        value={filters.assignedTo}
        onChange={(e) => update('assignedTo', e.target.value)}
        options={[
          { value: '', label: 'Anyone' },
          ...members.map((m) => ({ value: m._id, label: m.name })),
        ]}
      />
      <Select
        value={filters.sortBy}
        onChange={(e) => update('sortBy', e.target.value)}
        options={SORT_OPTIONS}
      />
      <Select
        value={filters.order}
        onChange={(e) => update('order', e.target.value)}
        options={ORDER_OPTIONS}
      />
    </div>
  );
}
