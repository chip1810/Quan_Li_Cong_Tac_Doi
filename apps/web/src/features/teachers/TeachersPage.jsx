import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function TeachersPage(props) {
 return <ResourcePage {...props} kind="teachers" description="Tra cứu đội ngũ giáo viên và thông tin công tác." defaultView="cards" />;
}
