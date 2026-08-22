import React from 'react';
import { Badge } from './Badge';

export type SlotStatusType = 'AVAILABLE' | 'RESERVED' | 'OCCUPIED' | 'MAINTENANCE' | 'available' | 'reserved' | 'occupied' | 'maintenance' | 'disabled' | 'vip';

interface ParkingSlotProps {
  slotNumber: string;
  status: SlotStatusType;
  type?: string;
  onClick?: () => void;
  selected?: boolean;
  floor?: string | number;
  zone?: string;
}

export const ParkingSlot: React.FC<ParkingSlotProps> = ({
  slotNumber,
  status,
  type = 'standard',
  onClick,
  selected = false,
  floor,
  zone,
}) => {
  const normalizedStatus = (status || 'AVAILABLE').toUpperCase() as 'AVAILABLE' | 'RESERVED' | 'OCCUPIED' | 'MAINTENANCE';

  const statusStyles: Record<string, string> = {
    AVAILABLE: 'bg-emerald-50/80 border-emerald-300 text-emerald-950 hover:border-emerald-500 hover:bg-emerald-100/70 hover:shadow-xs cursor-pointer',
    RESERVED: 'bg-amber-50/80 border-amber-300 text-amber-950 hover:border-amber-400 cursor-not-allowed opacity-90',
    OCCUPIED: 'bg-rose-50/60 border-rose-200 text-rose-950 cursor-not-allowed opacity-85',
    MAINTENANCE: 'bg-slate-100/80 border-slate-300 text-slate-500 cursor-not-allowed opacity-75',
  };

  const badgeVariants: Record<string, 'success' | 'warning' | 'danger' | 'neutral'> = {
    AVAILABLE: 'success',
    RESERVED: 'warning',
    OCCUPIED: 'danger',
    MAINTENANCE: 'neutral',
  };

  const isClickable = normalizedStatus === 'AVAILABLE' && Boolean(onClick);

  return (
    <div
      id={`parking-slot-${slotNumber.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
      onClick={isClickable ? onClick : undefined}
      className={`relative p-3.5 rounded-2xl border-2 transition-all duration-200 flex flex-col justify-between h-28 select-none ${
        statusStyles[normalizedStatus] || statusStyles.AVAILABLE
      } ${
        selected ? 'ring-2 ring-indigo-600 ring-offset-2 border-indigo-600 bg-indigo-50/60 shadow-sm' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-sm font-bold tracking-tight">{slotNumber}</span>
        <Badge variant={badgeVariants[normalizedStatus] || 'neutral'} size="sm">
          {normalizedStatus}
        </Badge>
      </div>

      <div className="flex items-end justify-between mt-auto">
        <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-wider">
          {type}
        </span>
        {zone && (
          <span className="text-[10px] text-slate-400 font-medium">
            {zone}
          </span>
        )}
      </div>
    </div>
  );
};
