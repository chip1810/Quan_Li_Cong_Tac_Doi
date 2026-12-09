import { dateText, num, today } from "../../utils/format.js";
import { resources } from "../../../../../shared/config.mjs";

export function valueText(f, r, data) {
  const v = r[f.key];
  if (v === undefined || v === null || v === "") return "—";
  if (f.type === "ref")
    return data[f.resource]?.find((x) => x.id === v)?.name || "—";
  if (f.type === "date") return dateText(v);
  if (f.type === "number") return num(v);
  return String(v);
}

export function canEdit(user, kind, r, data) {
  if (kind === "enrollments") return false;
  if (user.role === "ADMIN") return true;
  if (user.role === "CAMPUS")
    return (
      !["years", "campuses", "teachers", "classes"].includes(kind) &&
      (!r || r.campusId === user.campusId)
    );
  if (user.role === "TEACHER")
    return (
      [
        "students",
        "activities",
        "social",
        "rewards",
        "violations",
        "members",
      ].includes(kind) &&
      (!r ||
        data.classes.some(
          (c) => c.id === r.classId && c.teacherId === user.teacherId,
        ))
    );
  return false;
}

export function initial(kind, data, user, filters, record) {
  if (record) return { ...record };
  const cfg = resources[kind];
  const obj = {};
  for (const f of cfg.fields) {
    if (f.type === "select") obj[f.key] = f.options[0];
    if (f.type === "date" && f.required) obj[f.key] = today();
    if (f.type === "number" && f.required) obj[f.key] = f.min || 0;
    if (f.key === "yearId")
      obj[f.key] = filters.yearId || data.years[0]?.id || "";
    if (f.key === "campusId")
      obj[f.key] =
        user.campusId || filters.campusId || data.campuses[0]?.id || "";
  }
  if (user.role === "TEACHER" && cfg.fields.some((f) => f.key === "classId"))
    obj.classId =
      data.classes.find(
        (c) => c.yearId === obj.yearId && c.campusId === obj.campusId,
      )?.id || "";
  return obj;
}

export function filterRows(rows, filters) {
  return rows.filter(
    (r) =>
      (!filters.yearId || !r.yearId || r.yearId === filters.yearId) &&
      (!filters.campusId || !r.campusId || r.campusId === filters.campusId),
  );
}
