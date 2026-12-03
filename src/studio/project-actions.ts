import { SpecEditor, type EditProblem } from "../blueprint/spec-editor.js";
import { buildProjectModel } from "./project-model.js";
import { StudioEditError, unwrapEdit } from "./edit-errors.js";

/** Sign-off is only ever recorded here, so it always names a person and always follows a real readiness check. */
export class NotReadyError extends Error {
  constructor(
    message: string,
    public readonly problems: EditProblem[]
  ) {
    super(message);
  }
}

export interface ApproveOptions {
  approvedBy: string;
  ifMatch?: string;
}

/** Stages whose checks must all hold before anyone can sign the project off. Publish depends on the sign-off itself. */
const BEFORE_APPROVAL = new Set(["brief", "research", "structure", "design", "build", "review"]);

export function approveProject(specFile: string, options: ApproveOptions): { etag: string; approvedBy: string; approvedAt: string } {
  const approvedBy = String(options.approvedBy ?? "").trim();
  if (approvedBy.length < 2 || approvedBy.length > 120) {
    throw new NotReadyError("Sign-off must name the person approving it.", [{ message: "approvedBy must be 2 to 120 characters, for example a name and role." }]);
  }

  const model = buildProjectModel(specFile);
  if (model.lifecycle === "approved") {
    throw new StudioEditError({ ok: false, code: "CONFLICT", message: "This specification is already approved." });
  }

  const open = model.stages
    .filter((s) => BEFORE_APPROVAL.has(s.id))
    .flatMap((s) => s.checks.map((c) => ({ stage: s.title, ...c })))
    .filter((c) => !c.pass && c.id !== "approved");
  if (open.length > 0) {
    throw new NotReadyError(
      "The project is not ready to approve yet.",
      open.map((c) => ({ message: `${c.stage}: ${c.label}${c.detail ? ` (${c.detail})` : ""}`, path: c.action?.path }))
    );
  }

  const approvedAt = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  const result = unwrapEdit(
    new SpecEditor(specFile).mutate(
      (doc) => {
        doc.setIn(["metadata", "status"], "approved");
        doc.setIn(["metadata", "approval"], { approvedBy, approvedAt });
      },
      { ifMatch: options.ifMatch }
    )
  );
  return { etag: result.etag, approvedBy, approvedAt };
}
