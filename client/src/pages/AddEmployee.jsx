import { useState } from "react";
import Stepper from "../components/OnboardForm/Stepper";
import NavigationButtons from "../components/OnboardForm/Navigation";
import PersonalForm from "../components/OnboardForm/PersonalForm";
import BankForm from "../components/OnboardForm/BankForm";
import TaxForm from "../components/OnboardForm/TaxForm";
import DocumentForm from "../components/OnboardForm/DocumentForm";
import * as Yup from "yup";
import { Formik, Form } from "formik"
import { useDispatch } from "react-redux";
import { onboardEmployee } from "../redux/slices/user/userThunk";
import { useNavigate } from "react-router-dom";

export const initialValues = {
  PersonalDetails: {
    photo: null,
    f_name: "",
    m_name: "",
    l_name: "",
    number: "",
    email: "",
    password: "",
    desgination_id: "",
    department_id: "",
    salary: "",
    status: "Active",
    date_of_birth: "",
    gender: "",
    marital_status: "",
    joining_date: "",
    employment_type: "",

    emg_contact: {
      contact_name: "",
      contact_number: "",
      alt_number: "",
      blood_group: "",
      nationality: "",
    },

    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    pin: "",
    country: "",
  },

  BankDetails: {
    acc_no: "",
    ifsc_code: "",
    bank_name: "",
    acc_type: "",
  },

  DocumentDetails: [],

  CurrentDocument: {
    doc_type: "",
    file_url: null,
  },

  TaxDetails: {
    pan_no: "",
    uan_no: "",
    esic_no: "",
  },
};

export const personalSchema = Yup.object({
  PersonalDetails: Yup.object({
    photo: Yup.mixed().required("photo is required"),

    f_name: Yup.string().required("First name is required"),

    m_name: Yup.string(),

    l_name: Yup.string().required("Last name is required"),

    number: Yup.string()
      .matches(/^[0-9]{10}$/, "Phone number must contain 10 digits")
      .required("Phone number is required"),

    email: Yup.string()
      .email("Invalid email")
      .required("Email is required"),

    desgination_id: Yup.string().required("Designation is required"),

    department_id: Yup.string().required("Department is required"),

    salary: Yup.number()
      .typeError("Salary must be a number")
      .required("Salary is required"),

    status: Yup.string().required(),

    date_of_birth: Yup.date().required("Date of birth is required"),

    gender: Yup.string().required("Gender is required"),

    marital_status: Yup.string().required("martial status is required"),

    joining_date: Yup.date().required("Joining date is required"),

    employment_type: Yup.string().required("Employment type is required"),

    emg_contact: Yup.object({
      contact_name: Yup.string().required("contact name is required"),

      contact_number: Yup.string()
        .matches(/^[0-9]{10}$/)
        .required("contact number is required"),

      alt_number: Yup.string("alternative number is required"),

      blood_group: Yup.string().required("blood group is required"),

      nationality: Yup.string().required("nationality is required"),
    }),

    address_line1: Yup.string().required("address line 1 is required"),

    address_line2: Yup.string("address line 2 is required"),

    city: Yup.string().required("city is required"),

    state: Yup.string().required("state is required"),

    pin: Yup.string().required("pin is required").max(10, "pin must not exceed 10 characters"),

    country: Yup.string().required("country is required"),
  }),
});

export const bankSchema = Yup.object({
  BankDetails: Yup.object({
    acc_no: Yup.string().required("Account number is required"),

    ifsc_code: Yup.string().required("IFSC code is required"),

    bank_name: Yup.string().required("Bank name is required"),

    acc_type: Yup.string().required("Account type is required"),
  }),
});

export const taxSchema = Yup.object({
  TaxDetails: Yup.object({
    pan_no: Yup.string().required("PAN number is required"),
    uan_no: Yup.string().required("UAN number is required"),
    esic_no: Yup.string().required("ESIC number is required"),
  }),
});

export const documentSchema = Yup.object({
  DocumentDetails: Yup.array().of(
    Yup.object({
      doc_type: Yup.string().required(),

      file_url: Yup.mixed().required("Document is required"),
    })
  ),
});

const schemas = [
  personalSchema,
  bankSchema,
  taxSchema,
  documentSchema,
];

export default function AddEmployee() {
  const dispatch = useDispatch()

  const [step, setStep] = useState(1);

  const nav = useNavigate()

  const nextStep = () => {
    if (step < 5) setStep((prev) => prev + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep((prev) => prev - 1);
  };

  const handleSubmit = async (values) => {
    const formData = new FormData();
    console.log(step);

    console.log("submitted values:", values);
    console.log("Submitted documents:", values.DocumentDetails);


    Object.entries(values.PersonalDetails).forEach(([key, value]) => {
      if (key !== "photo" && key !== "emg_contact") {
        formData.append(`PersonalDetails.${key}`, value);
      }
    });

    if (values.PersonalDetails.photo) {
      formData.append("PersonalDetails.photo", values.PersonalDetails.photo);
    }

    Object.entries(values.PersonalDetails.emg_contact).forEach(
      ([key, value]) => {
        formData.append(`PersonalDetails.emg_contact.${key}`, value);
      }
    );


    Object.entries(values.BankDetails).forEach(([key, value]) => {
      formData.append(`BankDetails.${key}`, value);
    });

    Object.entries(values.TaxDetails).forEach(([key, value]) => {
      formData.append(`TaxDetails.${key}`, value);
    });

    values.DocumentDetails.forEach((doc, index) => {
      formData.append(
        `DocumentDetails[${index}].doc_type`,
        doc.doc_type
      );

      formData.append(
        `DocumentDetails[${index}].file`,
        doc.file_url
      );
    });




    const result = await dispatch(onboardEmployee(formData));

    if (onboardEmployee.fulfilled.match(result)) {
      nav("/employees")
    }

  };



  return (
    <Formik
      initialValues={initialValues}
      validationSchema={schemas[step - 1]}
      onSubmit={(values) => {
        console.log("Formik onSubmit:", values.DocumentDetails);
        handleSubmit(values);


      }}
    >
      {(formik) => {
        console.log("Formik DocumentDetails:", formik.values.DocumentDetails);

        return (
          <Form>
            <div className="min-h-screen bg-slate-100">
              <div className="max-w-7xl mx-auto px-6">

                <Stepper currentStep={step} />

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm mt-8 p-8">

                  {step === 1 && <PersonalForm />}
                  {step === 2 && <BankForm />}
                  {step === 3 && <TaxForm />}
                  {step === 4 && <DocumentForm />}
                  {/* {step === 4 && <div>step4</div> } */}

                  <NavigationButtons
                    step={step}
                    prevStep={prevStep}
                    nextStep={nextStep}
                  />

                </div>
              </div>
            </div>
          </Form>
        );
      }}

    </Formik>
  );
}