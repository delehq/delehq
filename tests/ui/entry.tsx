import React from "react";
import { createRoot } from "react-dom/client";
import { BusinessDevelopment } from "../../components/admin/BusinessDevelopment";
import { snapshot } from "./snapshot";

createRoot(document.getElementById("root")!).render(
  <BusinessDevelopment role="owner" initialData={snapshot} />,
);
