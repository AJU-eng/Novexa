// src/components/EmployeeProfile/EmployeeProfile.jsx

import ProfileHero from "../components/EmpProfile/ProfileHero";
import PersonalSection from "../components/EmpProfile/PersonalSection";
import EmploymentSection from "../components/EmpProfile/EmploymentSection";
import EmergencyContactSection from "../components/EmpProfile/EmgContact";
import DocumentsSection from "../components/EmpProfile/Documents";
import BankSection from "../components/EmpProfile/BankDetails";
import TaxSection from "../components/EmpProfile/TaxCompilance";
import AttendanceSection from "../components/EmpProfile/Attendance";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getEmployee, getEmployeeAttendanceLog } from "../redux/slices/user/userThunk";

// Future sections
// import BankSection from "../components/EmpProfile/BankSection";
// import PayrollSection from "../components/EmpProfile/PayrollSection";
// import DocumentsSection from "../components/EmpProfile/DocumentsSection";

export default function EmployeeProfile() {
  const dispatch = useDispatch()
  const { id } = useParams()
  const employee = useSelector((state) => state.user.profile)
  const attendanceLog = useSelector((state) => state.user.attendanceLog)
  const loading = useSelector((state) => state.user.loading)

  console.log(id, "id");
  console.log("employee profile rendered");
  console.log(employee.documents,"theeeeeeeeeeee");
  


  useEffect(() => {
    console.log(employee);
    const result = dispatch(getEmployee(id));
    dispatch(getEmployeeAttendanceLog(id));


  }, [id])
  return (
    <>
      <div className="mx-auto w-full max-w-7xl space-y-6 px-4 lg:px-6">
        <ProfileHero data={employee?.personal} />
        <div className="grid grid-cols-12 gap-6">

          {/* LEFT CONTENT */}

          <div className="col-span-12 space-y-6 lg:col-span-8">

            <PersonalSection personalDetails={employee?.personal} nationality={employee?.personal?.nationality} />

            {/* Future */}
            <DocumentsSection data={employee?.documents} />

            <TaxSection data={employee?.tax} />

            <AttendanceSection entries={attendanceLog} loading={loading} />
          </div>

          {/* RIGHT SIDEBAR */}

          <div className="col-span-12 space-y-6 lg:col-span-4">

            <EmploymentSection personalDetails={employee?.personal} />

            <EmergencyContactSection data={employee?.emergencyContact} />

            {/* Future */}
            {/* <BankSection  data={employee.bank}/> */}


            {/* <PayrollSection /> */}

          </div>

        </div>

      </div>
    </>
  );
}