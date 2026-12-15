import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getProject } from '../services/projectApi';
import { createTask } from '../services/taskApi';
import useFetch from '../hooks/useFetch';
import TaskForm from '../components/TaskForm';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import useToast from '../hooks/useToast';
import getErrorMessage from '../utils/getErrorMessage';

export default function CreateTask() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { data, loading, error } = useFetch(() => getProject(projectId), [projectId]);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (payload) => {
    setSubmitError('');
    try {
      const res = await createTask(projectId, payload);
      addToast('Task created');
      navigate(`/tasks/${res.data.data.task._id}`);
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Could not create task'));
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  const members = [data.project.owner, ...data.project.members];

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-slate-800">New task</h1>
      <TaskForm
        members={members}
        onSubmit={handleSubmit}
        submitLabel="Create task"
        error={submitError}
      />
    </div>
  );
}
