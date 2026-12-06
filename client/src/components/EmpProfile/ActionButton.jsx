// src/components/EmployeeProfile/ActionButton.jsx

export default function ActionButton({
  icon,
  label,
  variant = "primary",
  onClick,
}) {
  const variants = {
    primary:
      "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg",

    secondary:
      "bg-white/10 text-white border border-white/20 backdrop-blur hover:bg-white/20",

    danger:
      "bg-red-600 text-white hover:bg-red-700 shadow-md hover:shadow-lg",
  };

  return (
    <button
      onClick={onClick}
      className={`
        inline-flex items-center gap-2
        h-11 px-5
        rounded-xl
        font-medium
        text-sm
        transition-all duration-300
        hover:-translate-y-0.5
        active:translate-y-0
        ${variants[variant]}
      `}
    >
      {icon}

      <span>{label}</span>
    </button>
  );
}