import type { CoreEntity } from "@/common/interfaces/core-entity";

export enum ThingStatus {
  DRAFT = "draft",
  PUBLISHED = "published",
}

export interface Thing extends CoreEntity {
  name: string;
  status: ThingStatus;
}
