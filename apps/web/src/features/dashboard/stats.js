import { resources } from "../../../../../shared/config.mjs";
import { filterRows } from "../resources/resourceUtils.js";
import { today } from "../../utils/format.js";

export function stats(data, filters) {
  const d = Object.fromEntries(
    Object.keys(resources).map((k) => [k, filterRows(data[k] || [], filters)]),
  );
  const tasks = d.tasks,
    done = tasks.filter((t) => t.status === "Hoàn thành").length,
    overdue = tasks.filter(
      (t) =>
        !["Hoàn thành", "Chờ duyệt"].includes(t.status) && t.dueDate && t.dueDate < today(),
    ).length;
  return {
    d,
    tasks,
    done,
    overdue,
    percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
  };
}
