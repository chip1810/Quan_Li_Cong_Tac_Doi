import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function AcademicYearsPage(props) {
 return <ResourcePage {...props} kind="years" description="Thiết lập mốc thời gian và quản lý các năm học." defaultView="table" />;
}
