
import { Camera, Pencil, Plus } from "lucide-react";
import { useFormikContext } from "formik";
import { useEffect } from "react";

export default function UploadPhoto() {
  const {
    values,
    setFieldValue,
    setFieldTouched,
    errors,
    touched,
  } = useFormikContext();

  useEffect(() => {
    console.log("it is happening");

  }, [])

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];

    setFieldTouched("PersonalDetails.photo", true);

    if (!file) return;

    setFieldValue("PersonalDetails.photo", file);
  };
  const preview =
    values.PersonalDetails.photo instanceof File
      ? URL.createObjectURL(values.PersonalDetails.photo)
      : null;

  return (
    <div className="flex flex-col items-center">

      <div className="relative">

        <label
          htmlFor="employee-photo"
          className="
          flex
          h-28
          w-28
          cursor-pointer
          items-center
          justify-center
          overflow-hidden
          rounded-full
          border-2
          border-dashed
          border-slate-300
          bg-slate-50
          transition
          hover:border-blue-500
          hover:bg-blue-50
          "
        >
          {preview ? (
            <img
              src={preview}
              alt="Employee"
              className="h-full w-full object-cover"
            />
          ) : (
            <Camera
              size={34}
              className="text-slate-400"
            />
          )}
        </label>

        <input
          name="photo"
          id="employee-photo"
          type="file"
          accept="image/png,image/jpeg,image/jpg"
          className="hidden"
          onChange={handlePhotoChange}
        />

        <label
          htmlFor="employee-photo"
          className="
          absolute
          bottom-1
          right-1
          flex
          h-8
          w-8
          cursor-pointer
          items-center
          justify-center
          rounded-full
          bg-blue-700
          text-white
          shadow-md
          hover:bg-blue-800
          "
        >
          <Plus size={15} />
        </label>

      </div>
      {touched.PersonalDetails?.photo && errors.PersonalDetails?.photo && (
        <p className="mt-3 text-center text-sm text-red-500">
          {errors.PersonalDetails.photo}
        </p>
      )}

      <p className="mt-4 font-medium text-slate-700">
        Upload Photo
      </p>

      <p className="mt-1 text-center text-xs text-slate-500">
        JPG, PNG
        <br />
        Maximum size 2 MB
      </p>

      {values.PersonalDetails.photo && (
        <p
          className="mt-3 max-w-[170px] truncate text-center text-xs text-green-600"
          title={values.PersonalDetails.photo.name}
        >
          {values.PersonalDetails.photo.name}
        </p>
      )}

    </div>
  );
}