import { useSelector } from "react-redux";
import { Navigate } from "react-router";

const Protected = ({ children, role = "buyer" }) => {
  const user = useSelector((state) => state.auth.user);
  const loading = useSelector((state) => state.auth.loading);

  if (loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <span className="text-2xl font-bold tracking-widest uppercase text-[var(--accent)]">
          Dripora.
        </span>
        <div className="mt-5 h-6 w-6 animate-spin rounded-full border-2 border-[var(--border-color)] border-t-[var(--accent)]" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (user.role !== role) {
    return <Navigate to="/" />;
  }

  return children;
};

export default Protected;
