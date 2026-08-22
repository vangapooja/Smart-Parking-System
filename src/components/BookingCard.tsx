import React from 'react';
import { Calendar, Clock, MapPin, Car, QrCode, CheckCircle2 } from 'lucide-react';
import { Card } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';

interface BookingCardProps {
  bookingId?: string;
  slotNumber?: string;
  zone?: string;
  startTime?: string;
  endTime?: string;
  vehiclePlate?: string;
  status?: 'confirmed' | 'active' | 'completed' | 'cancelled';
  onSimulateEntry?: () => void;
}

export const BookingCard: React.FC<BookingCardProps> = ({
  bookingId = 'PRK-8921-2026',
  slotNumber = 'A-02',
  zone = 'Zone A - Concourse Level 1',
  startTime = '10:00 AM',
  endTime = '02:00 PM',
  vehiclePlate = 'KA-01-MJ-8821',
  status = 'confirmed',
  onSimulateEntry,
}) => {
  return (
    <Card className="border-indigo-100 bg-gradient-to-br from-white to-slate-50/50" id={`booking-card-${bookingId}`}>
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
            Reservation Pass #{bookingId}
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-0.5">Spot {slotNumber}</h3>
        </div>
        <Badge variant={status === 'active' ? 'success' : 'primary'}>
          {status.toUpperCase()}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-4 py-4 text-xs text-slate-700">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
          <div>
            <p className="text-[10px] text-slate-400 font-medium uppercase">Zone Location</p>
            <p className="font-semibold text-slate-900">{zone}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Car className="w-4 h-4 text-indigo-600 shrink-0" />
          <div>
            <p className="text-[10px] text-slate-400 font-medium uppercase">Vehicle Plate</p>
            <p className="font-mono font-semibold text-slate-900">{vehiclePlate}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-indigo-600 shrink-0" />
          <div>
            <p className="text-[10px] text-slate-400 font-medium uppercase">Valid Time</p>
            <p className="font-semibold text-slate-900">{startTime} - {endTime}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
          <div>
            <p className="text-[10px] text-slate-400 font-medium uppercase">Access State</p>
            <p className="font-semibold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Ready for Entry
            </p>
          </div>
        </div>
      </div>

      <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/80 flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-indigo-900 font-medium">
          <QrCode className="w-4 h-4 text-indigo-600" />
          <span>Active Digital Pass</span>
        </div>
        {onSimulateEntry && (
          <Button size="sm" onClick={onSimulateEntry} id="btn-simulate-entry-pass">
            Simulate Entry Gate
          </Button>
        )}
      </div>
    </Card>
  );
};

export default BookingCard;
