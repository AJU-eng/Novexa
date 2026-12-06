
import { useState } from "react";
import {
    ArrowRight,
    Building2,
    CheckCircle2,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    ShieldCheck,
} from "lucide-react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { LoginClient } from "../redux/slices/auth/authThunks";

export default function ClientPortalLogin() {
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const dispatch = useDispatch()
    const nav = useNavigate()

    const [formData, setFormData] = useState({
        client_id: "",
        password: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = {
            client_id: formData.client_id,
            password: formData.password,
            rememberMe,
        };

        console.log("CLIENT LOGIN:", payload);
        try {
            const response = await dispatch(LoginClient(payload)).unwrap();

            console.log(response);

            nav("/clientDashboard")
        } catch (error) {
            console.log(error);

            toast.error(error);
            // invalidPasswordToast()
            console.log(error)
        }

        // Connect your login API / Redux thunk here
        //
        // Example:
        // dispatch(clientLogin(payload));
    };

    const handleForgotPassword = () => {
        console.log("Forgot password:", formData.email);
    };

    const handleSupport = () => {
        console.log("Contact support");
    };

    return (
        <div className="min-h-screen bg-slate-50">

            <div className="flex min-h-screen">

                {/* =====================================================
                    LEFT BRANDING PANEL
                ====================================================== */}

                <div className="relative hidden w-[48%] overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">

                    {/* Background Decoration */}
                    <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-slate-800" />

                    <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-slate-800/70" />

                    <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full border border-slate-800" />


                    {/* Brand */}
                    <div className="relative z-10">

                        <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-950">
                                <Building2 size={20} strokeWidth={2} />
                            </div>

                            <div>
                                <h1 className="text-[16px] font-semibold tracking-tight">
                                    Novexa
                                </h1>

                                <p className="text-[11px] text-slate-500">
                                    Client Portal
                                </p>
                            </div>

                        </div>

                    </div>


                    {/* Main Content */}
                    <div className="relative z-10 max-w-xl">

                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1.5">

                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                            <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
                                Secure Client Access
                            </span>

                        </div>


                        <h2 className="max-w-lg text-[42px] font-semibold leading-[1.12] tracking-[-0.04em]">

                            Your business,
                            <span className="block text-slate-500">
                                connected in one place.
                            </span>

                        </h2>


                        <p className="mt-6 max-w-md text-[14px] leading-7 text-slate-400">

                            Access your contracts, invoices, documents,
                            payments and support requests through one
                            secure client workspace.

                        </p>


                        {/* Features */}
                        <div className="mt-9 space-y-4">

                            {[
                                "Manage contracts and agreements",
                                "View invoices and payment information",
                                "Track requests and business communication",
                            ].map((item) => (

                                <div
                                    key={item}
                                    className="flex items-center gap-3"
                                >

                                    <div className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-700">

                                        <CheckCircle2
                                            size={12}
                                            className="text-slate-400"
                                        />

                                    </div>

                                    <span className="text-[13px] text-slate-400">
                                        {item}
                                    </span>

                                </div>

                            ))}

                        </div>

                    </div>


                    {/* Footer */}
                    <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-600">

                        <span>
                            © 2026 Novexa IT Solutions
                        </span>

                        <span>
                            Secure Client Portal
                        </span>

                    </div>

                </div>


                {/* =====================================================
                    RIGHT LOGIN PANEL
                ====================================================== */}

                <div className="relative flex min-h-screen flex-1 items-center justify-center overflow-hidden bg-white px-5 py-10 sm:px-8">

                    {/* Background Decoration */}
                    <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-slate-50" />

                    <div className="pointer-events-none absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-slate-50" />


                    <div className="relative z-10 w-full max-w-[430px]">

                        {/* =================================================
                            MOBILE BRAND
                        ================================================== */}

                        <div className="mb-12 flex items-center gap-3 lg:hidden">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm">

                                <Building2 size={19} />

                            </div>

                            <div>

                                <p className="text-[15px] font-semibold tracking-tight text-slate-950">
                                    Novexa
                                </p>

                                <p className="text-[11px] font-medium text-slate-400">
                                    Client Portal
                                </p>

                            </div>

                        </div>


                        {/* =================================================
                            HEADER
                        ================================================== */}

                        <div className="mb-8">

                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">

                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                                <span className="text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500">
                                    Client Portal
                                </span>

                            </div>


                            <h2 className="text-[30px] font-semibold tracking-[-0.035em] text-slate-950">
                                Welcome back
                            </h2>


                            <p className="mt-2.5 max-w-sm text-[14px] leading-6 text-slate-500">

                                Sign in to securely access your account,
                                contracts and business information.

                            </p>

                        </div>


                        {/* =================================================
                            LOGIN FORM
                        ================================================== */}

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5"
                        >

                            {/* Email */}
                            <div>

                                <label
                                    htmlFor="client_id"
                                    className="mb-2 block text-[13px] font-medium text-slate-700"
                                >
                                    Email address
                                </label>


                                <div className="group relative">

                                    <Mail
                                        size={17}
                                        strokeWidth={1.8}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-slate-700"
                                    />


                                    <input
                                        id="client_id"
                                        name="client_id"
                                        type="text"
                                        value={formData.client_id}
                                        onChange={handleChange}
                                        placeholder="name@company.com"
                                        autoComplete="email"
                                        required
                                        className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-11 pr-4 text-[14px] text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-100"
                                    />

                                </div>

                            </div>


                            {/* Password */}
                            <div>

                                <div className="mb-2 flex items-center justify-between">

                                    <label
                                        htmlFor="password"
                                        className="text-[13px] font-medium text-slate-700"
                                    >
                                        Password
                                    </label>


                                    <button
                                        type="button"
                                        onClick={handleForgotPassword}
                                        className="text-[12px] font-medium text-slate-500 transition hover:text-slate-950"
                                    >
                                        Forgot password?
                                    </button>

                                </div>


                                <div className="group relative">

                                    <LockKeyhole
                                        size={17}
                                        strokeWidth={1.8}
                                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-slate-700"
                                    />


                                    <input
                                        id="password"
                                        name="password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="Enter your password"
                                        autoComplete="current-password"
                                        required
                                        className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/50 pl-11 pr-12 text-[14px] text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 hover:bg-white focus:border-slate-900 focus:bg-white focus:ring-4 focus:ring-slate-100"
                                    />


                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(
                                                (prev) => !prev
                                            )
                                        }
                                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >

                                        {showPassword ? (
                                            <EyeOff
                                                size={17}
                                                strokeWidth={1.8}
                                            />
                                        ) : (
                                            <Eye
                                                size={17}
                                                strokeWidth={1.8}
                                            />
                                        )}

                                    </button>

                                </div>

                            </div>


                            {/* Remember Me */}
                            <div className="flex items-center">

                                <label className="flex cursor-pointer items-center gap-2.5">

                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) =>
                                            setRememberMe(
                                                e.target.checked
                                            )
                                        }
                                        className="h-4 w-4 cursor-pointer rounded border-slate-300 accent-slate-950"
                                    />

                                    <span className="text-[13px] text-slate-500">
                                        Keep me signed in
                                    </span>

                                </label>

                            </div>


                            {/* Submit */}
                            <button
                                type="submit"
                                className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 text-[14px] font-medium text-white shadow-sm transition-all hover:bg-slate-800 hover:shadow-md active:scale-[0.99]"
                            >

                                <span>
                                    Sign in to portal
                                </span>

                                <ArrowRight
                                    size={16}
                                    strokeWidth={2}
                                    className="transition-transform duration-200 group-hover:translate-x-1"
                                />

                            </button>

                        </form>


                        {/* =================================================
                            SECURITY
                        ================================================== */}

                        <div className="mt-7 flex items-center justify-center gap-2">

                            <ShieldCheck
                                size={15}
                                strokeWidth={1.8}
                                className="text-emerald-600"
                            />

                            <span className="text-[11px] text-slate-400">
                                Secure and encrypted client access
                            </span>

                        </div>


                        {/* =================================================
                            SUPPORT
                        ================================================== */}

                        <div className="my-7 flex items-center gap-4">

                            <div className="h-px flex-1 bg-slate-100" />

                            <span className="whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.12em] text-slate-300">
                                Need assistance?
                            </span>

                            <div className="h-px flex-1 bg-slate-100" />

                        </div>


                        <div className="text-center">

                            <button
                                type="button"
                                onClick={handleSupport}
                                className="text-[13px] font-medium text-slate-700 transition hover:text-slate-950 hover:underline"
                            >
                                Contact client support
                            </button>

                        </div>


                        {/* Footer */}
                        <div className="mt-9 text-center">

                            <p className="text-[11px] text-slate-400">
                                © 2026 Novexa IT Solutions
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

