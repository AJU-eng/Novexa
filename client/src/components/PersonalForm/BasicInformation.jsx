import { useFormikContext } from "formik";
import FormDate from "../OnboardForm/FormDate";
import FormInput from "../OnboardForm/FormInput";
import FormSelect from "../OnboardForm/FormSelect";
import { useEffect, useState } from "react";
import AddDepartmentModal from "../common/AddDepartmentModal";
import AddDesignationModal from "../common/AddDesignationModal";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux"

import axios from "axios";
import { getDepartments } from "../../redux/slices/Department/departmentThunk";
import { getDesignationsByDepartment } from "../../redux/slices/designation/designationThunk";

export default function BasicInformation() {
  const [departmentModal, setDepartmentModal] = useState(false);
  const [designationModal, setDesignationModal] = useState(false);
  const dispatch = useDispatch()
  const departments = useSelector((state) => state.department.departments)
  const designations = useSelector((state) => state.designation.designations)

  useEffect(() => {
    dispatch(getDepartments())
  }, [])

  useEffect(() => {
    if (departments) {
      console.log(departments, "here is the data");

    }
  }, [])

  return (
    <>
      <div>
        {/* Section Heading */}
        <div className="mb-5">
          <h3 className="text-base font-semibold text-slate-800">
            Basic Information
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Enter the employee's personal information.
          </p>
        </div>

        <div className="space-y-5">

          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <FormInput
              name="PersonalDetails.f_name"
              label="First Name"
              placeholder="Enter first name"
              required
            />

            <FormInput
              name="PersonalDetails.m_name"
              label="Middle Name"
              placeholder="Enter middle name"
            />

            <FormInput
              name="PersonalDetails.l_name"
              label="Last Name"
              placeholder="Enter last name"
              required
            />
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormInput
              name="PersonalDetails.email"
              label="Email Address"
              type="email"
              placeholder="example@company.com"
              required
            />

            <FormInput
              name="PersonalDetails.number"
              label="Phone Number"
              placeholder="+91 9876543210"
              required
            />
          </div>

          {/* Row 3 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <FormDate
              name="PersonalDetails.date_of_birth"
              label="Date of Birth"
              required
            />

            <FormSelect
              name="PersonalDetails.gender"
              label="Gender"
              required
              options={[
                { id: "male", name: "Male" },
                { id: "female", name: "Female" },
                { id: "other", name: "other" },
              ]}
            />

            <FormSelect
              name="PersonalDetails.marital_status"
              label="Marital Status"
              required
              options={[
                { id: "single", name: "Single" },
                { id: "married", name: "Married" },
                { id: "divorced", name: "Divorced" },
                { id: "widowed", name: "Widowed" },
              ]}
            />
          </div>

          {/* Row 4 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormSelect
              name="PersonalDetails.department_id"
              label="Department"
              isManage={true}
              onChangeValue={(id) => dispatch(getDesignationsByDepartment(id))}
              onAdd={() => setDepartmentModal(true)}
              required
              options={departments}
            />

            <FormSelect
              name="PersonalDetails.desgination_id"
              label="Designation"
              onAdd={() => setDesignationModal(true)}
              isManage={true}
              required
              options={designations}
            />
          </div>

          {/* Row 5 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormDate
              name="PersonalDetails.joining_date"
              label="Joining Date"
              required
            />

            <FormSelect
              name="PersonalDetails.employment_type"
              label="Employment Type"
              required
              options={[
                { id: "permanent", name: "Permanent" },
                { id: "contract", name: "Contract" },
                { id: "intern", name: "Intern" },
                { id: "probation", name: "Probation" },
              ]}
            />
          </div>

          {/* Row 6 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormInput
              name="PersonalDetails.salary"
              label="Salary"
              type="number"
              placeholder="75000"
              required
            />
          </div>

        </div>
      </div>
      <AddDepartmentModal
        open={departmentModal}
        onClose={() => setDepartmentModal(false)}
        onSave={(department) => {
          console.log(department);

          // Call API
          // Refresh department list
          toast.success("Department added")
          setDepartmentModal(false);
        }}
      />

      <AddDesignationModal
        open={designationModal}
        onClose={() => setDesignationModal(false)}
        onSave={(designation) => {
          console.log(designation);

          // Call API
          // Refresh designation list

          setDesignationModal(false);
        }}
        departments={departments}
      />
    </>
  );
}