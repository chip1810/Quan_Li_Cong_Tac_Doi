import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function EnrollmentsPage(props) {
 return <ResourcePage {...props} kind="enrollments" description="Theo dõi lịch sử học tập và chuyển lớp." defaultView="table" />;
}
