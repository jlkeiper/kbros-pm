interface BadgeProps {
  label: string;
  variant?: "default" | "success" | "warning" | "danger" | "muted";
}

const variantStyles: Record<string, string> = {
  default: "bg-[#e94560]/15 text-[#e94560]",
  success: "bg-green-500/15 text-green-500",
  warning: "bg-[#e94560]/15 text-[#e94560]",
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
