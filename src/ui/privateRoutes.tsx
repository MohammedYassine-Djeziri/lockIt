// a wrapper for private routes to check authentication than navigate to child routes

import { Outlet } from "react-router-dom";

const PrivateRoutes = () => {
  return <Outlet />;
};

export default PrivateRoutes;
