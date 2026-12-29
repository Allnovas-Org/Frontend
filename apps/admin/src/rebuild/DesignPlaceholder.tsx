export default function DesignPlaceholder({
  screen,
}: {
  screen: string;
}) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-8">
      <span className="text-xs font-semibold uppercase tracking-wider text-purple-700">
        Allnova Admin — Design Preview
      </span>
      <h1 className="mt-3 text-2xl font-semibold text-gray-900">
        {screen.replace(/([a-z])([A-Z])/g, "$1 $2")}
      </h1>
      <p className="mt-3 text-sm text-gray-500">
        Awaiting approved design. Live dashboard operations are disconnected.
      </p>
    </section>
  );
}
