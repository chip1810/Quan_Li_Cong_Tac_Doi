import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function PlansPage(props) {
 return <ResourcePage {...props} kind="plans" description="Sắp xếp kế hoạch và chủ điểm công tác Đội." defaultView="cards" />;
}
