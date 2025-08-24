interface FlagIconProps {
  country: string;
  className?: string;
}

interface PathData {
  d: string;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
}

interface FlagData {
  viewBox: string;
  paths: PathData[];
}

const flagData: Record<string, FlagData> = {
  uk: {
    viewBox: "0 0 60 40",
    paths: [
      { d: "M0 0h60v40H0z", fill: "#012169" },
      { d: "M0 0h60v40H0z", fill: "#012169" },
      { d: "M6 0l26 18h28v-4L30 0H6zM0 0v4l24 16 36-20H0zM60 40L0 40V36l54-34h6v34zM60 4v36L6 4h54z", fill: "white" },
      { d: "M25 0v40h10V0H25zM0 15v10h60V15H0z", fill: "white" },
      { d: "M30 0v40h4V0h-4zM0 18v4h60v-4H0z", fill: "#C8102E" },
      { d: "M0 40L22 24h4l-26 16zM0 0l22 16h-4L0 4V0zM60 0L38 16h4L60 4V0zM60 40L38 24h-4l26 16z", fill: "#C8102E" }
    ]
  },
  fr: {
    viewBox: "0 0 60 40", 
    paths: [
      { d: "M0 0h20v40H0z", fill: "#002654" },
      { d: "M20 0h20v40H20z", fill: "white" },
      { d: "M40 0h20v40H40z", fill: "#EF4444" }
    ]
  },
  es: {
    viewBox: "0 0 60 40",
    paths: [
      { d: "M0 0h60v40H0z", fill: "#EF4444" },
      { d: "M0 10h60v20H0z", fill: "#FAB308" }
    ]
  },
  cn: {
    viewBox: "0 0 60 40",
    paths: [
      { d: "M0 0h60v40H0z", fill: "#EF4444" },
      { d: "M8 8l4 3-2.5-6L8 8l4-3-6 0z", fill: "#FAB308" },
      { d: "M20 5l1.5 1-1-2.5L20 5l1.5-1-2.5 0z", fill: "#FAB308" },
      { d: "M20 12l1.5 1-1-2.5L20 12l1.5-1-2.5 0z", fill: "#FAB308" },
      { d: "M18 16l1.5 1-1-2.5L18 16l1.5-1-2.5 0z", fill: "#FAB308" },
      { d: "M14 18l1.5 1-1-2.5L14 18l1.5-1-2.5 0z", fill: "#FAB308" }
    ]
  }
};

export function FlagIcon({ country, className = "w-8 h-6" }: FlagIconProps) {
  const flag = flagData[country as keyof typeof flagData];
  
  if (!flag) return null;

  return (
    <svg
      className={`rounded-lg ${className}`}
      viewBox={flag.viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {flag.paths.map((path, index) => (
        <path
          key={index}
          d={path.d}
          fill={path.fill}
          stroke={path.stroke}
          strokeWidth={path.strokeWidth}
        />
      ))}
    </svg>
  );
}
