import CommunityManagement from "../components/CommunityManagement";

export default function Community() {
  return (
    <section className="space-y-6 text-sm text-[#160b21]">
      <div>
        <h1 className="text-xl font-semibold">Community Management</h1>
        <p className="mt-2 text-gray-500">
          Manage Freelance and Learning communities, reports and moderation activity.
        </p>
      </div>

      <CommunityManagement />
    </section>
  );
}
