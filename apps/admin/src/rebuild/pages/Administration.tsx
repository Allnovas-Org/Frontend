import ProfessionalTaxonomyManagement from "../components/ProfessionalTaxonomyManagement";
import AdministratorManagement from "../components/AdministratorManagement";

export default function Administration() {
  return (
    <section className="space-y-6 text-sm text-[#160b21]">
      <div>
        <h1 className="text-xl font-semibold">Administration</h1>
        <p className="mt-2 text-gray-500">
          Review administrator accounts, permissions and security activity.
        </p>
      </div>

      <AdministratorManagement />
      <ProfessionalTaxonomyManagement />
    </section>
  );
}
