import React, {useState} from "react";
import {useMutation} from "@tanstack/react-query";

import toast from "react-hot-toast";
import {Link} from "react-router-dom";
import {FaRegEdit} from "react-icons/fa";
import {MdDelete} from "react-icons/md";
import {DeleteNews, GetNewsPaged} from "../../Api/NewsPageApi.jsx";
import {usePagedQuery} from "../../hooks/usePagedQuery.jsx";
import Pagination from "../../components/Pagination.jsx";
import {useListFilters} from "../../hooks/useListFilters.jsx";
import {EmptyRow, FilterDate, FilterSelect, ListToolbar} from "../../components/ListToolbar.jsx";

const INITIAL_FILTERS = {search: "", date_from: "", date_to: "", sort: "new"};
const SORT_OPTIONS = [{value: "old", label: "Avval eskilari"}];

function ListNewsPage() {
    const [isModalOpen, setIsModalOpen] = useState(null);
    const {filters, setFilter, reset, isActive, queryFilters} = useListFilters("news", INITIAL_FILTERS);
    const {data, refetch, page, pageCount, total, offset, setPage, isFetching} =
        usePagedQuery("list-news-page", GetNewsPaged, queryFilters);

    const newsPageMutation = useMutation({
        mutationKey: ["news-page-delete"],
        mutationFn: DeleteNews,
        onSuccess: (data) => {
            toast.success(data.message || "News muvaffaqiyatli o'chirildi");
            setIsModalOpen(null);
        },
        onError: (error) => {
            toast.error(error.message || "Xatolik yuz berdi");
        },
    });

    const handleDeleteClick = (newsPageId) => {
        setIsModalOpen(newsPageId); // Modalni ochish
    };

    const deleteHandler = async (newsPageId) => {
        newsPageMutation
            .mutateAsync(newsPageId)
            .then(() => {
                refetch();
            })
            .catch((e) => console.log(e));
    };
    const cancelDelete = () => {
        setIsModalOpen(null); // Modalni bekor qilish
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-800">Yangiliklar</h2>
                <Link to="/create-news-page" className="btn btn-primary">
                    Yangilik qo'shish
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow">
                <ListToolbar
                    search={filters.search}
                    onSearch={(value) => setFilter("search", value)}
                    placeholder="Sarlavha bo'yicha qidirish..."
                    isActive={isActive}
                    onReset={reset}
                    total={total}
                >
                    <FilterDate
                        label="Dan"
                        value={filters.date_from}
                        max={filters.date_to}
                        onChange={(value) => setFilter("date_from", value)}
                    />
                    <FilterDate
                        label="Gacha"
                        value={filters.date_to}
                        min={filters.date_from}
                        onChange={(value) => setFilter("date_to", value)}
                    />
                    <FilterSelect
                        label="Tartib"
                        allLabel="Avval yangilari"
                        value={filters.sort === "new" ? "" : filters.sort}
                        onChange={(value) => setFilter("sort", value || "new")}
                        options={SORT_OPTIONS}
                    />
                </ListToolbar>
                <div className="p-4">
                    <table className="w-full">
                        <thead>
                        <tr className="text-left bg-gray-50">
                            <th className="p-3 text-gray-600">N</th>
                            <th className="p-3 text-gray-600"> Yangilik nomi</th>
                            <th className="p-3 text-gray-600"> Vaqti</th>
                            <th className="p-3 text-gray-600 flex justify-center ">
                                Action
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {!isFetching && data?.length === 0 && <EmptyRow colSpan={4} filtered={isActive}/>}
                        {data?.map((page, index) => {
                            return (
                                <tr className="border-t" key={page?.news_id}>
                                    <td className="p-3 ">{offset + index + 1}</td>
                                    <td className="p-3 ">{page?.title_uz}</td>
                                    <td className="p-3 ">
                                        {page?.news_time?.slice(0, 10)}
                                    </td>


                                    <td className="p-3">
                                        <div className="flex justify-center">
                                            <Link
                                                className=" flex items-center justify-start   pr-8"
                                                to={`/update-news-page/${page?.news_id}`}
                                            >
                                                <button>
                                                    <FaRegEdit className="text-2xl text-[#3697A5]"/>
                                                </button>
                                            </Link>
                                            <button
                                                className="flex items-center justify-start  "
                                                onClick={() => handleDeleteClick(page?.news_id)}
                                            >
                                                <MdDelete className="text-2xl text-red-600"/>
                                            </button>
                                            {isModalOpen === page?.news_id && (
                                                <div
                                                    className="fixed inset-0 flex items-center justify-center bg-gray-500/50">
                                                    <div className="bg-white p-6 rounded-lg shadow-lg">
                                                        <h2 className="text-lg font-semibold mb-4">
                                                            Haqiqatan ham o‘chirmoqchimisiz?
                                                        </h2>
                                                        <p className="mb-6">
                                <span className="text-red-600">
                                  {page?.title_uz || "Bu element"}
                                </span>{" "}
                                                            ni o‘chirishni tasdiqlaysizmi?
                                                        </p>
                                                        <div className="flex justify-end gap-4">
                                                            <button
                                                                className="px-4 py-2 bg-gray-300 rounded "
                                                                onClick={cancelDelete}
                                                            >
                                                                Bekor qilish
                                                            </button>
                                                            <button
                                                                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                                                                onClick={() => deleteHandler(page?.news_id)}
                                                            >
                                                                O‘chirish
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>
                <Pagination page={page} pageCount={pageCount} total={total} onChange={setPage}/>
            </div>
        </div>
    );
}

export default ListNewsPage;
