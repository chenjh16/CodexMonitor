type BranchValidationLabels = {
  dot: string;
  spaces: string;
  slashEdges: string;
  doubleSlash: string;
  lockSuffix: string;
  doubleDot: string;
  atBrace: string;
  invalidChars: string;
  dotSuffix: string;
};

const DEFAULT_BRANCH_VALIDATION_LABELS: BranchValidationLabels = {
  dot: "Branch name cannot be '.' or '..'.",
  spaces: "Branch name cannot contain spaces.",
  slashEdges: "Branch name cannot start or end with '/'.",
  doubleSlash: "Branch name cannot contain '//'.",
  lockSuffix: "Branch name cannot end with '.lock'.",
  doubleDot: "Branch name cannot contain '..'.",
  atBrace: "Branch name cannot contain '@{'.",
  invalidChars: "Branch name contains invalid characters.",
  dotSuffix: "Branch name cannot end with '.'.",
};

export function validateBranchName(
  name: string,
  labels: BranchValidationLabels = DEFAULT_BRANCH_VALIDATION_LABELS,
): string | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (trimmed === "." || trimmed === "..") {
    return labels.dot;
  }
  if (/\s/.test(trimmed)) {
    return labels.spaces;
  }
  if (trimmed.startsWith("/") || trimmed.endsWith("/")) {
    return labels.slashEdges;
  }
  if (trimmed.includes("//")) {
    return labels.doubleSlash;
  }
  if (trimmed.endsWith(".lock")) {
    return labels.lockSuffix;
  }
  if (trimmed.includes("..")) {
    return labels.doubleDot;
  }
  if (trimmed.includes("@{")) {
    return labels.atBrace;
  }
  const invalidChars = ["~", "^", ":", "?", "*", "[", "\\"];
  if (invalidChars.some((char) => trimmed.includes(char))) {
    return labels.invalidChars;
  }
  if (trimmed.endsWith(".")) {
    return labels.dotSuffix;
  }
  return null;
}
