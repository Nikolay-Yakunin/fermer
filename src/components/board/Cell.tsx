import type { FarmPlot, PlantStatus } from "../../types";

const getPlantEmoji = (status: PlantStatus): string => {
  switch (status) {
    case 'empty': return '';
    case 'planted': return '🌱';
    case 'growing': return '🌿';
    case 'ready': return '🌾';
    default: return '';
  }
};

const getCellClass = (type: 'locked' | 'field', plantStatus: PlantStatus): string => {
  if (type === 'locked') return 'cell cell-locked';
  return `cell plant-${plantStatus}`;
};

interface CellProps {
  plot: FarmPlot;
  onClick: () => void;
}

export const Cell = ({ plot, onClick }: CellProps) => {
  const { type, plantStatus } = plot;
  const cellClass = getCellClass(type, plantStatus);
  const emoji = type === 'field' ? getPlantEmoji(plantStatus) : '🔒';

  return (
    <button className={cellClass} onClick={onClick} title={type === 'locked' ? 'Купить участок' : ''}>
      {emoji}
    </button>
  );
};

export default Cell;
