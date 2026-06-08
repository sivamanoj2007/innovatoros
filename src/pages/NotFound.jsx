import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="page page-notfound">
      <div className="notfound-card">
        <h1>Page not found</h1>
        <p>We couldn't find the page you were looking for.</p>
        <Link to="/" className="button button-primary">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
