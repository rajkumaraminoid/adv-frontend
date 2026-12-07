import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";
import EmptyState from "../components/common/EmptyState";

export default function NotFound() {
  return (
    <section className="card pad">
      <EmptyState icon={SearchX} title="Page not found" text="This page or case does not exist." action={<Link to="/" className="link-green">Back to overview</Link>} />
    </section>
  );
}
