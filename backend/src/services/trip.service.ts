import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";

export type CreateTripInput = {
  origin: string;
  destination: string;
  startDate: Date;
  endDate: Date;
  travellerCount: number;
  budgetTotal: number;
};

export type UpdateTripInput = Partial<CreateTripInput>;

const dateOnly = (d: Date): string => d.toISOString().slice(0, 10);

function serializeTrip<
  T extends { startDate: Date; endDate: Date; budgetTotal: unknown },
>(trip: T) {
  return {
    ...trip,
    startDate: dateOnly(trip.startDate),
    endDate: dateOnly(trip.endDate),
    budgetTotal: Number(trip.budgetTotal),
  };
}

function serializeOption(option: Record<string, unknown>) {
  const out: Record<string, unknown> = { ...option };
  for (const key of ["price", "pricePerNight", "totalPrice"]) {
    if (key in out) out[key] = Number(out[key]);
  }
  for (const key of ["checkIn", "checkOut", "departureTime", "arrivalTime"]) {
    const v = out[key];
    if (v instanceof Date)
      out[key] =
        key === "checkIn" || key === "checkOut" ? dateOnly(v) : v.toISOString();
  }
  return out;
}

function assertDateOrder(startDate: Date, endDate: Date): void {
  if (endDate.getTime() < startDate.getTime()) {
    throw new AppError("endDate must be on or after startDate", 400);
  }
}

export async function createTrip(userId: string, input: CreateTripInput) {
  assertDateOrder(input.startDate, input.endDate);

  const trip = await prisma.trip.create({
    data: {
      userId,
      origin: input.origin.trim(),
      destination: input.destination.trim(),
      startDate: input.startDate,
      endDate: input.endDate,
      travellerCount: input.travellerCount,
      budgetTotal: input.budgetTotal,
    },
  });

  return serializeTrip(trip);
}

export async function listTrips(userId: string) {
  const trips = await prisma.trip.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: {
          transportOptions: true,
          accomodationOptions: true,
          tripActivities: true,
        },
      },
    },
  });

  return trips.map(({ _count, ...trip }) => ({
    ...serializeTrip(trip),
    counts: _count,
  }));
}

export async function getTripById(userId: string, tripId: string) {
  const trip = await prisma.trip.findFirst({
    where: { id: tripId, userId },
    include: {
      transportOptions: true,
      accomodationOptions: true,
      tripActivities: { include: { activity: true } },
    },
  });

  if (!trip) throw new AppError("Trip not found", 404);

  return {
    ...serializeTrip(trip),
    transportOptions: trip.transportOptions.map((o) =>
      serializeOption(o as unknown as Record<string, unknown>),
    ),
    accomodationOptions: trip.accomodationOptions.map((o) =>
      serializeOption(o as unknown as Record<string, unknown>),
    ),
  };
}

export async function updateTrip(
  userId: string,
  tripId: string,
  input: UpdateTripInput,
) {
  const existing = await prisma.trip.findFirst({
    where: { id: tripId, userId },
  });
  if (!existing) throw new AppError("Trip not found", 404);

  const startDate = input.startDate ?? existing.startDate;
  const endDate = input.endDate ?? existing.endDate;
  assertDateOrder(startDate, endDate);

  const trip = await prisma.trip.update({
    where: { id: tripId },
    data: {
      ...(input.origin !== undefined && { origin: input.origin.trim() }),
      ...(input.destination !== undefined && {
        destination: input.destination.trim(),
      }),
      ...(input.startDate !== undefined && { startDate: input.startDate }),
      ...(input.endDate !== undefined && { endDate: input.endDate }),
      ...(input.travellerCount !== undefined && {
        travellerCount: input.travellerCount,
      }),
      ...(input.budgetTotal !== undefined && {
        budgetTotal: input.budgetTotal,
      }),
    },
  });

  return serializeTrip(trip);
}

export async function deleteTrip(userId: string, tripId: string) {
  const existing = await prisma.trip.findFirst({
    where: { id: tripId, userId },
  });
  if (!existing) throw new AppError("Trip not found", 404);

  await prisma.trip.delete({ where: { id: tripId } });
  return { id: tripId };
}
