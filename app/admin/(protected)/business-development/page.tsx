import { requireBdRole } from "@/lib/bd/auth";
import { BusinessDevelopment } from "@/components/admin/BusinessDevelopment";
import "./business-development.css";

export const metadata = { title: "Business Development | DeleDev" };
export default async function BusinessDevelopmentPage() {
  let role: string | undefined;
  let setupError: string | undefined;
  try {
    role = (await requireBdRole()).role;
  } catch (error) {
    setupError =
      error instanceof Error ? error.message : "Workspace unavailable";
  }
  if (setupError)
    return (
      <section className="bd">
        <h1>Business Development</h1>
        <div className="bd-panel">
          <h2>Complete the private workspace setup</h2>
          <p>{setupError}</p>
          <p>
            Follow <code>docs/business-development/RUNBOOK.md</code>. Existing
            portfolio tools remain available in the sidebar.
          </p>
        </div>
      </section>
    );
  return <BusinessDevelopment role={role!} />;
}
