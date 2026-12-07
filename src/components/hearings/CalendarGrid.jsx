import { toISO } from "../../utils/date";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function CalendarGrid({ year, month, entries, selected, onSelect }) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const total = new Date(year, month + 1, 0).getDate();
  const today = toISO(new Date());
  const cells = [...Array(offset).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
  return (
    <div className="calendar">
      {DAYS.map((d) => <div key={d} className="cal-dow">{d}</div>)}
      {cells.map((day, i) => {
        if (!day) return <div key={i} className="cal-cell blank" />;
        const iso = toISO(new Date(year, month, day));
        const items = entries[iso] || [];
        return (
          <button key={i} className={`cal-cell ${iso === today ? "today" : ""} ${iso === selected ? "selected" : ""}`} onClick={() => onSelect(iso)}>
            <span>{day}</span>
            {items.length > 0 && <em className="cal-dot">{items.length}</em>}
          </button>
        );
      })}
    </div>
  );
}
