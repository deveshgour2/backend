import { Outlet } from "react-router";
import Nav from "../features/shared/components/Nav";
import Footer from "../features/shared/components/Footer";

export const AppLayout = () => {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      <Nav />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
    </div>
  );
};
