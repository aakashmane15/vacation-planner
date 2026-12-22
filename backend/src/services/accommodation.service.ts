import { prisma } from "../lib/prisma.js";
import { AppError } from "../lib/app-error.js";

export type CreateAccommodationInput = {
  hotelName: string;
  location: string;
  checkIn: Date;
  checkOut: Date;
  pricePerNight: number;
  has3dModel?: boolean;
};

export type SelectAccommodationInput = {
  accommodationId: string | null;
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const dateOnly = (d: Date): string => d.toISOString().slice(0, 10);

function serializeAccommodation(option: Record<string, unknown>) {
  return {
    ...option,
    checkIn:
      option.checkIn instanceof Date
        ? dateOnly(option.checkIn)
        : option.checkIn,
    checkOut:
      option.checkOut instanceof Date
        ? dateOnly(option.checkOut)
        : option.checkOut,
    pricePerNight: Number(option.pricePerNight),
    totalPrice: Number(option.totalPrice),
  };
}

async function ownedTrip(userId: string, tripId: string) {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw new AppError("Trip not found", 404);
  return trip;
}

export async function addAccommodation(
  userId: string,
  tripId: string,
  input: CreateAccommodationInput,
) {
  await ownedTrip(userId, tripId);

  const nights = Math.round(
    (input.checkOut.getTime() - input.checkIn.getTime()) / MS_PER_DAY,
  );
  if (nights < 1) {
    throw new AppError(
      "checkOut must be at least one night after checkIn",
      400,
    );
  }

  // totalPrice is derived server-side so it can never disagree with
  // pricePerNight x nights.
  const totalPrice = input.pricePerNight * nights;

  const option = await prisma.accomodationOption.create({
    data: {
      tripId,
      hotelName: input.hotelName.trim(),
      location: input.location.trim(),
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      nights,
      pricePerNight: input.pricePerNight,
      totalPrice,
      has3dModel: input.has3dModel ?? false,
    },
  });

  return serializeAccommodation(option as unknown as Record<string, unknown>);
}

export async function listAccommodation(userId: string, tripId: string) {
  await ownedTrip(userId, tripId);

  const options = await prisma.accomodationOption.findMany({
    where: { tripId },
    orderBy: { totalPrice: "asc" },
  });

  return options.map((o) =>
    serializeAccommodation(o as unknown as Record<string, unknown>),
  );
}

export async function deleteAccommodation(
  userId: string,
  tripId: string,
  accommodationId: string,
) {
  await ownedTrip(userId, tripId);

  const option = await prisma.accomodationOption.findFirst({
    where: { id: accommodationId, tripId },
  });
  if (!option) throw new AppError("Accommodation option not found", 404);

  await prisma.trip.updateMany({
    where: { id: tripId, selectedAccommodationId: accommodationId },
    data: { selectedAccommodationId: null },
  });

  await prisma.accomodationOption.delete({ where: { id: accommodationId } });
  return { id: accommodationId };
}

export async function selectAccommodation(
  userId: string,
  tripId: string,
  input: SelectAccommodationInput,
) {
  await ownedTrip(userId, tripId);

  if (input.accommodationId !== null) {
    const option = await prisma.accomodationOption.findFirst({
      where: { id: input.accommodationId, tripId },
    });
    if (!option) {
      throw new AppError(
        `Accommodation option ${input.accommodationId} not found on this trip`,
        404,
      );
    }
  }

  const trip = await prisma.trip.update({
    where: { id: tripId },
    data: { selectedAccommodationId: input.accommodationId },
  });

  return {
    id: trip.id,
    selectedAccommodationId: trip.selectedAccommodationId,
  };
}
