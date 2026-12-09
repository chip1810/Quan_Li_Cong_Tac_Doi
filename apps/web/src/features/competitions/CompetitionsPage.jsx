import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function CompetitionsPage(props) {
 return <ResourcePage {...props} kind="competitions" description="Quản lý điểm thi đua và kết quả tập thể." defaultView="table" />;
}
