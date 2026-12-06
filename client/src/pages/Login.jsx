import { Eye, HelpCircle, ShieldCheck, Globe } from "lucide-react";
import loginBg from "../assets/doodle-removebg-preview.png";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useDispatch } from "react-redux";
import { login } from "../redux/slices/auth/authThunks";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { invalidPasswordToast } from "../components/toats/invalidPass";

export default function Login() {

  const dispatch = useDispatch()
  const nav = useNavigate()

  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Enter a valid email")
      .required("Work email is required"),

    password: Yup.string()
      .required("Password is required"),

    remember: Yup.boolean(),
  });

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
      remember: false,
    },

    validationSchema,

    onSubmit: async (values) => {
      console.log(values);
      try {
        const response = await dispatch(login(values)).unwrap();

        console.log(response);

        nav("/dashboard")
      } catch (error) {
        console.log(error);

        toast.error(error);
        // invalidPasswordToast()
        console.log(error)
      }

      // Example
      // dispatch(login(values))
    },
  });

  return (
    <div className="min-h-screen bg-gray-100 p-2">
      <div className="mx-auto flex min-h-[calc(100vh-16px)] overflow-hidden rounded-2xl bg-white shadow-xl">

        {/* LEFT PANEL */}
        <div className="relative hidden lg:flex lg:flex-[3] overflow-hidden bg-gradient-to-br from-blue-700 via-blue-800 to-blue-950 px-12 py-10 text-white">

          {/* Background Image */}
          <img
            src={loginBg}
            alt=""
            className="absolute inset-0 h-full w-full object-contain opacity-10"
          />

          {/* Content */}
          <div className="relative z-10 flex h-full w-full flex-col">

            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20 backdrop-blur-sm">
                <Globe size={20} />
              </div>

              <span className="text-xl font-semibold tracking-wide">
                Nexus HR
              </span>
            </div>

            {/* Hero */}
            <div className="flex flex-1 items-center">

              <div className="max-w-xl rounded-2xl bg-white/10 p-8 backdrop-blur-md">

                <h1 className="text-5xl font-bold leading-tight">
                  The modern pulse of your workplace.
                </h1>

                <p className="mt-6 text-lg leading-8 text-blue-100">
                  Streamline operations, empower your people,
                  and drive growth with the industry's most
                  intuitive human resource management system.
                </p>

              </div>

            </div>

            {/* Stats */}
            <div className="flex gap-14">

              <div>
                <h3 className="text-3xl font-bold">
                  250+
                </h3>

                <p className="mt-1 text-blue-200">
                  Enterprise Partners
                </p>
              </div>

              <div>
                <h3 className="text-3xl font-bold">
                  99.9%
                </h3>

                <p className="mt-1 text-blue-200">
                  System Uptime
                </p>
              </div>

            </div>

            {/* Footer */}

            <div className="mt-8 flex justify-between border-t border-white/20 pt-5 text-sm text-blue-200">

              <span>Nexus HRMS</span>

              <span>© 2026 Nexus Enterprise</span>

            </div>

          </div>
        </div>

        {/* RIGHT PANEL */}

        <div className="flex flex-1 lg:flex-[2] items-center justify-center bg-white px-8 py-10">

          <div className="w-full max-w-md">

            {/* Badge */}

            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">

              <ShieldCheck size={14} />

              Secure Enterprise Login

            </div>

            {/* Heading */}

            <h2 className="mt-5 text-4xl font-bold text-gray-900">

              Sign In

            </h2>

            <p className="mt-2 text-gray-500">

              Access your secure workspace and team dashboard.

            </p>

            {/* Form */}

            <form
              onSubmit={formik.handleSubmit}
              className="mt-8 space-y-5"
            >

              <div>

                <label className="mb-2 block text-sm font-medium">

                  Work Email

                </label>

                <input
                  type="email"
                  name="email"
                  placeholder="name@company.com"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className={`w-full rounded-xl border px-4 py-3 outline-none focus:ring-4 ${formik.touched.email && formik.errors.email
                    ? "border-red-500 focus:ring-red-100"
                    : "border-gray-300 focus:border-blue-600 focus:ring-blue-100"
                    }`}
                />

                {formik.touched.email && formik.errors.email && (
                  <p className="mt-1 text-sm text-red-500">
                    {formik.errors.email}
                  </p>
                )}

              </div>

              <div>

                <div className="mb-2 flex justify-between">

                  <label className="text-sm font-medium">

                    Password

                  </label>

                  <button
                    type="button"
                    className="text-sm text-blue-600"
                  >

                    Forgot Password?

                  </button>

                </div>

                <div className="relative">

                  <input
                    type="password"
                    name="password"
                    placeholder="••••••••"
                    value={formik.values.password}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className={`w-full rounded-xl border px-4 py-3 pr-11 outline-none focus:ring-4 ${formik.touched.password && formik.errors.password
                      ? "border-red-500 focus:ring-red-100"
                      : "border-gray-300 focus:border-blue-600 focus:ring-blue-100"
                      }`}
                  />

                  {formik.touched.password && formik.errors.password && (
                    <p className="mt-1 text-sm text-red-500">
                      {formik.errors.password}
                    </p>
                  )}

                  <Eye
                    size={18}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer"
                  />

                </div>

              </div>

              <label className="flex items-center gap-2 text-sm text-gray-600">

                <input
                  type="checkbox"
                  className="h-4 w-4 rounded"
                />

                Keep me signed in for 30 days

              </label>

              <button
                type="submit"
                disabled={formik.isSubmitting}
                className="w-full rounded-xl bg-blue-700 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {formik.isSubmitting ? "Signing In..." : "Sign In to Portal"}
              </button>

            </form>

            {/* Footer */}

            <div className="mt-10 flex flex-wrap items-center justify-center gap-5 text-sm text-gray-500">

              <div className="flex items-center gap-1">

                <HelpCircle size={14} />

                Help Desk

              </div>

              <button>System Status</button>

              <button>Privacy</button>

              <button>Security</button>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}