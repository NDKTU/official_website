import React, {useCallback, useEffect, useMemo, useState} from "react";
import {useSearchParams} from "react-router-dom";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import toast from "react-hot-toast";
import {CheckCircle2, Info, Loader2, RotateCcw, Save} from "lucide-react";
import {GetSiteSettings, UpdateSiteSettingApi} from "../../Api/SiteSettingApi.jsx";
import {setIn} from "./SettingsFields.jsx";
import {SETTINGS_TABS} from "./SettingsTabs.jsx";

const getIn = (source, path) => path.reduce((value, key) => value?.[key], source);
const clone = (value) => JSON.parse(JSON.stringify(value));

// Bitta tab: o'z nusxasini tahrirlaydi, "Saqlash" bosilganda bo'limni to'liq yuboradi
function SettingsPanel({tab, initial, isSaved, onDirtyChange, hidden}) {
    const queryClient = useQueryClient();
    const initialJson = JSON.stringify(initial);
    const [value, setValue] = useState(() => clone(initial));

    // Serverdan yangi qiymat kelganda (saqlangandan keyin) formani yangilaymiz.
    // Mazmun o'zgarmagan bo'lsa (oddiy qayta so'rov), kiritilgan o'zgarishlar saqlanib qoladi.
    useEffect(() => setValue(JSON.parse(initialJson)), [initialJson]);

    const dirty = JSON.stringify(value) !== initialJson;
    useEffect(() => onDirtyChange(tab.key, dirty), [tab.key, dirty, onDirtyChange]);

    // bind("title") -> {value, onChange}; onChange funksiya ham qabul qiladi: onChange(prev => ...)
    const bind = useCallback((path) => {
        const parts = Array.isArray(path) ? path : [path];
        return {
            value: getIn(value, parts),
            onChange: (next) => setValue((prev) =>
                setIn(prev, parts, typeof next === "function" ? next(getIn(prev, parts)) : next)),
        };
    }, [value]);

    const mutation = useMutation({
        mutationFn: UpdateSiteSettingApi,
        onSuccess: (data) => {
            toast.success(data.message || "Saqlandi");
            queryClient.invalidateQueries({queryKey: ["site-settings"]});
        },
        onError: (error) => toast.error(error.message || "Xatolik yuz berdi"),
    });

    const onSubmit = (event) => {
        event.preventDefault();
        mutation.mutate({key: tab.key, value});
    };

    const Body = tab.render;

    return (
        <form onSubmit={onSubmit} hidden={hidden} className="space-y-5">
            <StatusBar description={tab.description} isSaved={isSaved}/>
            <Body bind={bind}/>

            <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white/95 px-5 py-3 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.15)] backdrop-blur">
                <span className={`text-sm ${dirty ? "font-medium text-amber-600" : "text-gray-500"}`}>
                    {dirty ? "Saqlanmagan o'zgarishlar bor" : "O'zgarish yo'q"}
                </span>
                <div className="flex gap-2">
                    <button
                        type="button"
                        disabled={!dirty || mutation.isPending}
                        onClick={() => setValue(clone(initial))}
                        className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                    >
                        <RotateCcw className="h-4 w-4"/> Bekor qilish
                    </button>
                    <button type="submit" disabled={!dirty || mutation.isPending} className="btn-primary disabled:opacity-50">
                        {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin"/> : <Save className="h-4 w-4"/>}
                        Saqlash
                    </button>
                </div>
            </div>
        </form>
    );
}

function StatusBar({description, isSaved}) {
    return (
        <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-gray-200 bg-white px-5 py-4">
            <p className="flex items-start gap-2 text-sm text-gray-600">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary-color)]"/>
                {description}
            </p>
            {isSaved !== undefined && (
                isSaved ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5"/> Admin tomonidan saqlangan
                    </span>
                ) : (
                    <span
                        className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700"
                        title="Maydonlarda saytdagi hozirgi ma'lumotlar turibdi. Tekshirib, «Saqlash» ni bosing."
                    >
                        Hali saqlanmagan — saytdagi hozirgi qiymatlar
                    </span>
                )
            )}
        </div>
    );
}

function SiteSettings() {
    const [params, setParams] = useSearchParams();
    const activeKey = SETTINGS_TABS.some((t) => t.key === params.get("tab")) ? params.get("tab") : SETTINGS_TABS[0].key;
    const [dirtyTabs, setDirtyTabs] = useState({});

    const {data, isLoading, isError} = useQuery({queryKey: ["site-settings"], queryFn: GetSiteSettings});

    const onDirtyChange = useCallback((key, dirty) => {
        setDirtyTabs((prev) => (prev[key] === dirty ? prev : {...prev, [key]: dirty}));
    }, []);

    const anyDirty = useMemo(() => Object.values(dirtyTabs).some(Boolean), [dirtyTabs]);

    // Saqlanmagan o'zgarish bilan sahifadan chiqib ketishdan ogohlantiradi
    useEffect(() => {
        if (!anyDirty) return;
        const warn = (event) => {
            event.preventDefault();
            event.returnValue = "";
        };
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, [anyDirty]);

    const activeTab = SETTINGS_TABS.find((t) => t.key === activeKey);

    return (
        <div className="space-y-5">
            <div>
                <h2 className="text-2xl font-bold text-gray-800">Sayt ma'lumotlari</h2>
                <p className="mt-1 text-gray-500">
                    Saytdagi umumiy ma'lumotlar 3 tilda. Har bir tab alohida saqlanadi — boshqa tabga o'tganda
                    kiritilgan ma'lumotlar yo'qolmaydi.
                </p>
            </div>

            <div role="tablist" aria-label="Bo'limlar" className="flex gap-1 overflow-x-auto rounded-xl border border-gray-200 bg-white p-1.5">
                {SETTINGS_TABS.map((tab) => {
                    const active = tab.key === activeKey;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setParams({tab: tab.key}, {replace: true})}
                            className={`relative inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${active
                                ? "bg-[var(--primary-color)] text-white shadow-sm"
                                : "text-gray-600 hover:bg-gray-100"}`}
                        >
                            <tab.icon className="h-4 w-4"/>
                            {tab.label}
                            {dirtyTabs[tab.key] && (
                                <span className="h-2 w-2 rounded-full bg-amber-400" title="Saqlanmagan o'zgarishlar"/>
                            )}
                        </button>
                    );
                })}
            </div>

            {isLoading && <p className="text-gray-500">Yuklanmoqda...</p>}
            {isError && <p className="text-red-600">Ma'lumotlarni yuklab bo'lmadi</p>}

            {data && SETTINGS_TABS.filter((tab) => !tab.standalone).map((tab) => (
                <SettingsPanel
                    key={tab.key}
                    tab={tab}
                    initial={data[tab.key]}
                    isSaved={data.saved?.includes(tab.key)}
                    hidden={tab.key !== activeKey}
                    onDirtyChange={onDirtyChange}
                />
            ))}

            {activeTab?.standalone && (
                <div className="space-y-5">
                    <StatusBar description={activeTab.description}/>
                    <activeTab.standalone/>
                </div>
            )}
        </div>
    );
}

export default SiteSettings;
