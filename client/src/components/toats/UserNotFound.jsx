import { UserX } from "lucide-react";
import { toast } from "react-toastify";

export const userNotFoundToast = () =>
  toast(
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/20 backdrop-blur">
        <UserX
          size={20}
          className="text-orange-400"
        />
      </div>

      <div>
        <h3 className="font-semibold text-white">
          User Not Found
        </h3>

        <p className="mt-1 text-sm text-white/80">
          We couldn't find an account with this
          email address.
        </p>
      </div>
    </div>,
    {
      autoClose: 3000,
      hideProgressBar: true,
      closeButton: false,
      className:
        "!bg-white/10 !backdrop-blur-xl !border !border-white/20 !rounded-2xl !shadow-2xl",
    }
  );