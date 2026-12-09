import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function ActivitiesPage(props) {
 return <ResourcePage {...props} kind="activities" description="Tổ chức hoạt động, ghi nhận kết quả và minh chứng." defaultView="cards" />;
}
