interface HealthDotProps {
  status: "up" | "down" | "unknown";
}

const statusColors: Record<string, string> = {
  up: "bg-green-500",
  down: "bg-red-500",
  unknown: "bg-gray-500",
};

export function HealthDot({ status }: HealthDotProps) {
  return (
    <span
      className={`inline-block h-2 w-2 rounded-full ${statusColors[status]}`}
      aria-label={`Status: ${status}`}
    />
  );
}
