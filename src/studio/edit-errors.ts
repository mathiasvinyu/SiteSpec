import type { EditFailure, EditResult, EditSuccess } from "../blueprint/spec-editor.js";

/** An edit the SpecEditor refused, carried up to the HTTP layer with the status code it deserves. */
export class StudioEditError extends Error {
  constructor(public readonly failure: EditFailure) {
    super(failure.message);
  }
  get code(): string {
    return this.failure.code;
  }
  get problems(): EditFailure["problems"] {
    return this.failure.problems;
  }
  get status(): number {
    switch (this.failure.code) {
      case "APPROVAL_WOULD_BE_REVOKED":
      case "CONFLICT":
        return 409;
      case "INVALID":
      case "SYNTAX":
        return 422;
      case "UNREADABLE":
        return 404;
      default:
        return 400;
    }
  }
  toJSON(): Record<string, unknown> {
    return { success: false, error: this.message, code: this.code, problems: this.problems };
  }
}

/** Returns the success, or throws the failure as a StudioEditError. */
export function unwrapEdit(result: EditResult): EditSuccess {
  if (!result.ok) throw new StudioEditError(result);
  return result;
}
