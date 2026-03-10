interface BadgeProps {
  label: string;
  variant?: "default" | "success" | "warning" | "danger" | "muted";
}

const variantStyles: Record<string, string> = {
  default: "bg-amber-500/15 text-amber-500",
  success: "bg-green-500/15 text-green-500",
  warning: "bg-amber-500/15 text-amber-500",
  danger: "bg-red-500/15 text-red-500",
  muted: "bg-gray-500/15 text-gray-400",
};

export function Badge({ label, variant = "default" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variantStyles[variant]}`}
    >
      {label}
    </span>
  );
}
