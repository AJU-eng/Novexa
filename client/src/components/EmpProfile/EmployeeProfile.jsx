import ProfileHero from "./ProfileHero";
import PersonalSection from "./PersonalSection";
import EmploymentSection from "./EmploymentSection";

import employee from "./employeeData";

export default function EmployeeProfile() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-6 py-8 space-y-8">

        <ProfileHero employee={employee} />

        <div className="grid grid-cols-12 gap-6">

          <div className="col-span-12 lg:col-span-8">
            <PersonalSection employee={employee} />
          </div>

          <div className="col-span-12 lg:col-span-4">
            <EmploymentSection employee={employee} />
          </div>

        </div>

      </div>
    </div>
  );
}