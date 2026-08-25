import { thingStatuses } from "../data/thing-statuses.data";
import { ThingStatus } from "../interfaces/thing.d";

export const getThingStatusConfig = (status: ThingStatus) =>
  thingStatuses.find((item) => item.value === status) ?? thingStatuses[0];
