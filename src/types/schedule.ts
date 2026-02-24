// Date string format: 'YYYY-MM-DD'
export type DateString = string;

// Time type for shift preset
export type TimeType = 'allDay' | 'custom';

// Shift preset: user-defined shift type
export interface ShiftPreset {
  id: string;
  name: string;
  color: string;
  bgColor: string;
  icon: string;
  timeType: TimeType;
  startTime: string; // HH:mm format
  endTime: string;   // HH:mm format
  crossDay: boolean; // Whether the shift crosses midnight
}

// Schedule data map: date -> preset id
export type ScheduleMap = Record<DateString, string>;

// Color option for shift preset
export interface ColorOption {
  color: string;
  bgColor: string;
}

// Icon option for shift preset
export const ICON_OPTIONS = [
  '☀️', '🌙', '🏖️', '🏥', '🚑', '💉', '🩺',
  '⭐', '🔔', '📋', '🕐', '🌅', '🌇', '💊',
  '🏠', '📌', '✅', '❤️', '🔥', '🎯',
];

// Color palette for shift preset
export const COLOR_OPTIONS: ColorOption[] = [
  { color: '#FF8C00', bgColor: '#FFF3E0' },
  { color: '#5C6BC0', bgColor: '#E8EAF6' },
  { color: '#66BB6A', bgColor: '#E8F5E9' },
  { color: '#EC407A', bgColor: '#FCE4EC' },
  { color: '#26A69A', bgColor: '#E0F2F1' },
  { color: '#7E57C2', bgColor: '#EDE7F6' },
  { color: '#EF5350', bgColor: '#FFEBEE' },
  { color: '#42A5F5', bgColor: '#E3F2FD' },
  { color: '#8D6E63', bgColor: '#EFEBE9' },
  { color: '#78909C', bgColor: '#ECEFF1' },
];

// Common time presets for quick selection
export const TIME_PRESETS = [
  { label: '08:00-17:00', startTime: '08:00', endTime: '17:00', crossDay: false },
  { label: '09:00-18:00', startTime: '09:00', endTime: '18:00', crossDay: false },
  { label: '17:00-次日08:00', startTime: '17:00', endTime: '08:00', crossDay: true },
  { label: '22:00-次日06:00', startTime: '22:00', endTime: '06:00', crossDay: true },
  { label: '08:00-20:00', startTime: '08:00', endTime: '20:00', crossDay: false },
  { label: '20:00-次日08:00', startTime: '20:00', endTime: '08:00', crossDay: true },
];

// Format time range for display (full range)
export const formatTimeRange = (preset: ShiftPreset): string => {
  if (preset.timeType === 'allDay') return '全天';
  if (!preset.startTime || !preset.endTime) return '';
  const suffix = preset.crossDay ? '次日' : '';
  return `${preset.startTime}-${suffix}${preset.endTime}`;
};

// Format time for calendar cell display (short: only start time)
export const formatTimeShort = (preset: ShiftPreset): string => {
  if (preset.timeType === 'allDay') return '全天';
  if (!preset.startTime) return '';
  return preset.startTime;
};

// Default presets
export const DEFAULT_PRESETS: ShiftPreset[] = [
  { id: 'night', name: '夜班', color: '#78909C', bgColor: '#ECEFF1', icon: '🌙', timeType: 'custom', startTime: '17:00', endTime: '08:00', crossDay: true },
  { id: 'rest', name: '休息', color: '#66BB6A', bgColor: '#E8F5E9', icon: '🏖️', timeType: 'allDay', startTime: '', endTime: '', crossDay: false },
  { id: 'flexible', name: '机动', color: '#FF8C00', bgColor: '#FFF3E0', icon: '🔥', timeType: 'custom', startTime: '08:00', endTime: '17:00', crossDay: false },
  { id: 'deputy', name: '副班', color: '#EF5350', bgColor: '#FFEBEE', icon: '📋', timeType: 'custom', startTime: '08:00', endTime: '14:00', crossDay: false },
  { id: 'middle', name: '中班', color: '#EC407A', bgColor: '#FCE4EC', icon: '🕐', timeType: 'custom', startTime: '12:00', endTime: '17:00', crossDay: false },
  { id: 'immune', name: '免疫', color: '#FF8C00', bgColor: '#FFF3E0', icon: '💉', timeType: 'custom', startTime: '08:00', endTime: '17:00', crossDay: false },
  { id: 'blood', name: '输血', color: '#FFA726', bgColor: '#FFF3E0', icon: '🩸', timeType: 'custom', startTime: '08:00', endTime: '17:00', crossDay: false },
  { id: 'post1', name: '1号岗', color: '#8D6E63', bgColor: '#EFEBE9', icon: '📌', timeType: 'custom', startTime: '08:00', endTime: '17:00', crossDay: false },
  { id: 'post3', name: '3号岗', color: '#6D4C41', bgColor: '#EFEBE9', icon: '📌', timeType: 'custom', startTime: '08:00', endTime: '17:00', crossDay: false },
  { id: 'out', name: '出', color: '#26A69A', bgColor: '#E0F2F1', icon: '🚪', timeType: 'custom', startTime: '', endTime: '', crossDay: false },
  { id: 'study', name: '学习', color: '#EF5350', bgColor: '#FFEBEE', icon: '📖', timeType: 'allDay', startTime: '', endTime: '', crossDay: false },
];
