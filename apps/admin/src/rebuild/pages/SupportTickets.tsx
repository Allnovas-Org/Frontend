import SupportManagement from "../components/SupportManagement";

export default function SupportTickets() {
  return (
    <section className="space-y-6 text-sm text-[#160b21]">
      <div>
        <h1 className="text-xl font-semibold">Support Tickets</h1>
        <p className="mt-2 text-gray-500">
          Manage customer support requests, conversations and ticket resolutions.
        </p>
      </div>

      <SupportManagement />
    </section>
  );
}
