"use client";

import { useReservation } from "@/app/_components/ReservationContext";
import {
  addDays,
  differenceInDays,
  isPast,
  isSameDay,
  isWithinInterval,
  subDays,
} from "date-fns";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";

function isAlreadyBooked(range, datesArr) {
  return (
    range.from &&
    range.to &&
    datesArr.some((date) =>
      isWithinInterval(date, { start: range.from, end: range.to })
    )
  );
}

function DateSelector({ settings, cabin, bookedDates }) {
  const { range, setRange, resetRange } = useReservation();

  const displayRange = isAlreadyBooked(range, bookedDates) ? {} : range
  // CHANGE
  const { regularPrice, discount } = cabin;
  const numNights = differenceInDays(displayRange.to, displayRange.from);

  const cabinPrice = numNights * regularPrice - discount;

  // SETTINGS
  const { minBookingLength, maxBookingLength } = settings;

  // 🧩 Compute dynamic disabled days
  let disabledDays = [
    (date) => isPast(date),
    ...bookedDates.map((d) => ({ from: d, to: d })), // disable booked
  ];

  if (range?.from && !range?.to) {
    const startDisable = subDays(range.from, minBookingLength - 1);
    const endDisable = addDays(range.from, minBookingLength - 1);

    // disable days before and after the minimum range
    disabledDays.push(
      { from: new Date(0), to: subDays(startDisable, 1) }, // before earliest
      { from: addDays(range.from, 1), to: endDisable } // after selected but within min
    );
  }
  return (
    <div className="flex flex-col justify-between col-span-3">
      <DayPicker
        className="pt-12 place-self-center"
        mode="range"
        selected={displayRange}
        onSelect={setRange}
        min={minBookingLength + 1}
        max={maxBookingLength}
        fromMonth={new Date()}
        fromDate={new Date()}
        toYear={new Date().getFullYear() + 5}
        captionLayout="dropdown"
        numberOfMonths={2}
        disabled={disabledDays}
        classNames={{
          day: "cursor-pointer transition-colors duration-150 rounded-full hover:bg-accent-500",
          selected: "focus:outline-none focus:ring-0 bg-accent-500",
          range_start: "bg-accent-500 text-white rounded-l-full",
          range_middle: "bg-accent-500 text-white",
          range_end: "bg-accent-500 text-white rounded-r-full",
          today: "text-accent-500 font-semibold",
        }}
      />

      <div className="flex items-center justify-between px-8 bg-accent-500 text-primary-800 h-[72px]">
        <div className="flex items-baseline gap-6">
          <p className="flex gap-2 items-baseline">
            {discount > 0 ? (
              <>
                <span className="text-2xl">${regularPrice - discount}</span>
                <span className="line-through font-semibold text-primary-700">
                  ${regularPrice}
                </span>
              </>
            ) : (
              <span className="text-2xl">${regularPrice}</span>
            )}
            <span className="">/night</span>
          </p>
          {numNights ? (
            <>
              <p className="bg-accent-600 px-3 py-2 text-2xl">
                <span>&times;</span> <span>{numNights}</span>
              </p>
              <p>
                <span className="text-lg font-bold uppercase">Total</span>{" "}
                <span className="text-2xl font-semibold">${cabinPrice}</span>
              </p>
            </>
          ) : null}
        </div>

        {range.from || range.to ? (
          <button
            className="border border-primary-800 py-2 px-4 text-sm font-semibold"
            onClick={() => resetRange()}
          >
            Clear
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default DateSelector;
