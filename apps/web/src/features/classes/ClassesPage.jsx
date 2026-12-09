import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function ClassesPage(props) {
 return <ResourcePage {...props} kind="classes" description="Tổ chức lớp học, chi đội và phân công chủ nhiệm." defaultView="table" />;
}
