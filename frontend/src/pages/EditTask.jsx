import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getTask, updateTask } from '../services/taskApi';
import useFetch from '../hooks/useFetch';
import TaskForm from '../components/TaskForm';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import useToast from '../hooks/useToast';
import getErrorMessage from '../utils/getErrorMessage';

export default function EditTask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { data, loading, error } = useFetch(() => getTask(id), [id]);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (payload) => {
    setSubmitError('');
    try {
      await updateTask(id, payload);
      addToast('Task updated');
      navigate(`/tasks/${id}`);
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Could not update task'));
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const { task } = data;
  const members = [task.project.owner, ...task.project.members];

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-slate-800">Edit task</h1>
      <TaskForm
        initial={task}
        members={members}
        onSubmit={handleSubmit}
        submitLabel="Save changes"
        error={submitError}
      />
    </div>
  );
}
