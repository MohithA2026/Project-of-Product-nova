import { useEffect, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  FileText,
  LayoutDashboard,
  MessageSquare,
  Upload,
  LogOut,
  CheckCircle,
  Clock,
  AlertCircle,
  File,
  Trash2,
  Menu,
  X,
  Loader2,
} from "lucide-react";

import {
  registerUser,
  loginUser,
  getDocuments,
  uploadDocument,
  deleteDocument,
  chatWithDocument,
} from "./services/api";


/* =========================
   LOGIN
========================= */

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await loginUser(
        email,
        password
      );

      localStorage.setItem(
        "access_token",
        data.access_token
      );

      navigate("/dashboard");

    } catch (error) {
      setError(
        error.response?.data?.detail ||
        "Unable to login"
      );
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="auth-page">

      <div className="auth-card">

        <div className="logo">
          AI
        </div>

        <h1>Document Chat</h1>

        <p className="subtitle">
          Chat with your documents using AI
        </p>

        <form onSubmit={handleLogin}>

          <label>Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            required
          />

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Logging in..."
              : "Login"}
          </button>

        </form>

        <p className="register-text">
          Don't have an account?{" "}

          <Link to="/register">
            Register
          </Link>
        </p>

      </div>

    </div>
  );
}


/* =========================
   REGISTER
========================= */

function Register() {

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [loading, setLoading] = useState(false);


  const handleRegister = async (event) => {

    event.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {

      await registerUser(
        name,
        email,
        password
      );

      setSuccess(
        "Registration successful! Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1200);

    } catch (error) {

      setError(
        error.response?.data?.detail ||
        "Unable to register"
      );

    } finally {

      setLoading(false);

    }
  };


  return (
    <div className="auth-page">

      <div className="auth-card">

        <div className="logo">
          AI
        </div>

        <h1>Create Account</h1>

        <p className="subtitle">
          Start chatting with your documents
        </p>

        <form onSubmit={handleRegister}>

          <label>Name</label>

          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
            required
          />

          <label>Email</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) =>
              setEmail(event.target.value)
            }
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(event) =>
              setPassword(event.target.value)
            }
            required
            minLength={6}
          />

          {error && (
            <p className="error-message">
              {error}
            </p>
          )}

          {success && (
            <p className="success-message">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Creating account..."
              : "Create Account"}
          </button>

        </form>

        <p className="register-text">

          Already have an account?{" "}

          <Link to="/login">
            Login
          </Link>

        </p>

      </div>

    </div>
  );
}


/* =========================
   SIDEBAR
========================= */

function Sidebar({ mobileOpen, setMobileOpen }) {

  const navigate = useNavigate();
  const location = useLocation();


  const handleLogout = () => {

    localStorage.removeItem(
      "access_token"
    );

    navigate("/login");

  };


  const closeMobile = () => {
    if (setMobileOpen) {
      setMobileOpen(false);
    }
  };


  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeMobile}
        />
      )}

      <aside
        className={`sidebar ${
          mobileOpen ? "sidebar-open" : ""
        }`}
      >

        <div className="sidebar-header">

          <div className="brand-icon">
            AI
          </div>

          <div>
            <h2>DocuAI</h2>
            <span>Document Intelligence</span>
          </div>

          <button
            className="mobile-close"
            onClick={closeMobile}
          >
            <X size={20} />
          </button>

        </div>


        <nav className="sidebar-nav">

          <Link
            to="/dashboard"
            onClick={closeMobile}
            className={
              location.pathname === "/dashboard"
                ? "nav-item active"
                : "nav-item"
            }
          >
            <LayoutDashboard size={19} />
            <span>Dashboard</span>
          </Link>


          <Link
            to="/documents"
            onClick={closeMobile}
            className={
              location.pathname === "/documents"
                ? "nav-item active"
                : "nav-item"
            }
          >
            <FileText size={19} />
            <span>Documents</span>
          </Link>


          <Link
            to="/chat"
            onClick={closeMobile}
            className={
              location.pathname === "/chat"
                ? "nav-item active"
                : "nav-item"
            }
          >
            <MessageSquare size={19} />
            <span>Chat</span>
          </Link>

        </nav>


        <div className="sidebar-bottom">

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

        </div>

      </aside>
    </>
  );
}


/* =========================
   STAT CARD
========================= */

function StatCard({
  title,
  value,
  icon,
  description,
}) {

  return (
    <div className="stat-card">

      <div className="stat-top">

        <div className="stat-icon">
          {icon}
        </div>

      </div>

      <div className="stat-value">
        {value}
      </div>

      <div className="stat-title">
        {title}
      </div>

      <div className="stat-description">
        {description}
      </div>

    </div>
  );
}


/* =========================
   DOCUMENT STATUS
========================= */

function StatusBadge({ status }) {

  if (status === "completed") {

    return (
      <span className="status completed">
        <CheckCircle size={14} />
        Completed
      </span>
    );

  }

  if (status === "processing") {

    return (
      <span className="status processing">
        <Clock size={14} />
        Processing
      </span>
    );

  }

  if (status === "failed") {

    return (
      <span className="status failed">
        <AlertCircle size={14} />
        Failed
      </span>
    );

  }

  return (
    <span className="status">
      {status}
    </span>
  );
}


/* =========================
   DASHBOARD
========================= */

function Dashboard() {

  const [documents, setDocuments] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [mobileOpen, setMobileOpen] =
    useState(false);


  const loadDocuments = async () => {

    try {

      setLoading(true);
      setError("");

      const data = await getDocuments();

      setDocuments(data);

    } catch (error) {

      console.error(error);

      setError(
        error.response?.data?.detail ||
        "Unable to load documents"
      );

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {
    loadDocuments();
  }, []);


  const totalDocuments =
    documents.length;


  const completedDocuments =
    documents.filter(
      (doc) => doc.status === "completed"
    ).length;


  const processingDocuments =
    documents.filter(
      (doc) => doc.status === "processing"
    ).length;


  const failedDocuments =
    documents.filter(
      (doc) => doc.status === "failed"
    ).length;


  return (
    <div className="app-layout">

      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />


      <main className="main-content">

        <header className="topbar">

          <button
            className="mobile-menu"
            onClick={() =>
              setMobileOpen(true)
            }
          >
            <Menu size={22} />
          </button>


          <div className="topbar-title">

            <h1>Dashboard</h1>

            <p>
              Manage your documents and conversations
            </p>

          </div>


          <div className="profile">

            <div className="profile-avatar">
              M
            </div>

            <div className="profile-info">

              <strong>Mohith</strong>

              <span>Document User</span>

            </div>

          </div>

        </header>


        <section className="dashboard-content">

          <div className="welcome-section">

            <div>

              <h2>
                Welcome back, Mohith 👋
              </h2>

              <p>
                Here's an overview of your documents.
              </p>

            </div>


            <Link
              to="/documents"
              className="primary-button"
            >
              <Upload size={18} />
              Upload Document
            </Link>

          </div>


          {error && (
            <div className="dashboard-error">
              <AlertCircle size={18} />
              {error}
            </div>
          )}


          <div className="stats-grid">

            <StatCard
              title="Total Documents"
              value={totalDocuments}
              icon={<FileText size={22} />}
              description="All uploaded documents"
            />

            <StatCard
              title="Completed"
              value={completedDocuments}
              icon={<CheckCircle size={22} />}
              description="Ready to chat"
            />

            <StatCard
              title="Processing"
              value={processingDocuments}
              icon={<Clock size={22} />}
              description="Currently processing"
            />

            <StatCard
              title="Failed"
              value={failedDocuments}
              icon={<AlertCircle size={22} />}
              description="Needs attention"
            />

          </div>


          <section className="dashboard-section">

            <div className="section-header">

              <div>

                <h3>Recent Documents</h3>

                <p>
                  Your latest uploaded files
                </p>

              </div>

              <Link to="/documents">
                View all
              </Link>

            </div>


            <div className="document-table">

              {loading ? (

                <div className="empty-state">
                  <div className="loader" />
                  <p>Loading documents...</p>
                </div>

              ) : documents.length === 0 ? (

                <div className="empty-state">

                  <div className="empty-icon">
                    <FileText size={25} />
                  </div>

                  <h4>No documents yet</h4>

                  <p>
                    Upload your first document to start chatting with it.
                  </p>

                  <Link
                    to="/documents"
                    className="secondary-button"
                  >
                    Upload Document
                  </Link>

                </div>

              ) : (

                documents
                  .slice(0, 5)
                  .map((document) => (

                    <div
                      className="document-row"
                      key={document.id}
                    >

                      <div className="document-info">

                        <div className="file-icon">
                          <File size={20} />
                        </div>

                        <div>

                          <strong>
                            {document.filename}
                          </strong>

                          <span>
                            {document.file_type.toUpperCase()}
                            {" • "}
                            {document.chunk_count} chunks
                          </span>

                        </div>

                      </div>


                      <StatusBadge
                        status={document.status}
                      />

                    </div>

                  ))

              )}

            </div>

          </section>


          <section className="conversation-preview">

            <div className="section-header">

              <div>

                <h3>Recent Conversations</h3>

                <p>
                  Continue where you left off
                </p>

              </div>

            </div>


            <div className="conversation-empty">

              <div className="conversation-icon">
                <MessageSquare size={22} />
              </div>

              <div>

                <h4>No conversations yet</h4>

                <p>
                  Upload a document and start asking questions.
                </p>

              </div>

            </div>

          </section>

        </section>

      </main>

    </div>
  );
}


/* =========================
   PLACEHOLDER PAGES
========================= */

function Documents() {
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState("");

  const loadDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDocuments();

      setDocuments(data);
    } catch (error) {
      setError(
        error.response?.data?.detail ||
        "Unable to load documents."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      ".pdf",
      ".docx",
      ".txt",
    ];

    const extension =
      "." +
      file.name
        .split(".")
        .pop()
        .toLowerCase();

    if (!allowedTypes.includes(extension)) {
      setError(
        "Only PDF, DOCX and TXT files are supported."
      );

      event.target.value = "";
      return;
    }

    try {
      setUploading(true);
      setError("");

      await uploadDocument(file);

      await loadDocuments();
    } catch (error) {
      setError(
        error.response?.data?.detail ||
        "Unable to upload document."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const handleDelete = async (documentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    try {
      setDeleting(documentId);
      setError("");

      await deleteDocument(documentId);

      setDocuments((previous) =>
        previous.filter(
          (document) =>
            document.id !== documentId
        )
      );
    } catch (error) {
      setError(
        error.response?.data?.detail ||
        "Unable to delete document."
      );
    } finally {
      setDeleting(null);
    }
  };

  const handleChat = (documentId) => {
    navigate(
      `/chat?document=${documentId}`
    );
  };

  return (
    <div className="app-layout">

      <Sidebar />

      <main className="main-content">

        <header className="topbar">

          <div className="topbar-title">
            <h1>Documents</h1>

            <p>
              Manage your uploaded documents
            </p>
          </div>

          <label className="upload-button">

            <Upload size={18} />

            {uploading
              ? "Uploading..."
              : "Upload Document"}

            <input
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={handleUpload}
              disabled={uploading}
              hidden
            />

          </label>

        </header>


        <section className="documents-page">

          {error && (
            <div className="dashboard-error">
              <AlertCircle size={18} />
              {error}
            </div>
          )}


          <div className="documents-card">

            <div className="documents-card-header">

              <div>
                <h2>
                  Your Documents
                </h2>

                <p>
                  {documents.length} document
                  {documents.length !== 1
                    ? "s"
                    : ""}{" "}
                  uploaded
                </p>
              </div>

            </div>


            {loading ? (

              <div className="documents-empty">
                <Loader2
                  size={30}
                  className="spin"
                />

                <p>
                  Loading documents...
                </p>
              </div>

            ) : documents.length === 0 ? (

              <div className="documents-empty">

                <div className="empty-icon">
                  <FileText size={28} />
                </div>

                <h3>
                  No documents yet
                </h3>

                <p>
                  Upload a PDF, DOCX or TXT
                  document to get started.
                </p>

              </div>

            ) : (

              <div className="document-list">

                {documents.map((document) => (

                  <div
                    className="document-row"
                    key={document.id}
                  >

                    <div className="document-icon">
                      <FileText size={22} />
                    </div>


                    <div className="document-info">

                      <h3>
                        {document.filename}
                      </h3>

                      <p>
                        {document.file_type
                          ?.toUpperCase()}{" "}
                        •{" "}
                        {document.chunk_count || 0}{" "}
                        chunk
                        {document.chunk_count !== 1
                          ? "s"
                          : ""}
                      </p>

                    </div>


                    <div
                      className={`status-badge ${
                        document.status
                      }`}
                    >

                      {document.status ===
                      "completed" ? (
                        <>
                          <CheckCircle
                            size={14}
                          />
                          Completed
                        </>
                      ) : document.status ===
                        "failed" ? (
                        <>
                          <AlertCircle
                            size={14}
                          />
                          Failed
                        </>
                      ) : (
                        <>
                          <Clock
                            size={14}
                          />
                          Processing
                        </>
                      )}

                    </div>


                    <div className="document-actions">

                      <button
                        className="secondary-action"
                        onClick={() =>
                          handleChat(
                            document.id
                          )
                        }
                        disabled={
                          document.status !==
                          "completed"
                        }
                      >

                        <MessageSquare
                          size={16}
                        />

                        Chat

                      </button>


                      <button
                        className="delete-action"
                        onClick={() =>
                          handleDelete(
                            document.id
                          )
                        }
                        disabled={
                          deleting ===
                          document.id
                        }
                      >

                        {deleting ===
                        document.id ? (
                          <Loader2
                            size={16}
                            className="spin"
                          />
                        ) : (
                          <Trash2
                            size={16}
                          />
                        )}

                        Delete

                      </button>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>

        </section>

      </main>

    </div>
  );
}


function Chat() {

  const [documents, setDocuments] = useState([]);

  const [selectedDocument, setSelectedDocument] =
    useState("");

  const [question, setQuestion] =
    useState("");

  const [messages, setMessages] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [sending, setSending] =
    useState(false);

  const [error, setError] =
    useState("");

  const [mobileOpen, setMobileOpen] =
    useState(false);


  useEffect(() => {

    const loadDocuments = async () => {

      try {

        const data =
          await getDocuments();

        const completed =
          data.filter(
            (doc) =>
              doc.status === "completed"
          );

        setDocuments(completed);

        if (completed.length > 0) {

          setSelectedDocument(
            completed[0].id
          );

        }

      } catch (error) {

        setError(
          error.response?.data?.detail ||
          "Unable to load documents."
        );

      } finally {

        setLoading(false);

      }
    };


    loadDocuments();

  }, []);


  const handleSend = async () => {

    const trimmedQuestion =
      question.trim();

    if (
      !trimmedQuestion ||
      !selectedDocument ||
      sending
    ) {

      return;

    }


    const userMessage = {

      id:
        Date.now(),

      role:
        "user",

      content:
        trimmedQuestion,

    };


    setMessages(
      (previous) => [
        ...previous,
        userMessage,
      ]
    );

    setQuestion("");
    setError("");
    setSending(true);


    try {

      const response =
        await chatWithDocument(
          selectedDocument,
          trimmedQuestion
        );


      const assistantMessage = {

        id:
          Date.now() + 1,

        role:
          "assistant",

        content:
          response.answer,

        sources:
          response.sources || [],

      };


      setMessages(
        (previous) => [
          ...previous,
          assistantMessage,
        ]
      );


    } catch (error) {

      setError(
        error.response?.data?.detail ||
        "Unable to get an answer."
      );

    } finally {

      setSending(false);

    }

  };


  const handleKeyDown = (event) => {

    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {

      event.preventDefault();

      handleSend();

    }

  };


  const selectedDocumentData =
    documents.find(
      (doc) =>
        doc.id === selectedDocument
    );


  return (

    <div className="app-layout">

      <Sidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />


      <main className="main-content">

        <header className="topbar">

          <button
            className="mobile-menu"
            onClick={() =>
              setMobileOpen(true)
            }
          >
            <Menu size={22} />
          </button>


          <div className="topbar-title">

            <h1>
              Document Chat
            </h1>

            <p>
              Ask questions about your documents
            </p>

          </div>


          <div className="profile">

            <div className="profile-avatar">
              M
            </div>

            <div className="profile-info">

              <strong>
                Mohith
              </strong>

              <span>
                Document User
              </span>

            </div>

          </div>

        </header>


        <section className="chat-page">


          <div className="chat-header">

            <div>

              <h2>
                AI Document Assistant
              </h2>

              <p>
                Ask questions and get answers
                grounded in your document.
              </p>

            </div>


            <div className="document-selector">

              <FileText size={18} />

              <select
                value={selectedDocument}
                onChange={(event) => {

                  setSelectedDocument(
                    event.target.value
                  );

                  setMessages([]);

                }}
                disabled={
                  loading ||
                  documents.length === 0
                }
              >

                {documents.length === 0 ? (

                  <option>
                    No documents available
                  </option>

                ) : (

                  documents.map(
                    (document) => (

                      <option
                        key={document.id}
                        value={document.id}
                      >
                        {document.filename}
                      </option>

                    )
                  )

                )}

              </select>

            </div>

          </div>


          {error && (

            <div className="dashboard-error">

              <AlertCircle size={18} />

              {error}

            </div>

          )}


          <div className="chat-container">


            {messages.length === 0 ? (

              <div className="chat-empty">

                <div className="chat-empty-icon">

                  <MessageSquare size={30} />

                </div>


                <h3>
                  Start a conversation
                </h3>


                <p>
                  Ask a question about{" "}

                  {selectedDocumentData
                    ? selectedDocumentData.filename
                    : "your document"}.
                </p>


                <div className="suggestion-list">

                  <button
                    onClick={() =>
                      setQuestion(
                        "What is this document about?"
                      )
                    }
                  >
                    What is this document about?
                  </button>


                  <button
                    onClick={() =>
                      setQuestion(
                        "What are the main points?"
                      )
                    }
                  >
                    What are the main points?
                  </button>


                  <button
                    onClick={() =>
                      setQuestion(
                        "Give me a summary of this document."
                      )
                    }
                  >
                    Give me a summary
                  </button>

                </div>

              </div>

            ) : (

              <div className="messages">

                {messages.map(
                  (message) => (

                    <div
                      key={message.id}
                      className={
                        message.role === "user"
                          ? "message user-message"
                          : "message assistant-message"
                      }
                    >

                      <div className="message-avatar">

                        {message.role === "user"
                          ? "M"
                          : "AI"}

                      </div>


                      <div className="message-body">

                        <div className="message-role">

                          {message.role === "user"
                            ? "You"
                            : "AI Assistant"}

                        </div>


                        <div className="message-content">

                          {message.content}

                        </div>


                        {message.sources &&
                          message.sources.length >
                            0 && (

                            <div className="sources">

                              <strong>
                                Sources
                              </strong>

                              {message.sources.map(
                                (
                                  source,
                                  index
                                ) => (

                                  <div
                                    key={index}
                                    className="source-item"
                                  >
                                    {source}
                                  </div>

                                )
                              )}

                            </div>

                          )}

                      </div>

                    </div>

                  )
                )}


                {sending && (

                  <div className="message assistant-message">

                    <div className="message-avatar">
                      AI
                    </div>

                    <div className="message-body">

                      <div className="message-role">
                        AI Assistant
                      </div>

                      <div className="typing">

                        <span />
                        <span />
                        <span />

                      </div>

                    </div>

                  </div>

                )}

              </div>

            )}

          </div>


          <div className="chat-input-area">

            <textarea
              value={question}
              onChange={(event) =>
                setQuestion(
                  event.target.value
                )
              }
              onKeyDown={handleKeyDown}
              placeholder={
                documents.length === 0
                  ? "Upload a document first..."
                  : "Ask something about your document..."
              }
              disabled={
                documents.length === 0 ||
                sending
              }
              rows={1}
            />


            <button
              className="send-button"
              onClick={handleSend}
              disabled={
                !question.trim() ||
                !selectedDocument ||
                sending
              }
            >

              <MessageSquare size={18} />

              {sending
                ? "Thinking..."
                : "Send"}

            </button>

          </div>


          <p className="chat-hint">

            Press Enter to send • Shift + Enter
            for a new line

          </p>

        </section>

      </main>

    </div>

  );
}


/* =========================
   PROTECTED ROUTE
========================= */

function ProtectedRoute({ children }) {

  const token =
    localStorage.getItem("access_token");

  if (!token) {

    return (
      <Navigate
        to="/login"
        replace
      />
    );

  }

  return children;
}


/* =========================
   APP
========================= */

function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/documents"
          element={
            <ProtectedRoute>
              <Documents />
            </ProtectedRoute>
          }
        />

        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={
            <Navigate
              to="/dashboard"
              replace
            />
          }
        />

      </Routes>

    </BrowserRouter>
  );
}


export default App;