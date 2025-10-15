import { Outlet } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="container text-center">
      <div className="row">
        <div className="col"></div>
        <div className="col">
          <Outlet />
        </div>
        <div className="col">Column</div>
      </div>
    </div>
  );
}
