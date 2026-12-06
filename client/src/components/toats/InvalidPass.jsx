import { AlertTriangle } from "lucide-react";
import { toast } from "react-toastify";

export const invalidPasswordToast = () => {
    toast(
        <div className="flex items-start gap-4 p-4 text-slate-900">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100">
                <AlertTriangle className="h-5 w-5 text-red-500" />
            </div>

            <div>
                <h3 className="font-semibold">
                    Invalid Password
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                    The password you entered is incorrect.
                </p>
            </div>
        </div>,
        {
            icon: false,
        }
    );
};