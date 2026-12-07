import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, Plus, Briefcase, Scale, CalendarDays, Clock } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Button from "../components/common/Button";
import StatCard from "../components/common/StatCard";
import Loader from "../components/common/Loader";
import ErrorBanner from "../components/common/ErrorBanner";
import CaseRegisterPreview from "../components/dashboard/CaseRegisterPreview";
import HearingDiaryPanel from "../components/dashboard/HearingDiaryPanel";
import CourtConnectionsPanel from "../components/dashboard/CourtConnectionsPanel";
import CaseFormModal from "../components/cases/CaseFormModal";
import ImportCsvModal from "../components/cases/ImportCsvModal";
import useFetch from "../hooks/useFetch";
import { dashboardApi } from "../services/dashboard";
import { casesApi } from "../services/cases";
import { useAuth } from "../context/AuthContext";

export default function Overview() {
  const navigate = useNavigate();
  const { can } = useAuth();
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const stats = useFetch(() => dashboardApi.get(), []);
  const recent = useFetch(() => casesApi.list({ page_size: 4, sort: "recent" }), []);
  const reloadAll = () => { stats.reload(); recent.reload(); };
  const d = stats.data;

  return (
    <>
      <PageHeader
        eyebrow="LEX & MARX / CASE DESK"
        title="Your practice, in view."
        subtitle="Keep the next hearing, the latest order and the next step together."
        actions={can("cases.write") && <>
          <Button icon={Upload} onClick={() => setImportOpen(true)}>Import CSV</Button>
          <Button variant="primary" icon={Plus} onClick={() => setAddOpen(true)}>Add case</Button>
        </>}
      />
      <ErrorBanner message={stats.error || recent.error} onRetry={reloadAll} />
      {!d ? (stats.loading && <Loader />) : (
        <>
          <div className="stat-grid">
            <StatCard label="Office cases" value={d.officeCases} caption="All matters in your register" icon={Briefcase} onClick={() => navigate("/cases")} />
            <StatCard label="Active matters" value={d.activeMatters} caption="Pending or status to verify" icon={Scale} onClick={() => navigate("/cases?status=active")} />
            <StatCard label="Upcoming hearings" value={d.upcomingHearings} caption="Dates recorded from today" icon={CalendarDays} onClick={() => navigate("/cases?hearing=upcoming")} />
            <StatCard label="Need a date review" value={d.needDateReview} caption="Past dates or no date recorded" icon={Clock} onClick={() => navigate("/cases?hearing=review")} />
          </div>
          <div className="overview-grid">
            <CaseRegisterPreview cases={recent.data?.items || []} />
            <aside className="side-col">
              <HearingDiaryPanel upcoming={d.upcoming} />
              <CourtConnectionsPanel status={d.courtConnections} />
            </aside>
          </div>
        </>
      )}
      <CaseFormModal open={addOpen} onClose={() => setAddOpen(false)} onSaved={reloadAll} />
      <ImportCsvModal open={importOpen} onClose={() => setImportOpen(false)} onSaved={reloadAll} />
    </>
  );
}
