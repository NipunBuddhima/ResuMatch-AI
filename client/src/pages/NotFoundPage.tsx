import { Link } from "react-router-dom";

const NotFoundPage = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">

      <h1 className="text-8xl font-bold text-primary-600">
        404
      </h1>

      <h2 className="mt-4 text-2xl font-semibold">
        Page Not Found
      </h2>

      <p className="mt-3 text-slate-500">
        The page you are looking for does not exist.
      </p>

      <Link
        to="/"
        className="mt-8 rounded-lg bg-primary-600 px-6 py-3 font-semibold text-white"
      >
        Back to Home
      </Link>
    </div>
  );
};

export default NotFoundPage;