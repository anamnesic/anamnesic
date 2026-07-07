import { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Calendar, X } from 'lucide-react';

const MONTHS_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const DAYS_PT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

function parseDate(str) {
  if (!str) return null;
  const [y, m, d] = str.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function formatValue(date) {
  if (!date) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplay(date) {
  if (!date) return '';
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return `${d}/${m}/${date.getFullYear()}`;
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year, month) {
  return new Date(year, month, 1).getDay();
}

export default function DatePicker({
  value,
  onChange,
  placeholder = 'DD/MM/AAAA',
  className = '',
  disabled = false,
  label,
}) {
  const selected = parseDate(value);
  const today = new Date();

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(selected?.getFullYear() ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(selected?.getMonth() ?? today.getMonth());
  const [mode, setMode] = useState('calendar');
  const [inputText, setInputText] = useState(selected ? formatDisplay(selected) : '');
  // Posição absoluta do dropdown no viewport
  const [dropPos, setDropPos] = useState({ top: 0, left: 0, width: 0 });

  const triggerRef = useRef(null);
  const dropRef = useRef(null);

  // Sincroniza value externo
  useEffect(() => {
    const d = parseDate(value);
    setInputText(d ? formatDisplay(d) : '');
    if (d) { setViewYear(d.getFullYear()); setViewMonth(d.getMonth()); }
  }, [value]);

  // Calcula posição ao abrir
  const openPicker = useCallback(() => {
    if (disabled) return;
    if (!open && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const dropH = 280; // altura estimada do dropdown
      const spaceBelow = window.innerHeight - rect.bottom;
      const top = spaceBelow >= dropH
        ? rect.bottom + window.scrollY + 4
        : rect.top + window.scrollY - dropH - 4;
      setDropPos({
        top,
        left: rect.left + window.scrollX,
        width: Math.max(rect.width, 248),
      });
    }
    setOpen(o => !o);
  }, [disabled, open]);

  // Fecha ao clicar fora
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (
        dropRef.current && !dropRef.current.contains(e.target) &&
        triggerRef.current && !triggerRef.current.contains(e.target)
      ) {
        setOpen(false);
        setMode('calendar');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Fecha ao fazer scroll (reposiciona se preferir, mas fechar é mais simples)
  useEffect(() => {
    if (!open) return;
    const handler = () => setOpen(false);
    window.addEventListener('scroll', handler, true);
    return () => window.removeEventListener('scroll', handler, true);
  }, [open]);

  const select = useCallback((date) => {
    onChange(formatValue(date));
    setInputText(formatDisplay(date));
    setOpen(false);
    setMode('calendar');
  }, [onChange]);

  const clear = (e) => {
    e.stopPropagation();
    onChange('');
    setInputText('');
  };

  const handleManualInput = (e) => {
    let raw = e.target.value.replace(/\D/g, '').slice(0, 8);
    let formatted = raw;
    if (raw.length > 4) formatted = raw.slice(0, 2) + '/' + raw.slice(2, 4) + '/' + raw.slice(4);
    else if (raw.length > 2) formatted = raw.slice(0, 2) + '/' + raw.slice(2);
    setInputText(formatted);
    if (raw.length === 8) {
      const d = Number(raw.slice(0, 2));
      const m = Number(raw.slice(2, 4));
      const y = Number(raw.slice(4, 8));
      const dt = new Date(y, m - 1, d);
      if (dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d) {
        onChange(formatValue(dt));
        setViewYear(y);
        setViewMonth(m - 1);
      }
    }
  };

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfWeek(viewYear, viewMonth);
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(i);

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const isSelected = (day) =>
    !!selected && !!day &&
    selected.getFullYear() === viewYear &&
    selected.getMonth() === viewMonth &&
    selected.getDate() === day;

  const isToday = (day) =>
    !!day &&
    today.getFullYear() === viewYear &&
    today.getMonth() === viewMonth &&
    today.getDate() === day;

  const currentYear = today.getFullYear();
  const years = Array.from({ length: 110 }, (_, i) => currentYear - 100 + i + 1).reverse();

  // ── Dropdown via portal ───────────────────────────────────────────────────
  const dropdown = open ? createPortal(
    <div
      ref={dropRef}
      onMouseDown={e => e.stopPropagation()}
      style={{
        position: 'absolute',
        top: dropPos.top,
        left: dropPos.left,
        width: dropPos.width,
        zIndex: 9999,
      }}
      className="bg-white border border-gray-200 rounded-xl shadow-2xl overflow-hidden"
    >
      {/* ── CALENDÁRIO ── */}
      {mode === 'calendar' && (
        <>
          <div className="flex items-center justify-between px-2 py-2 bg-teal-600">
            <button onClick={prevMonth} className="p-1 rounded hover:bg-teal-500 text-white cursor-pointer">
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <div className="flex gap-1">
              <button
                onClick={() => setMode('month')}
                className="text-xs font-semibold text-white hover:bg-teal-500 px-1.5 py-0.5 rounded cursor-pointer"
              >
                {MONTHS_PT[viewMonth]}
              </button>
              <button
                onClick={() => setMode('year')}
                className="text-xs font-semibold text-white hover:bg-teal-500 px-1.5 py-0.5 rounded cursor-pointer"
              >
                {viewYear}
              </button>
            </div>
            <button onClick={nextMonth} className="p-1 rounded hover:bg-teal-500 text-white cursor-pointer">
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-7 px-1.5 pt-1.5">
            {DAYS_PT.map((d, i) => (
              <div key={i} className="text-center text-[9px] font-semibold text-gray-400 uppercase pb-0.5">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 px-1.5 pb-1.5 gap-y-0.5">
            {cells.map((day, i) => (
              <div key={i} className="flex items-center justify-center">
                {day ? (
                  <button
                    onClick={() => select(new Date(viewYear, viewMonth, day))}
                    className={`w-7 h-7 text-xs rounded-full transition-all cursor-pointer
                      ${isSelected(day)
                        ? 'bg-teal-600 text-white font-bold'
                        : isToday(day)
                        ? 'border-2 border-teal-400 text-teal-700 font-semibold hover:bg-teal-50'
                        : 'text-gray-700 hover:bg-teal-50 hover:text-teal-700'}
                    `}
                  >
                    {day}
                  </button>
                ) : null}
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 px-2.5 py-1.5 flex justify-between items-center bg-gray-50">
            <button onClick={() => select(today)} className="text-xs text-teal-600 font-semibold hover:underline cursor-pointer">
              Hoje
            </button>
            <button onClick={() => { onChange(''); setInputText(''); setOpen(false); }} className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer">
              Limpar
            </button>
          </div>
        </>
      )}

      {/* ── MESES ── */}
      {mode === 'month' && (
        <div className="p-2">
          <div className="flex items-center justify-between mb-2">
            <button onClick={() => setViewYear(y => y - 1)} className="p-1 rounded hover:bg-gray-100 cursor-pointer">
              <ChevronLeft className="w-3.5 h-3.5 text-gray-600" />
            </button>
            <button onClick={() => setMode('year')} className="text-xs font-semibold text-gray-800 hover:text-teal-600 cursor-pointer">
              {viewYear}
            </button>
            <button onClick={() => setViewYear(y => y + 1)} className="p-1 rounded hover:bg-gray-100 cursor-pointer">
              <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {MONTHS_PT.map((name, i) => (
              <button
                key={name}
                onClick={() => { setViewMonth(i); setMode('calendar'); }}
                className={`py-1.5 text-xs rounded-lg transition cursor-pointer
                  ${viewMonth === i && viewYear === (selected?.getFullYear() ?? -1)
                    ? 'bg-teal-600 text-white font-semibold'
                    : 'hover:bg-teal-50 text-gray-700'}
                `}
              >
                {name.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── ANOS ── */}
      {mode === 'year' && (
        <div className="p-2">
          <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5 px-0.5">Ano</p>
          <div className="max-h-44 overflow-y-auto grid grid-cols-4 gap-0.5">
            {years.map(y => (
              <button
                key={y}
                onClick={() => { setViewYear(y); setMode('month'); }}
                className={`py-1 text-xs rounded transition cursor-pointer
                  ${y === viewYear
                    ? 'bg-teal-600 text-white font-semibold'
                    : y === currentYear
                    ? 'border border-teal-300 text-teal-700 font-medium'
                    : 'hover:bg-teal-50 text-gray-700'}
                `}
              >
                {y}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>,
    document.body
  ) : null;

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">
          {label}
        </label>
      )}

      {/* Input trigger */}
      <div
        ref={triggerRef}
        onClick={openPicker}
        className={`flex items-center gap-2 w-full border rounded-lg px-3 py-2 text-sm bg-white transition-all
          ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'cursor-pointer hover:border-teal-400'}
          ${open ? 'border-teal-500 ring-2 ring-teal-500/20' : 'border-gray-300'}
        `}
      >
        <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          value={inputText}
          onChange={handleManualInput}
          onClick={e => e.stopPropagation()}
          onFocus={() => { if (!disabled && !open) openPicker(); }}
          placeholder={placeholder}
          disabled={disabled}
          className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-400 min-w-0 text-sm cursor-text"
        />
        {value && !disabled && (
          <button
            onMouseDown={clear}
            className="p-0.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition"
            tabIndex={-1}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {dropdown}
    </div>
  );
}
