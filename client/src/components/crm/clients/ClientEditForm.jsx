
import {
    Building2,
    User,
    FileText,
    ReceiptIndianRupee,
    MessageSquare,
    X,
    CheckCircle2,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getClient } from "../../../redux/slices/crm/leadThunk";

const initialFormData = {
    id:"",
    lead_id: "",

    // Institution
    institution_name: "",
    institution_type: "",
    website: "",

    // Primary contact
    contact_person: "",
    designation: "",
    email: "",
    phone_number: "",
    alternate_phone: "",

    // Legal & billing
    pan: "",
    gstin: "",
    billing_address: "",
    state: "",
    district: "",
    pincode: "",
    gst_registration_type: "",

    // Contract
    contract_start_date: "",
    contract_end_date: "",
    contract_value: "",
    billing_cycle: "",
    payment_terms: "",
    renewal_date: "",
    customer_status: "Active",

    // Additional
    remarks: "",
};

export default function EditClientModal({
    open,
    client_id,
    onClose,
    onSubmit,
}) {
    console.log("incoming");
    console.log(client_id);
    console.log(open);
    
    
    
    const dispatch = useDispatch();

    const [formData, setFormData] = useState(initialFormData);

    const client = useSelector(
        (state) => state.leads.client
    );


    useEffect(() => {
        if (!open || !client_id) {
            return;
        }

        dispatch(getClient(client_id));
    }, [open, client_id, dispatch]);



    useEffect(() => {
        if (!open || !client) {
            return;
        }

        console.log("CLIENT FROM REDUX:", client);

        setFormData({

            id:client_id,
           
            lead_id: client.lead_id || "",

            
            institution_name:
                client.institution || "",

            institution_type:
                client.institution_type || "",

            website:
                client.website || "",

            
            contact_person:
                client.name || "",

            designation:
                client.designation || "",

            email:
                client.email || "",

            phone_number:
                client.phone || "",

            alternate_phone:
                client.alternate_phone || "",

           
            pan:
                client.pan || "",

            gstin:
                client.gstin || "",

            billing_address:
                client.billing_address || "",

            state:
                client.state || "",

            district:
                client.district || "",

            pincode:
                client.pincode || "",

            gst_registration_type:
                client.gst_registration_type || "",

           
            contract_start_date:
                client.contract_start_date
                    ? String(
                          client.contract_start_date
                      ).substring(0, 10)
                    : "",

            contract_end_date:
                client.contract_end_date
                    ? String(
                          client.contract_end_date
                      ).substring(0, 10)
                    : "",

            contract_value:
                client.contract_value ??
                "",

            billing_cycle:
                client.billing_cycle || "",

            payment_terms:
                client.payment_terms || "",

            renewal_date:
                client.renewal_date
                    ? String(
                          client.renewal_date
                      ).substring(0, 10)
                    : "",

           
            customer_status:
                client.status ||
                "Active",

           
            remarks:
                client.remarks || "",
        });
    }, [client, open]);

    
    useEffect(() => {
        if (!open) {
            setFormData(initialFormData);
        }
    }, [open]);



    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };


    const handleSubmit = (e) => {
        e.preventDefault();

        const payload = {
            ...formData,

            contract_start_date:
                formData.contract_start_date || null,

            contract_end_date:
                formData.contract_end_date || null,

            renewal_date:
                formData.renewal_date || null,

            contract_value:
                formData.contract_value === ""
                    ? null
                    : Number(
                          formData.contract_value
                      ),

            alternate_phone:
                formData.alternate_phone || null,

            designation:
                formData.designation || null,

            pan:
                formData.pan || null,

            gstin:
                formData.gstin || null,

            billing_address:
                formData.billing_address || null,

            state:
                formData.state || null,

            district:
                formData.district || null,

            pincode:
                formData.pincode || null,

            gst_registration_type:
                formData.gst_registration_type ||
                null,

            billing_cycle:
                formData.billing_cycle || null,

            payment_terms:
                formData.payment_terms || null,

            remarks:
                formData.remarks || null,
        };

        console.log(
            "CLIENT UPDATE PAYLOAD:",
            payload
        );

        onSubmit?.(payload);
    };

    /*
     =========================================================
     MODAL CLOSED
     =========================================================
    */

    if (!open) {
        return null;
    }

    /*
     =========================================================
     UI
     =========================================================
    */

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4 py-6 backdrop-blur-[2px]">

            <div className="flex max-h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

                {/* HEADER */}

                <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50">
                            <Building2
                                size={20}
                                className="text-blue-600"
                            />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold text-slate-900">
                                Edit Client
                            </h2>

                            <p className="mt-0.5 text-xs text-slate-500">
                                Update the client profile and contract information
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                    >
                        <X size={18} />
                    </button>

                </div>

                {/* FORM */}

                <form
                    id="edit-client-form"
                    onSubmit={handleSubmit}
                    className="min-h-0 overflow-y-auto"
                >

                    {/* =====================================================
                        INSTITUTION
                    ====================================================== */}

                    <SectionHeader
                        icon={Building2}
                        title="Institution Details"
                        description="Basic information about the institution"
                    />

                    <div className="grid grid-cols-1 gap-4 px-6 pb-6 md:grid-cols-2">

                        <Input
                            label="Institution Name"
                            name="institution_name"
                            value={
                                formData.institution_name
                            }
                            onChange={handleChange}
                            required
                            placeholder="Enter institution name"
                        />

                        <Select
                            label="Institution Type"
                            name="institution_type"
                            value={
                                formData.institution_type
                            }
                            onChange={handleChange}
                            required
                            options={[
                                "School",
                                "College",
                                "University",
                                "Training Institute",
                                "Coaching Centre",
                                "Other",
                            ]}
                        />

                        <div className="md:col-span-2">

                            <Input
                                label="Website"
                                name="website"
                                value={
                                    formData.website
                                }
                                onChange={handleChange}
                                placeholder="https://example.com"
                            />

                        </div>

                    </div>

                    {/* =====================================================
                        CONTACT
                    ====================================================== */}

                    <SectionHeader
                        icon={User}
                        title="Primary Contact"
                        description="Primary contact person for this institution"
                    />

                    <div className="grid grid-cols-1 gap-4 px-6 pb-6 md:grid-cols-2">

                        <Input
                            label="Contact Person"
                            name="contact_person"
                            value={
                                formData.contact_person
                            }
                            onChange={handleChange}
                            required
                            placeholder="Enter contact person"
                        />

                        <Select
                            label="Designation"
                            name="designation"
                            value={
                                formData.designation
                            }
                            onChange={handleChange}
                            options={[
                                "Principal",
                                "Director",
                                "Administrator",
                                "IT Manager",
                                "Management",
                                "Other",
                            ]}
                        />

                        <Input
                            label="Email"
                            name="email"
                            type="email"
                            value={
                                formData.email
                            }
                            onChange={handleChange}
                            required
                            placeholder="contact@institution.com"
                        />

                        <Input
                            label="Phone Number"
                            name="phone_number"
                            value={
                                formData.phone_number
                            }
                            onChange={handleChange}
                            required
                            placeholder="9876543210"
                        />

                        <Input
                            label="Alternate Phone"
                            name="alternate_phone"
                            value={
                                formData.alternate_phone
                            }
                            onChange={handleChange}
                            placeholder="Optional"
                        />

                    </div>

                    {/* =====================================================
                        LEGAL & BILLING
                    ====================================================== */}

                    <SectionHeader
                        icon={FileText}
                        title="Legal & Billing"
                        description="Tax and billing information for the client"
                    />

                    <div className="grid grid-cols-1 gap-4 px-6 pb-6 md:grid-cols-2">

                        <Input
                            label="PAN"
                            name="pan"
                            value={formData.pan}
                            onChange={handleChange}
                            placeholder="ABCDE1234F"
                            maxLength={10}
                        />

                        <Input
                            label="GSTIN"
                            name="gstin"
                            value={formData.gstin}
                            onChange={handleChange}
                            placeholder="22ABCDE1234F1Z5"
                            maxLength={15}
                        />

                        <Select
                            label="GST Registration Type"
                            name="gst_registration_type"
                            value={
                                formData.gst_registration_type
                            }
                            onChange={handleChange}
                            options={[
                                "Registered",
                                "Composition",
                                "Unregistered",
                                "Not Applicable",
                            ]}
                        />

                        <Input
                            label="State"
                            name="state"
                            value={formData.state}
                            onChange={handleChange}
                            placeholder="Kerala"
                        />

                        <Input
                            label="District"
                            name="district"
                            value={
                                formData.district
                            }
                            onChange={handleChange}
                            placeholder="Kozhikode"
                        />

                        <Input
                            label="PIN Code"
                            name="pincode"
                            value={
                                formData.pincode
                            }
                            onChange={handleChange}
                            placeholder="673001"
                            maxLength={6}
                        />

                        <div className="md:col-span-2">

                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Billing Address
                            </label>

                            <textarea
                                name="billing_address"
                                value={
                                    formData.billing_address
                                }
                                onChange={handleChange}
                                rows={3}
                                placeholder="Enter complete billing address"
                                className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                        </div>

                    </div>

                    {/* =====================================================
                        CONTRACT
                    ====================================================== */}

                    <SectionHeader
                        icon={ReceiptIndianRupee}
                        title="Contract Details"
                        description="Commercial and contract information"
                    />

                    <div className="grid grid-cols-1 gap-4 px-6 pb-6 md:grid-cols-2">

                        <Input
                            label="Contract Value"
                            name="contract_value"
                            type="number"
                            value={
                                formData.contract_value
                            }
                            onChange={handleChange}
                            placeholder="Enter contract value"
                            min="0"
                        />

                        <Select
                            label="Billing Cycle"
                            name="billing_cycle"
                            value={
                                formData.billing_cycle
                            }
                            onChange={handleChange}
                            options={[
                                "Monthly",
                                "Quarterly",
                                "Half Yearly",
                                "Annual",
                            ]}
                        />

                        <Input
                            label="Contract Start Date"
                            name="contract_start_date"
                            type="date"
                            value={
                                formData.contract_start_date
                            }
                            onChange={handleChange}
                        />

                        <Input
                            label="Contract End Date"
                            name="contract_end_date"
                            type="date"
                            value={
                                formData.contract_end_date
                            }
                            onChange={handleChange}
                        />

                        <Select
                            label="Payment Terms"
                            name="payment_terms"
                            value={
                                formData.payment_terms
                            }
                            onChange={handleChange}
                            options={[
                                "Due on Receipt",
                                "7 Days",
                                "15 Days",
                                "30 Days",
                                "45 Days",
                                "60 Days",
                            ]}
                        />

                        <Input
                            label="Renewal Date"
                            name="renewal_date"
                            type="date"
                            value={
                                formData.renewal_date
                            }
                            onChange={handleChange}
                        />

                        {/* STATUS */}

                        <div className="md:col-span-2">

                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Customer Status
                            </label>

                            <div className="flex flex-wrap gap-3">

                                {[
                                    "Active",
                                    "Inactive",
                                    "Suspended",
                                ].map((status) => (

                                    <label
                                        key={status}
                                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-sm transition ${
                                            formData.status ===
                                            status
                                                ? "border-blue-500 bg-blue-50 text-blue-700"
                                                : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                        }`}
                                    >

                                        <input
                                            type="radio"
                                            name="customer_status"
                                            value={status}
                                            checked={
                                                formData.customer_status ===
                                                status
                                            }
                                            onChange={
                                                handleChange
                                            }
                                            className="accent-blue-600"
                                        />

                                        {status}

                                    </label>

                                ))}

                            </div>

                        </div>

                    </div>

                    {/* =====================================================
                        REMARKS
                    ====================================================== */}

                    <SectionHeader
                        icon={MessageSquare}
                        title="Additional Information"
                        description="Add any notes or important information"
                    />

                    <div className="px-6 pb-6">

                        <textarea
                            name="remarks"
                            value={formData.remarks}
                            onChange={handleChange}
                            rows={4}
                            placeholder="Add remarks, special requirements, agreements, or other notes..."
                            className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                    </div>

                </form>

                {/* FOOTER */}

                <div className="flex shrink-0 items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">

                    <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">

                        <CheckCircle2
                            size={15}
                            className="text-green-600"
                        />

                        <span>
                            Update client information
                        </span>

                    </div>

                    <div className="ml-auto flex items-center gap-3">

                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            form="edit-client-form"
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98]"
                        >
                            <CheckCircle2 size={17} />
                            Update Client
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}


/* =========================================================
   SECTION HEADER
========================================================= */

function SectionHeader({
    icon: Icon,
    title,
    description,
}) {
    return (
        <div className="border-t border-slate-100 bg-slate-50/70 px-6 py-4">

            <div className="flex items-center gap-3">

                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm ring-1 ring-slate-200">

                    <Icon
                        size={16}
                        className="text-blue-600"
                    />

                </div>

                <div>

                    <h3 className="text-sm font-semibold text-slate-800">
                        {title}
                    </h3>

                    <p className="mt-0.5 text-xs text-slate-500">
                        {description}
                    </p>

                </div>

            </div>

        </div>
    );
}


/* =========================================================
   INPUT
========================================================= */

function Input({
    label,
    name,
    type = "text",
    value,
    onChange,
    placeholder,
    required = false,
    maxLength,
    min,
}) {
    return (
        <div>

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}

                {required && (
                    <span className="ml-1 text-red-500">
                        *
                    </span>
                )}
            </label>

            <input
                type={type}
                name={name}
                value={value ?? ""}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                maxLength={maxLength}
                min={min}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

        </div>
    );
}


/* =========================================================
   SELECT
========================================================= */

function Select({
    label,
    name,
    value,
    onChange,
    options,
    required = false,
}) {
    return (
        <div>

            <label className="mb-1.5 block text-sm font-medium text-slate-700">

                {label}

                {required && (
                    <span className="ml-1 text-red-500">
                        *
                    </span>
                )}

            </label>

            <select
                name={name}
                value={value ?? ""}
                onChange={onChange}
                required={required}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >

                <option value="">
                    Select {label.toLowerCase()}
                </option>

                {options.map((option) => (
                    <option
                        key={option}
                        value={option}
                    >
                        {option}
                    </option>
                ))}

            </select>

        </div>
    );
}
