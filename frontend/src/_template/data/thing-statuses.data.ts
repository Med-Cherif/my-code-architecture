import { ThingStatus } from "../interfaces/thing.d";

export const thingStatuses = [
  { value: ThingStatus.DRAFT, label: "statuses.draft", color: "secondary" },
  { value: ThingStatus.PUBLISHED, label: "statuses.published", color: "success" },
] as const;
