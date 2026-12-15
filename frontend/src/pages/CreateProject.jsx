import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createProject } from '../services/projectApi';
import ProjectForm from '../components/ProjectForm';
import useToast from '../hooks/useToast';
import getErrorMessage from '../utils/getErrorMessage';

export default function CreateProject() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [error, setError] = useState('');

  const handleSubmit = async (form) => {
    setError('');
    try {
      const res = await createProject(form);
      addToast('Project created');
      navigate(`/projects/${res.data.data.project._id}`);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not create project'));
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-slate-800">New project</h1>
      <ProjectForm onSubmit={handleSubmit} submitLabel="Create project" error={error} />
    </div>
  );
}
