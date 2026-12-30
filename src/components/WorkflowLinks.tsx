import Link from "next/link";

const WORKFLOW_LINKS = [
  {
    href: "/ad-free-photo-geotagging",
    title: "Ad-Free Photo Geo Tagging",
    desc: "Clean, popup-free browser geotagging with zero accounts or tracking.",
  },
  {
    href: "/exif-photo-geotagging",
    title: "EXIF Photo Geo Tagging",
    desc: "Stamp real embedded GPSLatitude, GPSLongitude, and DateTimeOriginal.",
  },
  {
    href: "/bulk-geotag-photos-online",
    title: "Bulk Geotag Photos Online",
    desc: "Stamp 20+ site photos at once and download them in a single ZIP.",
  },
  {
    href: "/gps-map-camera-alternative",
    title: "GPS Map Camera Alternative",
    desc: "Stamp already-taken photos online without installing bloated apps.",
  },
  {
    href: "/property-registration-india",
    title: "Property & e-Stamp India",
    desc: "Portal-ready stamps under 500 KB for Sub-Registrar and e-Khata uploads.",
  },
  {
    href: "/check-photo-gps",
    title: "Check Photo GPS (EXIF Viewer)",
    desc: "Verify if hidden GPS coordinates survived transfer before stamping.",
  },
];

interface WorkflowLinksProps {
  currentPath?: string;
}

export function WorkflowLinks({ currentPath }: WorkflowLinksProps) {
  const items = WORKFLOW_LINKS.filter((link) => link.href !== currentPath);

  return (
    <section
      aria-label="Tools and workflows"
      className="mt-16 border-t border-slate-200 pt-12"
    >
      <h2 className="text-xl font-bold tracking-tight text-slate-900">
        More Geo-Tagging Tools &amp; Workflows
      </h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-blue-50/40"
          >
            <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-800">
              {item.title}
            </h3>
            <p className="mt-1 text-sm text-slate-600">{item.desc}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
