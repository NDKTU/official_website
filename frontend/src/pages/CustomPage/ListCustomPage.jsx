import React, {useState} from "react";
import {useMutation} from "@tanstack/react-query";
import toast from "react-hot-toast";
import {Link} from "react-router-dom";
import {FaRegEdit} from "react-icons/fa";
import {MdDelete} from "react-icons/md";
import {DeleteCustomPage, GetCustomPagesPaged} from "../../Api/CustomPageApi.jsx";
import {usePagedQuery} from "../../hooks/usePagedQuery.jsx";
import {useListFilters} from "../../hooks/useListFilters.jsx";
import Pagination from "../../components/Pagination.jsx";
import PageLink from "../../components/PageLink.jsx";
import {EmptyRow, FilterSelect, ListToolbar} from "../../components/ListToolbar.jsx";
import {formatDate} from "../../utils/date.js";

const INITIAL_FILTERS = {search: "", status: ""};
const STATUS_OPTIONS = [
    {value: "published", label: "Saytda ko'rinadi"},
    {value: "draft", label: "Qoralama"},
];

function ListCustomPage() {
    const [deleting, setDeleting] = useState(null);
    const {filters, setFilter, reset, isActive, queryFilters} = useListFilters("custom-page", INITIAL_FILTERS);
    const {data, refetch, page, pageCount, total, offset, setPage, isFetching} =
        usePagedQuery("list-custom-page", GetCustomPagesPaged, queryFilters);

    const deleteMutation = useMutation({
        mutationKey: ["custom-page-delete"],
        mutationFn: DeleteCustomPage,
        onSuccess: (result) => {
            toast.success(result.message || "Sahifa o'chirildi");
            setDeleting(null);
            refetch();
        },
        onError: (error) => toast.error(error.message || "Xatolik yuz berdi"),
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Sahifalar</h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Mustaqil sahifalar: havolasini nusxalab menyu, karusel, matn yoki boshqa kerakli joyga qo'ying.
                    </p>
                </div>
                <Link to="/create-custom-page" className="btn btn-primary whitespace-nowrap">
                    Yangi sahifa
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow">
                <ListToolbar
                    search={filters.search}
                    onSearch={(value) => setFilter("search", value)}
                    placeholder="Sarlavha yoki manzil bo'yicha qidirish..."
                    isActive={isActive}
                    onReset={reset}
                    total={total}
                >
                    <FilterSelect
                        label="Holati"
                        value={filters.status}
                        onChange={(value) => setFilter("status", value)}
                        options={STATUS_OPTIONS}
                    />
                </ListToolbar>
                <div className="p-4 overflow-x-auto">
                    <table className="w-full">
                        <thead>
                        <tr className="text-left bg-gray-50">
                            <th className="p-3 text-gray-600">N</th>
                            <th className="p-3 text-gray-600">Sarlavha</th>
                            <th className="p-3 text-gray-600">Havola</th>
                            <th className="p-3 text-gray-600">Holati</th>
                            <th className="p-3 text-gray-600">O'zgartirilgan</th>
                            <th className="p-3 text-gray-600 text-center">Action</th>
                        </tr>
                        </thead>
                        <tbody>
                        {!isFetching && data?.length === 0 && <EmptyRow colSpan={6} filtered={isActive}/>}
                        {data?.map((item, index) => (
                            <tr className="border-t" key={item.id}>
                                <td className="p-3">{offset + index + 1}</td>
                                <td className="p-3 font-medium text-gray-800">{item.title_uz}</td>
                                <td className="p-3">
                                    <div className="mb-1.5 text-sm text-gray-500">/page/{item.slug}</div>
                                    <PageLink slug={item.slug} compact/>
                                </td>
                                <td className="p-3">
                                    {item.is_published ? (
                                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Saytda</span>
                                    ) : (
                                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">Qoralama</span>
                                    )}
                                </td>
                                <td className="p-3 text-sm text-gray-500 whitespace-nowrap">{item.updated_at ? formatDate(new Date(item.updated_at)) : "—"}</td>
                                <td className="p-3">
                                    <div className="flex justify-center gap-6">
                                        <Link to={`/update-custom-page/${item.id}`} title="Tahrirlash">
                                            <FaRegEdit className="text-2xl text-[#3697A5]"/>
                                        </Link>
                                        <button onClick={() => setDeleting(item)} title="O'chirish">
                                            <MdDelete className="text-2xl text-red-600"/>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
                <Pagination page={page} pageCount={pageCount} total={total} onChange={setPage}/>
            </div>

            {deleting && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500/50">
                    <div className="max-w-md rounded-lg bg-white p-6 shadow-lg">
                        <h2 className="mb-4 text-lg font-semibold">Haqiqatan ham o‘chirmoqchimisiz?</h2>
                        <p className="mb-2">
                            <span className="text-red-600">{deleting.title_uz}</span> sahifasi o‘chiriladi.
                        </p>
                        <p className="mb-6 text-sm text-gray-500">
                            Bu sahifaga qo'yilgan havolalar ishlamay qoladi. Vaqtincha yashirish uchun
                            "Saytda ko'rinsin" belgisini o'chirish kifoya.
                        </p>
                        <div className="flex justify-end gap-4">
                            <button className="rounded bg-gray-300 px-4 py-2" onClick={() => setDeleting(null)}>
                                Bekor qilish
                            </button>
                            <button
                                className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                                disabled={deleteMutation.isPending}
                                onClick={() => deleteMutation.mutate(deleting.id)}
                            >
                                O‘chirish
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ListCustomPage;
