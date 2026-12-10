import React, {useMemo} from "react";
import {useFormik} from "formik";
import * as Yup from "yup";
import JoditEditor from "jodit-react";
import {AlertTriangle} from "lucide-react";
import FieldError from "../../components/FieldError.jsx";
import {submitWithErrors} from "../../utils/formErrors.js";
import {mediaUrl} from "../../Api/mediaUrl.js";
import {buildJoditConfig} from "../../components/joditConfig.js";
import {slugify} from "../../utils/slugify.js";
import {PUBLIC_PAGE_PREFIX} from "../../Api/CustomPageApi.jsx";

const LANGS = [
    {code: "uz", label: "o'zbekcha"},
    {code: "ru", label: "ruscha"},
    {code: "en", label: "inglizcha"},
];

const inputClass =
    "block w-full p-4 text-gray-900 border border-gray-300 rounded-lg bg-gray-50 text-base focus:ring-blue-500 focus:border-blue-500";
const labelClass = "block mb-2 text-sm font-medium text-gray-900";

// Create va Update sahifalari uchun umumiy forma
function CustomPageForm({page, onSubmit, submitLabel, isSaving}) {
    const isEdit = Boolean(page);
    const config = useMemo(() => buildJoditConfig(), []);

    const formik = useFormik({
        initialValues: {
            title_uz: page?.title_uz || "",
            title_ru: page?.title_ru || "",
            title_en: page?.title_en || "",
            text_uz: page?.text_uz || "",
            text_ru: page?.text_ru || "",
            text_en: page?.text_en || "",
            slug: page?.slug || "",
            is_published: page?.is_published ?? true,
            photo: null,
            remove_photo: false,
        },
        enableReinitialize: true,
        validationSchema: Yup.object({
            title_uz: Yup.string().trim().required("!!! To'ldirish shart"),
            slug: Yup.string().max(120, "!!! Juda uzun"),
        }),
        onSubmit: (values) => onSubmit({...values, slug: slugify(values.slug)}),
    });

    // Manzil yozilmasa, o'zbekcha sarlavhadan yasaladi
    const typedSlug = slugify(formik.values.slug);
    const previewSlug = typedSlug || (isEdit ? page.slug : slugify(formik.values.title_uz)) || "...";
    const slugChanged = isEdit && typedSlug && typedSlug !== page.slug;

    return (
        <form onSubmit={submitWithErrors(formik)} className="grid grid-cols-1 gap-4">
            {LANGS.map(({code, label}) => (
                <div className="w-full" key={`title_${code}`}>
                    <label htmlFor={`title_${code}`} className={labelClass}>
                        Sarlavha {label}{code === "uz" ? " *" : " (bo'sh bo'lsa o'zbekchasi ko'rsatiladi)"}
                    </label>
                    <FieldError formik={formik} name={`title_${code}`}/>
                    <input type="text" id={`title_${code}`} {...formik.getFieldProps(`title_${code}`)} className={inputClass}/>
                </div>
            ))}

            <div className="w-full rounded-lg border border-gray-200 bg-white p-4">
                <label htmlFor="slug" className={labelClass}>Sahifa manzili (havola)</label>
                <FieldError formik={formik} name="slug"/>
                <div className="flex items-stretch overflow-hidden rounded-lg border border-gray-300 bg-gray-50 focus-within:border-blue-500">
                    <span className="flex items-center whitespace-nowrap border-r border-gray-300 bg-gray-100 px-3 text-sm text-gray-500">
                        {PUBLIC_PAGE_PREFIX}
                    </span>
                    <input
                        type="text"
                        id="slug"
                        {...formik.getFieldProps("slug")}
                        placeholder={isEdit ? page.slug : slugify(formik.values.title_uz) || "sarlavhadan-avtomatik"}
                        className="w-full bg-transparent p-3 text-base text-gray-900 outline-none"
                    />
                </div>
                <p className="mt-2 text-sm text-gray-500">
                    Havola: <b className="break-all text-gray-700">{PUBLIC_PAGE_PREFIX}{previewSlug}</b>
                    <br/>
                    Faqat lotin harflari, raqam va chiziqcha. Bo'sh qoldirilsa,{" "}
                    {isEdit ? "hozirgi manzil saqlanadi." : "o'zbekcha sarlavhadan avtomatik yasaladi."}
                </p>
                {slugChanged && (
                    <p className="mt-2 flex items-start gap-2 rounded-md bg-amber-50 p-2 text-sm text-amber-800">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0"/>
                        Manzil o'zgarsa, eski havola (<b>{page.slug}</b>) ishlamay qoladi. Uni qo'ygan joylaringizni ham yangilang.
                    </p>
                )}
            </div>

            <label className="flex w-fit cursor-pointer items-center gap-3 rounded-lg border border-gray-200 bg-white p-4">
                <input
                    type="checkbox"
                    checked={formik.values.is_published}
                    onChange={(e) => formik.setFieldValue("is_published", e.target.checked)}
                    className="h-5 w-5 accent-[#25a194]"
                />
                <span>
                    <span className="block text-sm font-medium text-gray-900">Saytda ko'rinsin</span>
                    <span className="block text-sm text-gray-500">O'chirilsa sahifa qoralama bo'ladi: havola ochilmaydi</span>
                </span>
            </label>

            <div className="w-full">
                <label className={labelClass} htmlFor="photo">Sahifa yuqorisidagi rasm (ixtiyoriy)</label>
                {page?.photo && !formik.values.remove_photo && !formik.values.photo && (
                    <div className="mb-2 flex items-end gap-3">
                        <img src={mediaUrl(page.photo)} alt="" className="h-32 rounded-lg object-cover"/>
                        <button type="button" onClick={() => formik.setFieldValue("remove_photo", true)}
                                className="text-sm text-red-600 hover:underline">
                            Rasmni olib tashlash
                        </button>
                    </div>
                )}
                {formik.values.remove_photo && (
                    <p className="mb-2 text-sm text-gray-500">
                        Rasm saqlaganda olib tashlanadi.{" "}
                        <button type="button" onClick={() => formik.setFieldValue("remove_photo", false)}
                                className="text-[#25a194] hover:underline">Bekor qilish</button>
                    </p>
                )}
                <input
                    className="block w-full cursor-pointer rounded-lg border border-gray-300 bg-gray-50 text-sm text-gray-900 focus:outline-none"
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={(event) => formik.setFieldValue("photo", event.currentTarget.files[0] || null)}
                />
                <p className="mt-1 text-sm text-gray-500">Rasm bo'lmasa, sahifa faqat sarlavha va matndan iborat bo'ladi.</p>
            </div>

            {LANGS.map(({code, label}) => (
                <div className="w-full" key={`text_${code}`}>
                    <label htmlFor={`text_${code}`} className="mb-2 mt-4 block text-xl">
                        Sahifa matni {label}
                    </label>
                    <JoditEditor
                        config={config}
                        value={formik.values[`text_${code}`]}
                        onChange={(value) => formik.setFieldValue(`text_${code}`, value)}
                    />
                </div>
            ))}

            <button type="submit" disabled={isSaving}
                    className="mb-2 w-full rounded-lg bg-[#3697A5] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2d8390] focus:outline-none focus:ring-4 focus:ring-[#3697A5]/30">
                {isSaving ? "Saqlanmoqda..." : submitLabel}
            </button>
        </form>
    );
}

export default CustomPageForm;
