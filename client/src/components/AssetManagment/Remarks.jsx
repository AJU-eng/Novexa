
import { X, MessageSquare } from "lucide-react";
import { useState } from "react";

export default function RemarksModal({
    open,
    onClose,
    onSubmit,
    data
}) {
    const [remarks, setRemarks] = useState("");

    if (!open) {
        return null;
    }

    const handleSubmit = () => {
        if (!remarks.trim()) {
            return;
        }

        onSubmit(data,remarks);

        setRemarks("");
    };

    const handleClose = () => {
        setRemarks("");
        onClose();
    };

    return (
        <div
            className="
                fixed
                inset-0
                z-50
                flex
                items-center
                justify-center
                bg-black/40
                px-4
            "
        >

            {/* Modal */}
            <div
                className="
                    w-full
                    max-w-lg
                    overflow-hidden
                    rounded-2xl
                    bg-white
                    shadow-xl
                "
            >

                {/* ================= HEADER ================= */}

                <div
                    className="
                        flex
                        items-center
                        justify-between
                        border-b
                        border-slate-200
                        px-6
                        py-4
                    "
                >

                    <div className="flex items-center gap-3">

                        <div className="rounded-lg bg-blue-100 p-2">

                            <MessageSquare
                                size={18}
                                className="text-blue-600"
                            />

                        </div>

                        <div>

                            <h2 className="text-lg font-semibold text-slate-800">
                                Submit Remarks
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Add your remarks before submitting.
                            </p>

                        </div>

                    </div>


                    {/* Close Button */}

                    <button
                        type="button"
                        onClick={handleClose}
                        className="
                            flex
                            h-8
                            w-8
                            items-center
                            justify-center
                            rounded-lg
                            text-slate-500
                            transition
                            hover:bg-slate-100
                            hover:text-slate-700
                        "
                    >
                        <X size={18} />
                    </button>

                </div>


                {/* ================= BODY ================= */}

                <div className="p-6">

                    <label
                        htmlFor="remarks"
                        className="
                            mb-2
                            block
                            text-sm
                            font-medium
                            text-slate-700
                        "
                    >

                        Remarks

                        <span className="ml-1 text-red-500">
                            *
                        </span>

                    </label>


                    <textarea
                        id="remarks"
                        value={remarks}
                        onChange={(e) => setRemarks(e.target.value)}
                        rows={5}
                        maxLength={500}
                        placeholder="Enter your remarks..."
                        className="
                            w-full
                            resize-none
                            rounded-lg
                            border
                            border-slate-300
                            px-4
                            py-3
                            text-sm
                            text-slate-800
                            outline-none
                            transition
                            placeholder:text-slate-400
                            focus:border-blue-500
                            focus:ring-2
                            focus:ring-blue-100
                        "
                    />


                    {/* Character Count */}

                    <div className="mt-2 flex justify-end">

                        <span className="text-xs text-slate-400">
                            {remarks.length}/500
                        </span>

                    </div>

                </div>


                {/* ================= FOOTER ================= */}

                <div
                    className="
                        flex
                        justify-end
                        gap-3
                        border-t
                        border-slate-200
                        px-6
                        py-4
                    "
                >

                    {/* Cancel */}

                    <button
                        type="button"
                        onClick={handleClose}
                        className="
                            rounded-lg
                            border
                            border-slate-300
                            px-5
                            py-2
                            text-sm
                            font-medium
                            text-slate-700
                            transition
                            hover:bg-slate-50
                        "
                    >
                        Cancel
                    </button>


                    {/* Submit */}

                    <button
                        type="button"
                        disabled={!remarks.trim()}
                        onClick={handleSubmit}
                        className="
                            rounded-lg
                            bg-blue-600
                            px-5
                            py-2
                            text-sm
                            font-medium
                            text-white
                            transition
                            hover:bg-blue-700
                            disabled:cursor-not-allowed
                            disabled:bg-slate-300
                        "
                    >
                        Submit Remarks
                    </button>

                </div>

            </div>

        </div>
    );
}

