import React from 'react';
import { Layers } from 'lucide-react';
import { ParkingFloor } from '../types';

interface FloorSelectorProps {
  floors?: ParkingFloor[];
  selectedFloorId?: string;
  onSelectFloor?: (floorId: string) => void;
  showAllOption?: boolean;
}

export const FloorSelector: React.FC<FloorSelectorProps> = ({
  floors = [
    { id: 'Level 1', name: 'Level 1 - Concourse', level: 1 },
    { id: 'Level 2', name: 'Level 2 - Executive', level: 2 },
    { id: 'Level 3', name: 'Level 3 - Deck North', level: 3 },
  ],
  selectedFloorId = 'Level 1',
  onSelectFloor,
  showAllOption = false,
}) => {
  return (
    <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl w-fit border border-slate-200/80">
      <div className="px-2.5 py-1.5 text-xs font-semibold text-slate-500 flex items-center gap-1.5">
        <Layers className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Level:</span>
      </div>

      {showAllOption && (
        <button
          onClick={() => onSelectFloor && onSelectFloor('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            selectedFloorId === 'all'
              ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/60'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
          }`}
        >
          All Levels
        </button>
      )}

      {floors.map((floor) => {
        const isSelected = selectedFloorId === floor.id;
        return (
          <button
            key={floor.id}
            onClick={() => onSelectFloor && onSelectFloor(floor.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              isSelected
                ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            {floor.name}
          </button>
        );
      })}
    </div>
  );
};
