const tone = { "Not verified": "amber", Pending: "green", Disposed: "grey", Connected: "green", "Saved (not verified)": "amber", Error: "red", "Setup required": "amber", "Not connected": "grey", High: "red", Medium: "amber", Low: "grey", ok: "green", captcha: "amber", failed: "red", not_started: "grey", Active: "green", Inactive: "grey" };
export default function StatusBadge({ children, status }) {
  return <span className={`badge badge-${tone[status ?? children] || "grey"}`}>{children}</span>;
}
