import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { getEmployeeAttendances } from "../../redux/slices/user/userThunk";
import Row from "./Row";
import AssignAssetModal from "../common/AssignAssetModal";
import RemarksModal from "./Remarks";
import { allocateAsset,deallocateAsset, readAsset } from "../../redux/slices/Asset/assetThunk";

export default function AssetTable({ assets }) {
    console.log(assets, "here");
    const [open, setOpen] = useState(false)
    const [selectedAsset, setSelectedAsset] = useState(null)
    const [openRemarksModal, setOpenRemarksModal] = useState(false);
    const [remarkData, setRemarkData] = useState(false)
    const dispatch = useDispatch()


    const handleOnDeallocate = (data) => {
        setRemarkData(data)
        setOpenRemarksModal(true)
    }


    const handleAllocate = (asset) => {
        setSelectedAsset(asset)
        setOpen(true)
    }
    return (
        <div className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            <table className="w-full">

                <thead className="bg-slate-50">

                    <tr className="text-left">

                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Brand
                        </th>
                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Asset Code
                        </th>
                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Serial Number
                        </th>

                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Purchased Date
                        </th>

                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Purchased Cost
                        </th>


                        <th className="px-4 py-3  text-center text-[11px] font-semibold uppercase tracking-widest text-slate-500 ">
                            Status
                        </th>

                        <th className="px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-widest text-slate-500 ">
                            Assigned to
                        </th>
                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Action
                        </th>





                    </tr>

                </thead>

                <tbody>
                    {assets?.map((asset) => (
                        <Row
                            data={asset}
                            onDeallocate={handleOnDeallocate}
                            onAllocate={handleAllocate}
                        />
                    ))}
                </tbody>

            </table>

            {/* Footer */}

            <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">

                <p className="text-sm text-slate-500">
                    Showing <span className="font-medium">1–10</span> of{" "}
                    <span className="font-medium">248</span>
                </p>

                <div className="flex items-center gap-1">

                    <button className="flex h-8 w-8 items-center justify-center rounded-md border hover:bg-slate-100">
                        &lt;
                    </button>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white">
                        1
                    </button>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-100">
                        2
                    </button>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-100">
                        3
                    </button>

                    <span className="px-1 text-slate-400">...</span>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-100">
                        25
                    </button>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md border hover:bg-slate-100">
                        &gt;
                    </button>

                </div>

            </div>
            <AssignAssetModal open={open} onClose={() => setOpen(false)} asset={selectedAsset} onSubmit={async (values) => {
                try {
                    await dispatch(allocateAsset(values))
                    dispatch(readAsset())
                    setOpen(false)
                } catch (error) {
                    console.error(error);

                }
            }} />
            <RemarksModal
                open={openRemarksModal}
                onClose={() => setOpenRemarksModal(false)}
                data={remarkData}
                onSubmit={async (data, remarks) => {
                    try {

                        const payload = {
                            id:data.assignment_id.String,
                            asset_id:data.id,
                            remarks: remarks
                        };

                        console.log("Deallocation payload:", payload);

                        await dispatch(deallocateAsset(payload));

                        dispatch(readAsset());

                        setOpenRemarksModal(false);
                        setRemarkData(null);

                    } catch (error) {
                        console.error(error);
                    }
                }}
            />
        </div>
    );
}