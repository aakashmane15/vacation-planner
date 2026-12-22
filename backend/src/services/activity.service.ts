import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";

export type ActivityCategoryValue =
  | "FOOD"
  | "ADVENTURE"
  | "CULTURAL"
  | "SIGHTSEEING";

export type SelectActivityInput = {
  activityId: string;
  participants: number;
  mandatory?: boolean;
};

function serializeActivity(a: Record<string, unknown>) {
  return {
    ...a,
    price: Number(a.price),
    estimatedCost:
      a.priceUnit === "PER_PERSON"
        ? Number(a.price) * Number(a.participants ?? 1)
        : Number(a.price),
  };
}

// Public catalogue — no auth needed to browse, optional category filter.
export async function listActivities(category?: ActivityCategoryValue) {
  const activities = await prisma.activity.findMany({
    ...(category ? { where: { category } } : {}),
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });
  return activities.map((a) => ({
    ...serializeActivity(a as unknown as Record<string, unknown>),
    participants: 1,
  }));
}

async function ownedTrip(userId: string, tripId: string) {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw new AppError("Trip not found", 404);
  return trip;
}

export async function addTripActivity(
  userId: string,
  tripId: string,
  input: SelectActivityInput,
) {
  const trip = await ownedTrip(userId, tripId);

  const activity = await prisma.activity.findUnique({
    where: { id: input.activityId },
  });
  if (!activity) throw new AppError("Activity not found", 404);
  if (input.participants > trip.travellerCount) {
    throw new AppError(
      `participants (${input.participants}) cannot exceed travellerCount (${trip.travellerCount})`,
      400,
    );
  }

  const existing = await prisma.tripActivity.findUnique({
    where: { tripId_activityId: { tripId, activityId: input.activityId } },
  });
  if (existing)
    throw new AppError("This activity is already selected for the trip", 409);

  const tripActivity = await prisma.tripActivity.create({
    data: {
      tripId,
      activityId: input.activityId,
      participants: input.participants,
      mandatory: input.mandatory ?? false,
    },
    include: { activity: true },
  });

  return {
    id: tripActivity.id,
    tripId: tripActivity.tripId,
    activityId: tripActivity.activityId,
    participants: tripActivity.participants,
    mandatory: tripActivity.mandatory,
    createdAt: tripActivity.createdAt,
    activity: serializeActivity({
      ...tripActivity.activity,
      participants: tripActivity.participants,
    } as unknown as Record<string, unknown>),
  };
}

export async function listTripActivities(userId: string, tripId: string) {
  await ownedTrip(userId, tripId);

  const rows = await prisma.tripActivity.findMany({
    where: { tripId },
    include: { activity: true },
    orderBy: { createdAt: "asc" },
  });

  const selected = rows.map((r) => ({
    id: r.id,
    tripId: r.tripId,
    activityId: r.activityId,
    participants: r.participants,
    mandatory: r.mandatory,
    createdAt: r.createdAt,
    activity: serializeActivity({
      ...r.activity,
      participants: r.participants,
    } as unknown as Record<string, unknown>),
  }));

  const totalEstimatedCost = selected.reduce(
    (sum, s) => sum + Number(s.activity.estimatedCost),
    0,
  );
  return { activities: selected, totalEstimatedCost };
}

export async function removeTripActivity(
  userId: string,
  tripId: string,
  activityId: string,
) {
  await ownedTrip(userId, tripId);

  const row = await prisma.tripActivity.findUnique({
    where: { tripId_activityId: { tripId, activityId } },
  });
  if (!row)
    throw new AppError("This activity is not selected for the trip", 404);

  await prisma.tripActivity.delete({ where: { id: row.id } });
  return { activityId };
}
