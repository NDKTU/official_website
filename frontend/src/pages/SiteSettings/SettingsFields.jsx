import React, {useId, useState} from "react";
import toast from "react-hot-toast";
import {ArrowDown, ArrowUp, ImageOff, Loader2, Plus, Trash2, Upload, X} from "lucide-react";
import {UploadSiteSettingFileApi} from "../../Api/SiteSettingApi.jsx";
import {mediaUrl} from "../../Api/mediaUrl.js";

export const LANGS = [
    {code: "uz", label: "O'zbekcha", badge: "UZ", color: "bg-emerald-100 text-emerald-700"},
    {code: "ru", label: "Ruscha", badge: "RU", color: "bg-sky-100 text-sky-700"},
    {code: "en", label: "Inglizcha", badge: "EN", color: "bg-rose-100 text-rose-700"},
];

export const emptyI18n = () => ({uz: "", ru: "", en: ""});

export const inputClass =
    "block w-full rounded-lg border border-gray-300 bg-gray-50 py-2.5 pr-3 text-sm text-gray-900 " +
    "focus:border-[var(--primary-color)] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary-soft)]";

// Obyekt ichidagi qiymatni nusxa olib o'zgartiradi: setIn(data, ["items", 0, "label"], v)
export function setIn(source, path, value) {
    if (path.length === 0) return value;
    const [head, ...rest] = path;
    const copy = Array.isArray(source) ? [...source] : {...source};
    copy[head] = setIn(source?.[head], rest, value);
    return copy;
}

// Oq karta: bo'lim ichidagi guruh
export function Section({title, description, children, action}) {
    return (
        <section className="rounded-xl border border-gray-200 bg-white">
            <header className="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 px-5 py-4">
                <div>
                    <h3 className="text-base font-semibold text-gray-800">{title}</h3>
                    {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
                </div>
                {action}
            </header>
            <div className="space-y-5 p-5">{children}</div>
        </section>
    );
}

function FieldLabel({htmlFor, children, required}) {
    return (
        <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-gray-800">
            {children}
            {required && <span className="ml-0.5 text-red-500">*</span>}
        </label>
    );
}

export function Hint({children}) {
    return <p className="mt-1.5 text-xs text-gray-500">{children}</p>;
}

// Bitta matnning 3 tildagi kiritish maydonlari (yonma-yon)
export function LangFields({label, value, onChange, required, multiline, hint, placeholder}) {
    const id = useId();
    const Tag = multiline ? "textarea" : "input";
    return (
        <div>
            <FieldLabel htmlFor={`${id}-uz`} required={required}>{label}</FieldLabel>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                {LANGS.map((lang) => (
                    <div key={lang.code} className="relative">
                        <span
                            className={`pointer-events-none absolute left-2 top-2.5 rounded px-1.5 py-0.5 text-[10px] font-bold ${lang.color}`}
                            title={lang.label}
                        >
                            {lang.badge}
                        </span>
                        <Tag
                            id={`${id}-${lang.code}`}
                            aria-label={`${label} (${lang.label})`}
                            rows={multiline ? 3 : undefined}
                            required={required && lang.code === "uz"}
                            placeholder={placeholder?.[lang.code] ?? lang.label}
                            value={value?.[lang.code] ?? ""}
                            onChange={(e) => onChange({...emptyI18n(), ...value, [lang.code]: e.target.value})}
                            className={`${inputClass} !pl-12`}
                        />
                    </div>
                ))}
            </div>
            {hint && <Hint>{hint}</Hint>}
        </div>
    );
}

export function TextField({label, value, onChange, hint, required, type = "text", placeholder, icon: Icon, ...rest}) {
    const id = useId();
    return (
        <div>
            <FieldLabel htmlFor={id} required={required}>{label}</FieldLabel>
            <div className="relative">
                {Icon && <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"/>}
                <input
                    id={id}
                    type={type}
                    required={required}
                    placeholder={placeholder}
                    value={value ?? ""}
                    onChange={(e) => onChange(e.target.value)}
                    className={`${inputClass} ${Icon ? "!pl-9" : "pl-3"}`}
                    {...rest}
                />
            </div>
            {hint && <Hint>{hint}</Hint>}
        </div>
    );
}

// Takrorlanuvchi elementlar ro'yxati: qo'shish, o'chirish, tartibini o'zgartirish
export function ListEditor({items, onChange, newItem, addLabel, itemTitle, renderItem, emptyText}) {
    const move = (from, to) => {
        const next = [...items];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        onChange(next);
    };
    const update = (index) => (value) => onChange(items.map((item, i) => (i === index ? value : item)));
    const remove = (index) => onChange(items.filter((_, i) => i !== index));

    return (
        <div className="space-y-3">
            {items.length === 0 && (
                <p className="rounded-lg border border-dashed border-gray-300 p-4 text-center text-sm text-gray-500">
                    {emptyText || "Hozircha hech narsa qo'shilmagan"}
                </p>
            )}
            {items.map((item, index) => (
                <div key={index} className="rounded-lg border border-gray-200 bg-gray-50/60">
                    <div className="flex items-center justify-between gap-2 border-b border-gray-200 px-4 py-2">
                        <span className="text-sm font-semibold text-gray-700">
                            {index + 1}. {itemTitle ? itemTitle(item) : ""}
                        </span>
                        <div className="flex items-center gap-1">
                            <IconButton label="Yuqoriga" disabled={index === 0} onClick={() => move(index, index - 1)}>
                                <ArrowUp className="h-4 w-4"/>
                            </IconButton>
                            <IconButton label="Pastga" disabled={index === items.length - 1} onClick={() => move(index, index + 1)}>
                                <ArrowDown className="h-4 w-4"/>
                            </IconButton>
                            <IconButton label="O'chirish" danger onClick={() => remove(index)}>
                                <Trash2 className="h-4 w-4"/>
                            </IconButton>
                        </div>
                    </div>
                    <div className="space-y-4 p-4">{renderItem(item, update(index), index)}</div>
                </div>
            ))}
            <button
                type="button"
                onClick={() => onChange([...items, newItem()])}
                className="inline-flex items-center gap-2 rounded-lg border border-dashed border-[var(--primary-color)] px-4 py-2 text-sm font-medium text-[var(--primary-dark)] hover:bg-[var(--primary-soft)]"
            >
                <Plus className="h-4 w-4"/> {addLabel}
            </button>
        </div>
    );
}

export function IconButton({label, onClick, disabled, danger, children}) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            disabled={disabled}
            onClick={onClick}
            className={`rounded-md p-1.5 disabled:cursor-not-allowed disabled:opacity-30 ${danger ? "text-red-600 hover:bg-red-50" : "text-gray-600 hover:bg-gray-200"}`}
        >
            {children}
        </button>
    );
}

// Rasm yoki video: tanlangan zahoti serverga yuklanadi, yo'li formaga yoziladi.
// Saytda "Saqlash" bosilgandan keyin ko'rinadi.
export function MediaPicker({label, value, onChange, kind = "image", emptyText, hint, className = "h-32"}) {
    const id = useId();
    const [uploading, setUploading] = useState(false);
    const isVideo = kind === "video";

    const onPick = async (event) => {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (!file) return;
        setUploading(true);
        try {
            onChange(await UploadSiteSettingFileApi({file, kind}));
        } catch (error) {
            toast.error(error.message || "Fayl yuklanmadi");
        } finally {
            setUploading(false);
        }
    };

    return (
        <div>
            {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
            <div className="flex flex-wrap items-center gap-4">
                <div className={`relative flex w-48 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-white ${className}`}>
                    {value ? (
                        isVideo ? (
                            <video src={mediaUrl(value)} className="h-full w-full object-cover" muted controls/>
                        ) : (
                            <img src={mediaUrl(value)} alt="" className="h-full w-full object-contain"/>
                        )
                    ) : (
                        <div className="flex flex-col items-center gap-1 p-2 text-center text-gray-400">
                            <ImageOff className="h-6 w-6"/>
                            <span className="text-xs">{emptyText || "Standart rasm ishlatiladi"}</span>
                        </div>
                    )}
                    {uploading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                            <Loader2 className="h-6 w-6 animate-spin text-[var(--primary-color)]"/>
                        </div>
                    )}
                </div>
                <div className="flex flex-col gap-2">
                    <label htmlFor={id} className="btn-primary cursor-pointer !text-[13px] !text-white">
                        <Upload className="h-4 w-4"/>
                        {value ? "Almashtirish" : isVideo ? "Video yuklash" : "Rasm yuklash"}
                    </label>
                    <input
                        id={id}
                        type="file"
                        className="hidden"
                        accept={isVideo ? "video/mp4,video/webm" : "image/*"}
                        disabled={uploading}
                        onChange={onPick}
                    />
                    {value && (
                        <button
                            type="button"
                            onClick={() => onChange(null)}
                            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                        >
                            <X className="h-4 w-4"/> Olib tashlash
                        </button>
                    )}
                </div>
            </div>
            {hint && <Hint>{hint}</Hint>}
        </div>
    );
}
