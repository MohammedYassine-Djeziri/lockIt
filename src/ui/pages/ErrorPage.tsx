import { isRouteErrorResponse, useRouteError } from "react-router-dom";

// Error page component to display when a route error occurs
const ErrorPage = () => {
  const error = useRouteError();

  return (
    <>
      <div style={{ padding: "2rem" }}>
        <h3>Oops</h3>
        <div>
          {isRouteErrorResponse(error)
            ? "This page does not exist."
            : "An unexpected error occurred."}
        </div>
      </div>
    </>
  );
};

export default ErrorPage;
