import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function TasksPage(props) {
 return <ResourcePage {...props} kind="tasks" description="Giao nhiệm vụ, theo dõi tiến độ và duyệt kết quả." defaultView="table" />;
}
