import PageHeader from "../components/common/PageHeader";
import ChangePasswordForm from "../components/common/ChangePasswordForm";

export default function PortalPassword() {
  return (
    <>
      <PageHeader
        eyebrow="CLIENT PORTAL / SECURITY"
        title="Change password"
        subtitle="Update your client portal password."
      />
      <section className="card pad">
        <ChangePasswordForm />
      </section>
    </>
  );
}
