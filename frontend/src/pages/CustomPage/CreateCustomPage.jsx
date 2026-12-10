import React from "react";
import toast from "react-hot-toast";
import {useNavigate} from "react-router-dom";
import {useMutation} from "@tanstack/react-query";
import {CreateCustomPageApi} from "../../Api/CustomPageApi.jsx";
import CustomPageForm from "./CustomPageForm.jsx";

function CreateCustomPage() {
    const navigate = useNavigate();
    const mutation = useMutation({
        mutationKey: ["create-custom-page"],
        mutationFn: CreateCustomPageApi,
        onSuccess: (data) => {
            toast.success(data.message || "Sahifa yaratildi");
            // tahrirlash sahifasida havolani darhol nusxalab olish mumkin
            navigate(`/update-custom-page/${data.id}`, {state: {created: true}});
        },
        onError: (error) => toast.error(error.message || "Xatolik yuz berdi"),
    });

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Yangi sahifa</h2>
            <div className="bg-white rounded-lg shadow">
                <div className="p-4 bg-gray-50">
                    <CustomPageForm onSubmit={mutation.mutate} submitLabel="Sahifani yaratish" isSaving={mutation.isPending}/>
                </div>
            </div>
        </div>
    );
}

export default CreateCustomPage;
