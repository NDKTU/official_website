import React from "react";
import toast from "react-hot-toast";
import {Link, useLocation, useParams} from "react-router-dom";
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import {CheckCircle} from "lucide-react";
import {detailCustomPage, UpdateCustomPageApi} from "../../Api/CustomPageApi.jsx";
import CustomPageForm from "./CustomPageForm.jsx";
import PageLink from "../../components/PageLink.jsx";

function UpdateCustomPage() {
    const {pageId} = useParams();
    const {state} = useLocation();
    const queryClient = useQueryClient();

    const {data, isLoading, isError} = useQuery({
        queryKey: ["custom-page-detail", pageId],
        queryFn: () => detailCustomPage(pageId),
    });
    const mutation = useMutation({
        mutationKey: ["update-custom-page"],
        mutationFn: (pageData) => UpdateCustomPageApi(pageId, pageData),
        onSuccess: (result) => {
            toast.success(result.message || "Sahifa saqlandi");
            queryClient.invalidateQueries({queryKey: ["custom-page-detail", pageId]});
            queryClient.invalidateQueries({queryKey: ["list-custom-page"]});
        },
        onError: (error) => toast.error(error.message || "Xatolik yuz berdi"),
    });

    if (isLoading) return <p className="text-gray-500">Yuklanmoqda...</p>;
    if (isError) return <p className="text-red-600">Sahifa topilmadi</p>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-gray-800">Sahifani tahrirlash</h2>
                <Link to="/list-custom-page" className="text-sm text-[#25a194] hover:underline">← Barcha sahifalar</Link>
            </div>

            <div className="rounded-lg border border-[#25a194]/30 bg-white p-4 shadow">
                {state?.created && (
                    <p className="mb-3 flex items-center gap-2 text-sm font-medium text-[#1c7f73]">
                        <CheckCircle className="h-4 w-4"/>
                        Sahifa yaratildi. Havolani nusxalab, kerakli joyga (menyu, karusel, matn...) qo'ying.
                    </p>
                )}
                <p className="mb-2 text-sm text-gray-500">
                    Sahifa havolasi
                    {!data.is_published && <span className="ml-2 rounded bg-amber-100 px-2 py-0.5 text-amber-800">qoralama — saytda ochilmaydi</span>}
                </p>
                <PageLink slug={data.slug}/>
            </div>

            <div className="bg-white rounded-lg shadow">
                <div className="p-4 bg-gray-50">
                    <CustomPageForm page={data} onSubmit={mutation.mutate} submitLabel="Saqlash" isSaving={mutation.isPending}/>
                </div>
            </div>
        </div>
    );
}

export default UpdateCustomPage;
