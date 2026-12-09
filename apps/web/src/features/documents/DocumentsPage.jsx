import React from "react";
import { ResourcePage } from "../resources/ResourcePage.jsx";
// Page-specific presentation; CRUD and permissions stay in the shared resource engine.
export function DocumentsPage(props) {
 return <ResourcePage {...props} kind="documents" description="Lưu trữ văn bản, hồ sơ và tài liệu minh chứng." defaultView="cards" />;
}
