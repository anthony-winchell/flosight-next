import { projectTypeLabel } from "@/lib/projectTypes";
import { formatDateOnly } from "@/lib/formatDate";

type Props = {
  projectType: string;
  projectDate: string;
  projectLocation: string;
  projectBudget: string;
};

export default function ProjectCard(props: Props) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold mb-5">Project Details</h2>

      <div className="grid sm:grid-cols-2 gap-6">
        <Info label="Service" value={projectTypeLabel(props.projectType)} />

        <Info
          label="Requested Date"
          value={formatDateOnly(props.projectDate)}
        />

        <Info label="Location" value={props.projectLocation} />

        <Info label="Budget" value={props.projectBudget} />
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </p>

      <p className="mt-1">{value}</p>
    </div>
  );
}
