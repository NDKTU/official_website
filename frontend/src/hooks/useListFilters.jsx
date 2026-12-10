import {useEffect, useMemo, useState} from "react";

function useDebouncedValue(value, delay) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return debounced;
}

function readStored(storageKey, initial) {
    try {
        const stored = JSON.parse(sessionStorage.getItem(storageKey) || "{}");
        // faqat ma'lum filtrlarni olamiz: eski/begona kalitlar so'rovga tushmasin
        return Object.fromEntries(
            Object.keys(initial).map((name) => [name, stored[name] ?? initial[name]])
        );
    } catch {
        return initial;
    }
}

/**
 * Ro'yxat sahifasining qidiruv va filtrlari.
 * Qiymatlar sessionStorage'da saqlanadi: tahrirlashdan qaytganda filtrlar yo'qolmaydi.
 * `initial` komponentdan tashqarida e'lon qilingan o'zgarmas obyekt bo'lishi kerak.
 */
export function useListFilters(key, initial) {
    const storageKey = `list-filters:${key}`;
    const [filters, setFilters] = useState(() => readStored(storageKey, initial));

    useEffect(() => {
        sessionStorage.setItem(storageKey, JSON.stringify(filters));
    }, [storageKey, filters]);

    const setFilter = (name, value) => setFilters((prev) => ({...prev, [name]: value}));
    const reset = () => setFilters(initial);
    const isActive = Object.keys(initial).some((name) => filters[name] !== initial[name]);

    // Har bir harf uchun so'rov yubormaslik uchun qidiruv biroz kechiktiriladi
    const debouncedSearch = useDebouncedValue(filters.search ?? "", 350);
    const queryFilters = useMemo(
        () => ({...filters, search: debouncedSearch.trim()}),
        [filters, debouncedSearch]
    );

    return {filters, setFilter, setFilters, reset, isActive, queryFilters};
}

// O'zbekcha apostrof turli belgilar bilan yoziladi (o' / o‘ / oʻ): hammasini bir xil solishtiramiz
const normalize = (text) => String(text ?? "").replace(/[‘’ʻʼ`´]/g, "'").toLocaleLowerCase();

// Sahifalanmagan (to'liq yuklanadigan) ro'yxatlarni brauzerning o'zida qidirish uchun
export function matchesSearch(item, term, fields) {
    const needle = normalize(term).trim();
    if (!needle) return true;
    return fields.some((field) => normalize(item?.[field]).includes(needle));
}
