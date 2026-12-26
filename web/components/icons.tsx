// Material Symbols Outlined (Apache-2.0), inlined so no icon font is loaded.
const paths = {
  arrowForward: "M647-440H160v-80h487L423-744l57-56 320 320-320 320-57-56 224-224Z",
  add: "M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z",
};

export function Icon({ name, className }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg
      viewBox="0 -960 960 960"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d={paths[name]} />
    </svg>
  );
}
