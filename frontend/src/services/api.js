import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
});


export const registerUser = async (
  name,
  email,
  password
) => {

  const response = await api.post(
    "/register",
    {
      name,
      email,
      password,
    }
  );

  return response.data;
};


export const loginUser = async (
  email,
  password
) => {

  const response = await api.post(
    "/login",
    {
      email,
      password,
    }
  );

  return response.data;
};


export const getDocuments = async () => {

  const token =
    localStorage.getItem("access_token");

  const response = await api.get(
    "/documents",
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};


export const uploadDocument = async (
  file,
  onUploadProgress
) => {

  const token =
    localStorage.getItem("access_token");

  const formData = new FormData();

  formData.append(
    "file",
    file
  );

  const response = await api.post(
    "/documents/upload",
    formData,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },

      onUploadProgress,
    }
  );

  return response.data;
};


export const deleteDocument = async (
  documentId
) => {

  const token =
    localStorage.getItem("access_token");

  const response = await api.delete(
    `/documents/${documentId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

export const chatWithDocument = async (
  documentId,
  question
) => {

  const token =
    localStorage.getItem("access_token");

  const response = await api.post(
    "/chat",
    {
      document_id: documentId,
      question: question,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};
export default api;