import { X } from "lucide-react";
import { useState, useEffect } from "react";

export default function EditLeadModal({ data, open, onClose, onSubmit }) {
    console.log(data);



    const [formData, setFormData] = useState({
        
        name: "",
        email: "",
        phone_number: "",
        source: "",
        institution: "",
        institutionType: "",
        status: "",
    });

    useEffect(() => {
        if (data) {
            setFormData({
                id: data?.id || "",
                name: data?.name || "",
                email: data?.email || "",
                phone_number: data?.phone_number || "",
                source: data?.source || "",
                institution: data?.institution || "",
                institutionType: data?.institutionType || "",
                status: data?.status || "New",
            });
        }
    }, [data]);


    if (!open) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        onSubmit?.(formData);

        setFormData({
            name: "",
            email: "",
            phone_number: "",
            source: "",
            status: "New",
            institution: "",
            institutionType: "",
        });

        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">

            <div className="w-full max-w-2xl rounded-xl bg-white shadow-xl">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">
                            Add New Lead
                        </h2>

                        <p className="mt-0.5 text-sm text-slate-500">
                            Add a new institutional lead
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>

                    <div className="grid grid-cols-1 gap-4 px-6 py-5 md:grid-cols-2">

                        {/* Name */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Contact person name"
                                required
                                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        {/* Institution */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Institution
                            </label>

                            <input
                                type="text"
                                name="institution"
                                value={formData.institution}
                                onChange={handleChange}
                                placeholder="Institution name"
                                required
                                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        {/* Institution Type */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Institution Type
                            </label>

                            <select
                                name="institutionType"
                                value={formData.institutionType}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                                <option value="">Select institution type</option>
                                <option value="School">School</option>
                                <option value="College">College</option>
                                <option value="University">University</option>
                                <option value="Training Institute">
                                    Training Institute
                                </option>
                                <option value="Coaching Centre">
                                    Coaching Centre
                                </option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Email
                            </label>

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="example@institution.com"
                                required
                                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                name="phone_number"
                                value={formData.phone_number}
                                onChange={handleChange}
                                placeholder="9876543210"
                                required
                                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        {/* Source */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Source
                            </label>

                            <select
                                name="source"
                                value={formData.source}
                                onChange={handleChange}
                                required
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                                <option value="">Select lead source</option>
                                <option value="Website">Website</option>
                                <option value="Referral">Referral</option>
                                <option value="Cold Call">Cold Call</option>
                                <option value="Email">Email</option>
                                <option value="Social Media">Social Media</option>
                                <option value="Event">Event</option>
                                <option value="Direct">Direct</option>
                            </select>
                        </div>

                        {/* Status */}
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Status
                            </label>

                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                                <option value="New">New</option>
                                <option value="Contacted">Contacted</option>
                                <option value="Qualified">Qualified</option>
                                <option value="Proposal">Proposal</option>
                                <option value="Negotiation">Negotiation</option>
                                <option value="Converted">Converted</option>
                                <option value="Lost">Lost</option>
                            </select>
                        </div>

                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">

                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                            Add Lead
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
}