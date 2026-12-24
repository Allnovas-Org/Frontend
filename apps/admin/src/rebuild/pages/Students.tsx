import PreviewPagination from "../components/PreviewPagination";
import { useState } from "react";
import { Avatar, PreviewNotice, Status, usePeoplePreview } from "../components/PeoplePreview";
import { PreviewDialog } from "../components/PreviewDialog";

export default function Students() {
  const { students, setStudents } = usePeoplePreview();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [confirmStatus, setConfirmStatus] = useState(false);
  const selected = students.find((student) => student.id === selectedId);
  const visible = students.filter((student) => `${student.name} ${student.email} ${student.path}`.toLowerCase().includes(query.toLowerCase().trim()) && (statusFilter === "All" || student.status === statusFilter));

  const pageSize = 5;
  const currentPage = Math.min(page, Math.max(1, Math.ceil(visible.length / pageSize)));
  const rows = visible.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <section className="text-sm text-[#160b21]">
      <PreviewNotice />
      <div className="mb-6">
        <h1 className="text-xl font-semibold">User Management</h1>
        <p className="mt-2 text-gray-500">Manage students and monitor learning progress.</p>
      </div>
      <div className="flex flex-wrap items-end gap-4">
      <label className="mb-4 block max-w-sm text-xs font-medium text-gray-600">
        Search students
        <input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm" placeholder="Search by name or learning path" />
      </label>
      <label className="mb-4 text-xs font-medium text-gray-600">
        Status
        <select value={statusFilter}
          onChange={event => { setStatusFilter(event.target.value); setPage(1); }}
          className="mt-1 block rounded-md border border-gray-300 bg-white px-4 py-2 text-sm">
          {["All", "Active", "Inactive"].map(status => <option key={status}>{status}</option>)}
        </select>
      </label>
      </div>
      <div className="overflow-x-auto border border-gray-200 bg-white">
        <table className="w-full min-w-[700px] text-left">
          <thead className="bg-[#faf6fc] text-gray-900"><tr>{["Learner", "Learning Path", "Progress", "Status", "Action"].map((heading) => <th key={heading} scope="col" className="px-4 py-4 font-medium">{heading}</th>)}</tr></thead>
          <tbody>{rows.map((student) => (
            <tr key={student.id} className="border-t border-gray-200">
              <td className="px-4 py-3"><span className="flex items-center gap-2"><Avatar name={student.name} />{student.name}</span></td>
              <td className="px-4 py-3">{student.path}</td>
              <td className="px-4 py-3"><span className="flex items-center gap-2"><span className="h-2 w-20 overflow-hidden rounded-full bg-gray-200"><span className={`block h-full ${student.progress < 40 ? "bg-red-400" : "bg-amber-500"}`} style={{ width: `${student.progress}%` }} /></span>{student.progress}%</span></td>
              <td className="px-4 py-3"><Status value={student.status} /></td>
              <td className="px-4 py-3"><button type="button" onClick={() => setSelectedId(student.id)} className="text-purple-700 hover:underline" aria-label={`View ${student.name}`}>View</button></td>
            </tr>
          ))}</tbody>
        </table>
        {visible.length === 0 && <p className="p-6 text-center text-gray-500">No students match your search.</p>}
      </div>
      <PreviewPagination page={currentPage} total={visible.length} size={pageSize} onChange={setPage} />
      {selected && !confirmStatus && <PreviewDialog title={`Student: ${selected.name}`} onClose={() => setSelectedId(null)}>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div><dt className="text-gray-500">Email</dt><dd>{selected.email}</dd></div>
          <div className="text-right"><dt className="text-gray-500">Status</dt><dd>{selected.status}</dd></div>
          <div><dt className="text-gray-500">Path</dt><dd>{selected.path}</dd></div>
          <div className="text-right"><dt className="text-gray-500">Progress</dt><dd>{selected.progress}%</dd></div>
          <div><dt className="text-gray-500">Joined</dt><dd>{selected.joined}</dd></div>
        </dl>
        <div className="mt-5 flex flex-wrap justify-between gap-2">
          <button type="button" disabled title="Messaging requires backend integration" className="rounded bg-gray-100 px-4 py-2 text-gray-500">Message unavailable</button>
          <button type="button" onClick={() => setConfirmStatus(true)} className="rounded bg-purple-700 px-4 py-2 text-white">{selected.status === "Active" ? "Deactivate" : "Activate"} in preview</button>
        </div>
      </PreviewDialog>}
      {selected && confirmStatus && (
        <PreviewDialog title={`${selected.status === "Active" ? "Deactivate" : "Activate"} Student`}
          onClose={() => setConfirmStatus(false)}>
          <p className="text-gray-600">
            Change the status of {selected.name} in this preview?
            No real account will be affected.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setConfirmStatus(false)}
              className="rounded border border-gray-300 px-4 py-2">Cancel</button>
            <button type="button" onClick={() => {
              setStudents(current => current.map(student =>
                student.id === selected.id
                  ? { ...student, status: student.status === "Active" ? "Inactive" : "Active" }
                  : student
              ));
              setConfirmStatus(false);
            }} className="rounded bg-[#8700D4] px-4 py-2 text-white">Confirm</button>
          </div>
        </PreviewDialog>
      )}
    </section>
  );
}
