export const PROJECT_STAGE_PROGRESS = {
  Planning: 20,
  "Wedding captured": 40,
  Editing: 60,
  Review: 80,
  Delivered: 100,
} as const;

export type ProjectStageName = keyof typeof PROJECT_STAGE_PROGRESS;

export function projectProgressForStage(stage: unknown) {
  return typeof stage === "string" && stage in PROJECT_STAGE_PROGRESS
    ? PROJECT_STAGE_PROGRESS[stage as ProjectStageName]
    : 0;
}
