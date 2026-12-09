import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function TeamMembersPage(props) {
 return <ResourcePage {...props} kind="members" description="Quản lý Ban chỉ huy, chi đội và người phụ trách." defaultView="cards" />;
}
