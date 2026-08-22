import React from 'react';
import { MapPin, Navigation, Zap, Activity } from 'lucide-react';
import { Card } from './Card';
import { Badge } from './Badge';
import { Button } from './Button';

interface ParkingCardProps {
  zoneName: string;
  totalSlots: number;
  availableSlots: number;
  evChargers?: number;
  level: string;
  onReserve?: () => void;
}

export const ParkingCard: React.FC<ParkingCardProps> = ({
  zoneName,
  totalSlots,
  availableSlots,
  evChargers = 0,
  level,
  onReserve,
}) => {
  const isHighAvailability = totalSlots > 0 ? availableSlots / totalSlots > 0.4 : false;

  return (
    <Card className="hover:border-indigo-200 transition-all" id={`zone-card-${zoneName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
      <div className="flex items-start justify-between">
        <div>
          <Badge variant={isHighAvailability ? 'success' : 'warning'} size="sm" dot>
            {isHighAvailability ? 'High Availability' : 'Limited Spaces'}
          </Badge>
          <h4 className="text-base font-bold text-slate-900 mt-2">{zoneName}</h4>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            {level} Facility Sector
          </p>
        </div>

        <div className="text-right">
          <span className="text-2xl font-bold text-slate-900">{availableSlots}</span>
          <span className="text-xs text-slate-400 font-medium block">/ {totalSlots} Free</span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
        <span className="flex items-center gap-1">
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          {evChargers} EV Points
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
          <Activity className="w-3 h-3" /> Live Feed
        </span>
      </div>

      {onReserve && (
        <div className="mt-4">
          <Button variant="outline" size="sm" className="w-full" onClick={onReserve} id={`btn-reserve-zone-${zoneName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}>
            <Navigation className="w-3.5 h-3.5 mr-1 text-indigo-600" />
            Select Zone & Reserve
          </Button>
        </div>
      )}
    </Card>
  );
};
