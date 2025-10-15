import { Outlet } from "react-router-dom";

const Layout = () => {
  return (
    <div style={{ padding: "0.7REM" }}>
      <Outlet />
    </div>
  );
};

export default Layout;
