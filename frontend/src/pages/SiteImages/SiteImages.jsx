import React, {useState} from "react";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import toast from "react-hot-toast";
import {ImageOff, Upload, RotateCcw} from "lucide-react";
import {DeleteSiteImageApi, GetSiteImages, UpdateSiteImageApi} from "../../Api/SiteImageApi.jsx";
import {mediaUrl} from "../../Api/mediaUrl.js";

// Saytdagi fon rasmlari: har bir joyga (slotga) bitta rasm yuklanadi.
// Rasm yuklanmagan bo'lsa, sayt o'zining standart rasmini ko'rsatadi.
function SiteImageCard({slot}) {
    const queryClient = useQueryClient();
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [confirmReset, setConfirmReset] = useState(false);
    const inputId = `site-image-${slot.key}`;

    const refresh = () => queryClient.invalidateQueries({queryKey: ["site-images"]});

    const updateMutation = useMutation({
        mutationFn: UpdateSiteImageApi,
        onSuccess: (data) => {
            toast.success(data.message || "Fon rasmi yangilandi");
            setFile(null);
            setPreview(null);
            refresh();
        },
        onError: (error) => toast.error(error.message || "Xatolik yuz berdi"),
    });

    const deleteMutation = useMutation({
        mutationFn: DeleteSiteImageApi,
        onSuccess: (data) => {
            toast.success(data.message || "Standart rasm tiklandi");
            setConfirmReset(false);
            refresh();
        },
        onError: (error) => toast.error(error.message || "Xatolik yuz berdi"),
    });

    const onPick = (event) => {
        const picked = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (!picked) return;
        setFile(picked);
        setPreview(URL.createObjectURL(picked));
    };

    const shown = preview || (slot.photo ? mediaUrl(slot.photo) : null);

    return (
        <div className="bg-white rounded-lg shadow overflow-hidden flex flex-col">
            <div className="relative aspect-[16/7] bg-gray-100">
                {shown ? (
                    <img src={shown} alt={slot.label} className="w-full h-full object-cover"/>
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-gray-400">
                        <ImageOff className="h-8 w-8"/>
                        <span className="text-sm">Standart rasm ishlatilmoqda</span>
                    </div>
                )}
                {preview && (
                    <span className="absolute top-3 left-3 px-2 py-1 rounded bg-yellow-400 text-xs font-semibold text-gray-900">
                        Saqlanmagan
                    </span>
                )}
            </div>

            <div className="p-4 flex flex-col gap-4 flex-1">
                <p className="font-semibold text-gray-800">{slot.label}</p>

                <div className="mt-auto flex flex-wrap items-center gap-3">
                    <label htmlFor={inputId} className="btn btn-primary cursor-pointer inline-flex items-center gap-2">
                        <Upload className="h-4 w-4"/>
                        {slot.photo ? "Boshqa rasm tanlash" : "Rasm tanlash"}
                    </label>
                    <input id={inputId} type="file" accept="image/*" className="hidden" onChange={onPick}/>

                    {file && (
                        <>
                            <button
                                type="button"
                                disabled={updateMutation.isPending}
                                onClick={() => updateMutation.mutate({key: slot.key, photo: file})}
                                className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-60"
                            >
                                {updateMutation.isPending ? "Saqlanmoqda..." : "Saqlash"}
                            </button>
                            <button
                                type="button"
                                onClick={() => { setFile(null); setPreview(null); }}
                                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
                            >
                                Bekor qilish
                            </button>
                        </>
                    )}

                    {!file && slot.photo && (
                        <button
                            type="button"
                            onClick={() => setConfirmReset(true)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded text-red-600 hover:bg-red-50"
                        >
                            <RotateCcw className="h-4 w-4"/>
                            Standartga qaytarish
                        </button>
                    )}
                </div>
            </div>

            {confirmReset && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500/50">
                    <div className="bg-white p-6 rounded-lg shadow-lg max-w-md">
                        <h2 className="text-lg font-semibold mb-4">Standart rasmga qaytarilsinmi?</h2>
                        <p className="mb-6">
                            <span className="text-red-600">{slot.label}</span> uchun yuklangan rasm olib
                            tashlanadi va saytda standart rasm ko'rinadi.
                        </p>
                        <div className="flex justify-end gap-4">
                            <button className="px-4 py-2 bg-gray-300 rounded" onClick={() => setConfirmReset(false)}>
                                Bekor qilish
                            </button>
                            <button
                                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-60"
                                disabled={deleteMutation.isPending}
                                onClick={() => deleteMutation.mutate(slot.key)}
                            >
                                Qaytarish
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// embedded: "Sayt ma'lumotlari" sahifasidagi tab ichida sarlavhasiz ko'rsatiladi
function SiteImages({embedded = false}) {
    const {data, isLoading, isError} = useQuery({queryKey: ["site-images"], queryFn: GetSiteImages});

    return (
        <div className="space-y-6">
            {!embedded && (
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Sayt fonlari</h2>
                    <p className="text-gray-500 mt-1">
                        Saytdagi fon rasmlari. Karusel slaydlarining o'z rasmlari "Karusel" bo'limida o'zgartiriladi.
                    </p>
                </div>
            )}

            {isLoading && <p className="text-gray-500">Yuklanmoqda...</p>}
            {isError && <p className="text-red-600">Fonlarni yuklab bo'lmadi</p>}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {data?.map((slot) => <SiteImageCard key={slot.key} slot={slot}/>)}
            </div>
        </div>
    );
}

export default SiteImages;
