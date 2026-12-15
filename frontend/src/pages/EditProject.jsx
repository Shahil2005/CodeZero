import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getProject, updateProject } from '../services/projectApi';
import useFetch from '../hooks/useFetch';
import ProjectForm from '../components/ProjectForm';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import useToast from '../hooks/useToast';
import getErrorMessage from '../utils/getErrorMessage';

export default function EditProject() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { data, loading, error } = useFetch(() => getProject(id), [id]);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (form) => {
    setSubmitError('');
    try {
      await updateProject(id, form);
      addToast('Project updated');
      navigate(`/projects/${id}`);
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Could not update project'));
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!data) return null;

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-slate-800">Edit project</h1>
      <ProjectForm
        initial={data.project}
        onSubmit={handleSubmit}
        submitLabel="Save changes"
        error={submitError}
      />
    </div>
  );
}
