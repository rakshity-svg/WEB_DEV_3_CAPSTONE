import React, { useMemo } from 'react';

export const SeatGrid = ({
  totalSeats,
  bookedSeatNumbers = [],
  selectedSeats = [],
  onToggleSeat
}) => {
  const seatsPerRow = 10;

  const seatMatrix = useMemo(() => {
    const rows = [];
    const rowCount = Math.ceil(totalSeats / seatsPerRow);

    for (let r = 0; r < rowCount; r++) {
      const rowLetter = String.fromCharCode(65 + r);
      const rowSeats = [];
      for (let s = 1; s <= seatsPerRow; s++) {
        const seatIndex = r * seatsPerRow + s;
        if (seatIndex <= totalSeats) {
          rowSeats.push(`${rowLetter}${s}`);
        }
      }
      rows.push({ letter: rowLetter, seats: rowSeats });
    }
    return rows;
  }, [totalSeats, seatsPerRow]);

  return (
    <div className="seat-layout-card">
      <div className="detail-screen-curve" />

      <div className="seat-grid">
        {seatMatrix.map((row) => (
          <div key={row.letter} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span
              style={{
                width: 20,
                textAlign: 'center',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: 'var(--text-subtle)'
              }}
            >
              {row.letter}
            </span>

            {row.seats.map((seatId) => {
              const isBooked = bookedSeatNumbers.includes(seatId);
              const isSelected = selectedSeats.includes(seatId);

              let seatClass = 'seat-btn available';
              if (isBooked) {
                seatClass = 'seat-btn booked';
              } else if (isSelected) {
                seatClass = 'seat-btn selected';
              }

              return (
                <button
                  key={seatId}
                  type="button"
                  className={seatClass}
                  disabled={isBooked}
                  onClick={() => onToggleSeat(seatId)}
                  title={isBooked ? `Seat ${seatId} (Booked)` : `Seat ${seatId}`}
                >
                  {seatId}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="seat-legend">
        <div className="legend-item">
          <div className="legend-box legend-available" />
          <span>Available</span>
        </div>
        <div className="legend-item">
          <div className="legend-box legend-selected" />
          <span>Selected</span>
        </div>
        <div className="legend-item">
          <div className="legend-box legend-booked" />
          <span>Reserved / Booked</span>
        </div>
      </div>
    </div>
  );
};
