import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";

export type TransportModeValue = "FLIGHT" | "TRAIN" | "BUS" | "CAB";
export type JourneyTypeValue = "OUTBOUND" | "RETURN" | "LOCAL";

export type CreateTransportInput = {
  mode: TransportModeValue;
  journeyType: JourneyTypeValue;
  departure: string;
  arrival: string;
  subclass?: string;
  departureTime?: Date;
  arrivalTime?: Date;
  durationMin?: number;
  provider?: string;
  price: number;
};

export type SelectTransportInput = {
  outboundId?: string | null;
  returnId?: string | null;
};

function serializeTransport(option: Record<string, unknown>) {
  return {
    ...option,
    price: Number(option.price),
    departureTime:
      option.departureTime instanceof Date
        ? option.departureTime.toISOString()
        : option.departureTime,
    arrivalTime:
      option.arrivalTime instanceof Date
        ? option.arrivalTime.toISOString()
        : option.arrivalTime,
  };
}

async function ownedTrip(userId: string, tripId: string) {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw new AppError("Trip not found", 404);
  return trip;
}

export async function addTransport(
  userId: string,
  tripId: string,
  input: CreateTransportInput,
) {
  await ownedTrip(userId, tripId);

  if (
    input.departureTime &&
    input.arrivalTime &&
    input.arrivalTime.getTime() <= input.departureTime.getTime()
  ) {
    throw new AppError("arrivalTime must be after departureTime", 400);
  }

  const option = await prisma.transportOption.create({
    data: {
      tripId,
      mode: input.mode,
      journeyType: input.journeyType,
      departure: input.departure.trim(),
      arrival: input.arrival.trim(),
      ...(input.subclass !== undefined && { subclass: input.subclass.trim() }),
      ...(input.departureTime !== undefined && {
        departureTime: input.departureTime,
      }),
      ...(input.arrivalTime !== undefined && {
        arrivalTime: input.arrivalTime,
      }),
      ...(input.durationMin !== undefined && {
        durationMin: input.durationMin,
      }),
      ...(input.provider !== undefined && { provider: input.provider.trim() }),
      price: input.price,
    },
  });

  return serializeTransport(option as unknown as Record<string, unknown>);
}

export async function listTransport(userId: string, tripId: string) {
  await ownedTrip(userId, tripId);

  const options = await prisma.transportOption.findMany({
    where: { tripId },
    orderBy: [{ journeyType: "asc" }, { price: "asc" }],
  });

  const grouped: Record<
    JourneyTypeValue,
    ReturnType<typeof serializeTransport>[]
  > = {
    OUTBOUND: [],
    RETURN: [],
    LOCAL: [],
  };

  for (const option of options) {
    grouped[option.journeyType].push(
      serializeTransport(option as unknown as Record<string, unknown>),
    );
  }

  return grouped;
}

export async function deleteTransport(
  userId: string,
  tripId: string,
  transportId: string,
) {
  await ownedTrip(userId, tripId);

  const option = await prisma.transportOption.findFirst({
    where: { id: transportId, tripId },
  });
  if (!option) throw new AppError("Transport option not found", 404);

  // Clear the selection if it points at the option being deleted.
  if (option.journeyType === "OUTBOUND") {
    await prisma.trip.updateMany({
      where: { id: tripId, selectedTransportOutId: transportId },
      data: { selectedTransportOutId: null },
    });
  }
  if (option.journeyType === "RETURN") {
    await prisma.trip.updateMany({
      where: { id: tripId, selectedTransportReturnId: transportId },
      data: { selectedTransportReturnId: null },
    });
  }

  await prisma.transportOption.delete({ where: { id: transportId } });
  return { id: transportId };
}

export async function selectTransport(
  userId: string,
  tripId: string,
  input: SelectTransportInput,
) {
  await ownedTrip(userId, tripId);

  const checks: Array<[string, string | null | undefined, JourneyTypeValue]> = [
    ["outboundId", input.outboundId, "OUTBOUND"],
    ["returnId", input.returnId, "RETURN"],
  ];

  for (const [key, value, expected] of checks) {
    if (!value) continue;
    const option = await prisma.transportOption.findFirst({
      where: { id: value, tripId },
    });
    if (!option)
      throw new AppError(
        `Transport option ${value} not found on this trip`,
        404,
      );
    if (option.journeyType !== expected) {
      throw new AppError(
        `${key} must reference a ${expected} transport option`,
        400,
      );
    }
  }

  const data: {
    selectedTransportOutId?: string | null;
    selectedTransportReturnId?: string | null;
  } = {};
  if (input.outboundId !== undefined)
    data.selectedTransportOutId = input.outboundId;
  if (input.returnId !== undefined)
    data.selectedTransportReturnId = input.returnId;

  const trip = await prisma.trip.update({ where: { id: tripId }, data });

  return {
    id: trip.id,
    selectedTransportOutId: trip.selectedTransportOutId,
    selectedTransportReturnId: trip.selectedTransportReturnId,
  };
}
