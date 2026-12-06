import { Formik, Form } from "formik";
import * as Yup from "yup";
import FormInput from "../OnboardForm/FormInput";
import FormSelect from "../OnboardForm/FormSelect";
import FormDate from "../OnboardForm/FormDate";
import { Package, ScanLine, ShoppingCart } from "lucide-react";
import { useEffect, useState } from "react";
import AddCategoryModal from "../common/AddCategoryModal";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { createAsset, readAssetCat } from "../../redux/slices/Asset/assetThunk";
import { useNavigate } from "react-router-dom";

const validationSchema = Yup.object({
    asset_code: Yup.string().required("Required"),
    asset_name: Yup.string().required("Required"),
    category_id: Yup.string().required("Required"),
    brand: Yup.string().required("Required"),
    model: Yup.string().required("Required"),
    asset_number: Yup.string().required("Required"),
    serial_number: Yup.string().required("Required"),
    purchased_date: Yup.string().required("Required"),
    warrant_expiry: Yup.string().required("Required"),
    purchased_cost: Yup.number().required("Required"),
    status: Yup.string().required("Required"),
});

export default function AssetForm({ categories }) {

    const [openCategoryModal, setOpenCategoryModal] = useState(false);
    const dispatch = useDispatch()
    const assetCategories = useSelector((state) => state.asset.assetCategory)
    const nav=useNavigate()


    useEffect(() => {
        dispatch(readAssetCat())
    }, [])

    return (

        <>

            <Formik
                initialValues={{
                    asset_code: "",
                    asset_name: "",
                    category_id: "",
                    brand: "",
                    model: "",
                    asset_number: "",
                    serial_number: "",
                    purchased_date: "",
                    warrant_expiry: "",
                    purchased_cost: 0,
                    status: "Available",
                }}
                validationSchema={validationSchema}
                onSubmit={async(values) => {
                    console.log(values);
                    try {

                       await dispatch(createAsset(values))
                       nav("/asset")
                    } catch (error) {
                        console.log(error);
                        
                    }
                }}
            >

                <Form className="space-y-8">


                    {/* Header */}

                    <div className="mb-8 flex items-center justify-between">

                        <div>

                            <h1 className="text-3xl font-bold text-slate-800">
                                Register Asset
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Register a new company asset into the inventory.
                            </p>

                        </div>

                        <button
                            type="submit"
                            className="
            rounded-lg
            bg-blue-600
            px-6
            py-3
            font-medium
            text-white
            hover:bg-blue-700
            transition
        "
                        >
                            Create Asset
                        </button>

                    </div>

                    <div className="space-y-7">
                    </div>



                    {/* Asset Information */}

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                        {/* Header */}

                        <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">

                            <div className="flex items-center gap-3">

                                <div className="rounded-lg bg-blue-100 p-2">
                                    <Package
                                        size={18}
                                        className="text-blue-600"
                                    />
                                </div>

                                <div>

                                    <h2 className="text-lg font-semibold text-slate-800">
                                        Asset Information
                                    </h2>

                                    <p className="text-sm text-slate-500">
                                        Basic details about the company asset.
                                    </p>

                                </div>

                            </div>

                        </div>

                        {/* Body */}

                        <div className="p-6">

                            <div className="grid grid-cols-2 gap-x-8 gap-y-6">

                                <FormInput
                                    label="Asset Code"
                                    name="asset_code"
                                    required
                                    placeholder="AST000001"
                                />

                                <FormInput
                                    label="Asset Name"
                                    name="asset_name"
                                    required
                                    placeholder="Dell Latitude 5440"
                                />

                                <FormSelect
                                    label="Category"
                                    isManage={true}
                                    onAdd={() => setOpenCategoryModal(true)}
                                    name="category_id"
                                    options={assetCategories}
                                    required
                                />

                                <FormSelect
                                    label="Status"
                                    name="status"
                                    required
                                    options={[
                                        { id: "Available", name: "Available" },
                                        { id: "Assigned", name: "Assigned" },
                                        { id: "Maintenance", name: "Maintenance" },
                                        { id: "Lost", name: "Lost" },
                                        { id: "Disposed", name: "Disposed" },
                                    ]}
                                />

                                <FormInput
                                    label="Brand"
                                    name="brand"
                                    required
                                    placeholder="Dell"
                                />

                                <FormInput
                                    label="Model"
                                    name="model"
                                    required
                                    placeholder="Latitude 5440"
                                />

                            </div>

                        </div>

                    </div>

                    {/* Identification */}

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                        {/* Header */}

                        <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">

                            <div className="flex items-center gap-3">

                                <div className="rounded-lg bg-emerald-100 p-2">
                                    <ScanLine
                                        size={18}
                                        className="text-emerald-600"
                                    />
                                </div>

                                <div>

                                    <h2 className="text-lg font-semibold text-slate-800">
                                        Asset Identification
                                    </h2>

                                    <p className="text-sm text-slate-500">
                                        Unique identifiers used to track the asset.
                                    </p>

                                </div>

                            </div>

                        </div>

                        {/* Body */}

                        <div className="p-6">

                            <div className="grid grid-cols-2 gap-x-8 gap-y-6">

                                <FormInput
                                    label="Asset Number"
                                    name="asset_number"
                                    required
                                    placeholder="AST-2026-001"
                                />

                                <FormInput
                                    label="Serial Number"
                                    name="serial_number"
                                    required
                                    placeholder="SN-4589-XX12"
                                />

                            </div>

                        </div>

                    </div>

                    {/* Purchase */}

                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                        {/* Header */}

                        <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">

                            <div className="flex items-center gap-3">

                                <div className="rounded-lg bg-orange-100 p-2">
                                    <ShoppingCart
                                        size={18}
                                        className="text-orange-600"
                                    />
                                </div>

                                <div>

                                    <h2 className="text-lg font-semibold text-slate-800">
                                        Purchase Information
                                    </h2>

                                    <p className="text-sm text-slate-500">
                                        Purchase details and warranty information for the asset.
                                    </p>

                                </div>

                            </div>

                        </div>

                        {/* Body */}

                        <div className="p-6">

                            <div className="grid grid-cols-2 gap-x-8 gap-y-6">

                                <FormDate
                                    label="Purchase Date"
                                    name="purchased_date"
                                    required
                                />

                                <FormDate
                                    label="Warranty Expiry"
                                    name="warrant_expiry"
                                    required
                                />

                                <div className="col-span-2">

                                    <FormInput
                                        label="Purchase Cost"
                                        name="purchased_cost"
                                        type="number"
                                        placeholder="72000"
                                        required
                                    />

                                </div>

                            </div>

                        </div>

                    </div>

                    <div className="flex justify-end gap-3">

                        <button
                            type="button"
                            className="rounded-lg border px-5 py-2 hover:bg-gray-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="rounded-lg bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
                        >
                            Create Asset
                        </button>

                    </div>

                </Form>

            </Formik >

            <AddCategoryModal open={openCategoryModal} onSave={() => {
                toast.success("Category Added ")
                setOpenCategoryModal(false)
            }} onClose={() => setOpenCategoryModal(false)} />

        </>


    );
}