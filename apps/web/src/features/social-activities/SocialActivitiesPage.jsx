import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function SocialActivitiesPage(props) {
 return <ResourcePage {...props} kind="social" description="Theo dõi thiện nguyện và các chương trình hỗ trợ." defaultView="cards" />;
}
