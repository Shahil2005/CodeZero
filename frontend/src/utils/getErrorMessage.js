// Extracts a human-readable message from an Axios error response.
export default function getErrorMessage(error, fallback = 'Something went wrong') {
  const data = error?.response?.data;
  if (data?.errors?.length) return data.errors[0].message;
  if (data?.message) return data.message;
  return error?.message || fallback;
}
