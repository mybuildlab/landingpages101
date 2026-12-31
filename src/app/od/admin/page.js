import { Suspense } from "react";
import { cookies } from "next/headers";
import "../home/od.css";
import AdminLogin from "./AdminLogin";
import LogoutButton from "./LogoutButton";
import { ADMIN_COOKIE_NAME, isValidAdminSession } from "../lib/admin-auth";
import { getAdminOverview } from "../services/admin.service";

export const metadata = {
  title: "Admin | OmniDue",
  robots: { index: false, follow: false },
};

const CALL_TIME_ZONE = process.env.BOOKING_TIME_ZONE || "UTC";

function formatWhen(value, timeZone) {
  return new Date(value).toLocaleString("en-GB", {
    timeZone,
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function utmCampaign(utm) {
  return utm && typeof utm === "object" && utm.utm_campaign ? utm.utm_campaign : "—";
}

function EmptyRow({ colSpan, text }) {
  return (
    <tr>
      <td colSpan={colSpan} className="admin-empty">{text}</td>
    </tr>
  );
}

// Cookie and database reads happen inside Suspense so the route can prerender its shell.
export default function AdminPage() {
  return (
    <Suspense fallback={<main className="od-site admin-page"><p className="admin-note">Loading…</p></main>}>
      <AdminContent />
    </Suspense>
  );
}

async function AdminContent() {
  const cookieStore = await cookies();
  const signedIn = isValidAdminSession(cookieStore.get(ADMIN_COOKIE_NAME)?.value);

  if (!signedIn) {
    return (
      <main className="od-site admin-page admin-login">
        <div className="admin-card">
          <p className="admin-label">OMNIDUE ADMIN</p>
          <h1>Sign in</h1>
          <AdminLogin />
        </div>
      </main>
    );
  }

  const { calls, requests } = await getAdminOverview();

  return (
    <main className="od-site admin-page">
      <header className="admin-header">
        <div className="admin-header-inner">
          <p className="admin-brand">Omni<span>Due</span> admin</p>
          <LogoutButton />
        </div>
      </header>

      <div className="admin-main">
        <section className="admin-section" aria-labelledby="admin-calls-heading">
          <h2 id="admin-calls-heading">Booked calls <span className="admin-count">{calls.length}</span></h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Work email</th>
                  <th scope="col">Call time (India)</th>
                  <th scope="col">Call time (visitor)</th>
                  <th scope="col">Visitor time zone</th>
                  <th scope="col">Booked on</th>
                </tr>
              </thead>
              <tbody>
                {calls.length === 0 ? <EmptyRow colSpan={6} text="No calls booked yet." /> : null}
                {calls.map((call) => (
                  <tr key={call.id}>
                    <td>{call.full_name}</td>
                    <td>{call.work_email}</td>
                    <td>{formatWhen(call.slot_start, CALL_TIME_ZONE)}</td>
                    <td>{formatWhen(call.slot_start, call.visitor_time_zone)}</td>
                    <td>{call.visitor_time_zone}</td>
                    <td>{formatWhen(call.created_at, CALL_TIME_ZONE)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-section" aria-labelledby="admin-requests-heading">
          <h2 id="admin-requests-heading">Review requests <span className="admin-count">{requests.length}</span></h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Work email</th>
                  <th scope="col">Campaign</th>
                  <th scope="col">Page</th>
                  <th scope="col">Submitted (India)</th>
                </tr>
              </thead>
              <tbody>
                {requests.length === 0 ? <EmptyRow colSpan={5} text="No review requests yet." /> : null}
                {requests.map((request) => (
                  <tr key={request.id}>
                    <td>{request.full_name || "—"}</td>
                    <td>{request.work_email}</td>
                    <td>{utmCampaign(request.utm_parameters)}</td>
                    <td>{request.source_path}</td>
                    <td>{formatWhen(request.created_at, CALL_TIME_ZONE)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <p className="admin-note">Showing up to 200 most recent entries of each type. The India time columns use {CALL_TIME_ZONE}.</p>
      </div>
    </main>
  );
}
