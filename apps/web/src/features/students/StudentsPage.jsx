import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function StudentsPage(props) {
 return <ResourcePage {...props} kind="students" description="Theo dõi hồ sơ, lớp học và tình trạng đội viên." defaultView="table" />;
}
