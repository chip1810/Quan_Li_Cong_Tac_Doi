import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function CampusesPage(props) {
 return <ResourcePage {...props} kind="campuses" description="Quản lý các điểm trường và thông tin phân hiệu." defaultView="cards" />;
}
