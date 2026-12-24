import { createContext, useContext, useState, type ReactNode } from "react";
import { initialFreelancers, initialStudents, type Freelancer, type Student } from "../mocks/people";

type PeopleContextValue = {
  students: Student[];
  freelancers: Freelancer[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  addFreelancer: (freelancer: Freelancer) => void;
};

const PeopleContext = createContext<PeopleContextValue | null>(null);

export function PeoplePreview({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState(initialStudents);
  const [freelancers, setFreelancers] = useState(initialFreelancers);
  return (
    <PeopleContext.Provider value={{ students, freelancers, setStudents, addFreelancer: (person) => setFreelancers((current) => [person, ...current]) }}>
      {children}
    </PeopleContext.Provider>
  );
}

export function usePeoplePreview() {
  const context = useContext(PeopleContext);
  if (!context) throw new Error("People preview must be used within PeoplePreview.");
  return context;
}

export function PreviewNotice() {
  return <p className="mb-4 text-xs text-gray-500">Preview only: all data is fictional and changes are temporary.</p>;
}

export function Avatar({ name }: { name: string }) {
  return <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-100 text-xs font-medium text-purple-700">{name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>;
}

export function Status({ value }: { value: string }) {
  const color = value === "Active" ? "bg-green-50 text-green-700" : value === "Busy" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-500";
  return <span className={`inline-flex rounded-full px-2 py-1 text-xs ${color}`}>• {value}</span>;
}
