import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function RewardsPage(props) {
 return <ResourcePage {...props} kind="rewards" description="Ghi nhận thành tích cá nhân và tập thể." defaultView="cards" />;
}
