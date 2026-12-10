import React from "react";
import {Search, X, FilterX} from "lucide-react";

const fieldClass =
    "h-10 rounded-lg border bg-white px-3 text-sm outline-none " +
    "focus:border-[#25a194] focus:ring-2 focus:ring-[#25a194]/20";

// Tanlangan filtr rangli chegara bilan ajralib turadi
const tone = (active) => (active ? "border-[#25a194] text-gray-900" : "border-gray-200 text-gray-700");

/** Ro'yxat jadvali ustidagi qidiruv maydoni, filtrlar va natija soni. */
export function ListToolbar({search, onSearch, placeholder = "Qidirish...", isActive, onReset, total, children}) {
    return (
        <div className="flex flex-wrap items-center gap-3 border-b border-gray-100 p-4">
            <div className="relative min-w-[220px] flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"/>
                <input
                    type="text"
                    value={search}
                    onChange={(e) => onSearch(e.target.value)}
                    onKeyDown={(e) => e.key === "Escape" && onSearch("")}
                    placeholder={placeholder}
                    aria-label="Qidirish"
                    className={`${fieldClass} ${tone(false)} w-full pl-9 pr-9`}
                />
                {search && (
                    <button
                        type="button"
                        onClick={() => onSearch("")}
                        aria-label="Qidiruvni tozalash"
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                    >
                        <X className="h-4 w-4"/>
                    </button>
                )}
            </div>

            {children}

            {isActive && (
                <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-gray-200 px-3 text-sm text-gray-600 hover:bg-gray-50"
                >
                    <FilterX className="h-4 w-4"/>
                    Tozalash
                </button>
            )}

            {total != null && (
                <span className="ml-auto whitespace-nowrap text-sm text-gray-500">
                    {isActive ? "Topildi" : "Jami"}: <b className="text-gray-700">{total}</b>
                </span>
            )}
        </div>
    );
}

/** options: [{value, label}] — bo'sh qiymat "barchasi" degani */
export function FilterSelect({label, value, onChange, options, allLabel}) {
    return (
        <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={label}
            title={label}
            className={`${fieldClass} ${tone(value)} max-w-[240px] pr-8`}
        >
            <option value="">{allLabel ?? `${label}: barchasi`}</option>
            {options.map((option) => (
                <option key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
    );
}

export function FilterDate({label, value, onChange, min, max}) {
    return (
        <label className="flex items-center gap-2 text-sm text-gray-500">
            {label}
            <input
                type="date"
                value={value}
                min={min || undefined}
                max={max || undefined}
                onChange={(e) => onChange(e.target.value)}
                className={`${fieldClass} ${tone(value)}`}
            />
        </label>
    );
}

/** Natija bo'lmaganda jadval ichida ko'rsatiladigan qator */
export function EmptyRow({colSpan, filtered}) {
    return (
        <tr>
            <td colSpan={colSpan} className="p-8 text-center text-gray-500">
                {filtered ? "Qidiruv va filtrlarga mos ma'lumot topilmadi" : "Hozircha ma'lumot yo'q"}
            </td>
        </tr>
    );
}
