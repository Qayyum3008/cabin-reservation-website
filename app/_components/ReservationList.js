"use client"

import { useOptimistic } from "react";
import { deleteBooking } from "@/app/_lib/actions";

const { default: ReservationCard } = require("@/app/_components/ReservationCard");

function ReservationList({bookings}) {

  const [optimisticBookings, optimisticDelete] = useOptimistic(bookings, (curBookings, bookingId) => {
    return curBookings.filter(booking => booking.id !== bookingId)
  })

  async function handleDelete(bookingId) {
    optimisticDelete(bookingId)
    await deleteBooking(bookingId)
  }

  return (
    <ul className="space-y-6">
      {optimisticBookings.map((booking) => (
        <ReservationCard booking={booking} key={booking.id} onDelete={handleDelete} />
      ))}
    </ul>
  );
}

export default ReservationList;