import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function ViolationsPage(props) {
 return <ResourcePage {...props} kind="violations" description="Theo dõi nhắc nhở và biện pháp giáo dục trong phạm vi được phép." defaultView="table" />;
}
