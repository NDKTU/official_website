import React, {useState} from "react";
import {useMutation, useQuery} from "@tanstack/react-query";

import toast from "react-hot-toast";
import {Link} from "react-router-dom";
import {FaRegEdit} from "react-icons/fa";
import {MdDelete} from "react-icons/md";
import {DeleteCategoryPage, GetCategoryPagePaged} from "../../Api/CategoryPageApi.jsx";
import {usePagedQuery} from "../../hooks/usePagedQuery.jsx";
import Pagination from "../../components/Pagination.jsx";
import {GetAllCategory} from "../../Api/CategoryApi.jsx";
import {useListFilters} from "../../hooks/useListFilters.jsx";
import {EmptyRow, FilterSelect, ListToolbar} from "../../components/ListToolbar.jsx";

const INITIAL_FILTERS = {search: "", category_id: ""};

function ListCategoryPage() {
    const [isModalOpen, setIsModalOpen] = useState(null);
    const {filters, setFilter, reset, isActive, queryFilters} = useListFilters("category-page", INITIAL_FILTERS);
    const {data, refetch, page, pageCount, total, offset, setPage, isFetching} =
        usePagedQuery("list-category-page", GetCategoryPagePaged, queryFilters);
    const {data: categories} = useQuery({queryKey: ["list-category"], queryFn: GetAllCategory});

    const categoryPageMutation = useMutation({
        mutationKey: ["category-page-delete"],
        mutationFn: DeleteCategoryPage,
        onSuccess: (data) => {
            toast.success(data.message || "Page muvaffaqiyatli o'chirildi");
            setIsModalOpen(null);
        },
        onError: (error) => {
            toast.error(error.message || "Xatolik yuz berdi");
        },
    });

    const handleDeleteClick = (categoryPageId) => {
        setIsModalOpen(categoryPageId); // Modalni ochish
    };

    const deleteHandler = async (categoryPageId) => {
        categoryPageMutation
            .mutateAsync(categoryPageId)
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
                <h2 className="text-2xl font-bold text-gray-800">Kategoriya sahifalar</h2>
                <Link to="/create-category-page" className="btn btn-primary">
                    Yangi fakultet
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow">
                <ListToolbar
                    search={filters.search}
                    onSearch={(value) => setFilter("search", value)}
                    placeholder="Sahifa nomi yoki sarlavhasi bo'yicha qidirish..."
                    isActive={isActive}
                    onReset={reset}
                    total={total}
                >
                    <FilterSelect
                        label="Kategoriya"
                        value={filters.category_id}
                        onChange={(value) => setFilter("category_id", value)}
                        options={(categories ?? []).map((c) => ({value: String(c.category_id), label: c.category_name_uz}))}
                    />
                </ListToolbar>
                <div className="p-4">
                    <table className="w-full">
                        <thead>
                        <tr className="text-left bg-gray-50">
                            <th className="p-3 text-gray-600">N</th>
                            <th className="p-3 text-gray-600"> Sub Kategoriya nomi</th>
                            <th className="p-3 text-gray-600"> Kategoriya nomi</th>
                            <th className="p-3 text-gray-600">Tartib raqami</th>
                            <th className="p-3 text-gray-600 flex justify-center ">
                                Action
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {!isFetching && data?.length === 0 && <EmptyRow colSpan={5} filtered={isActive}/>}
                        {data?.map((page, index) => {
                            return (
                                <tr className="border-t" key={page?.page_id}>
                                    <td className="p-3 ">{offset + index + 1}</td>
                                    <td className="p-3 ">{page?.page_name_uz}</td>
                                    <td className="p-3 ">{page?.category_name_uz}</td>
                                    <td className="p-3 ">{page?.page_order}</td>

                                    <td className="p-3">
                                        <div className="flex justify-center">
                                            <Link
                                                className=" flex items-center justify-start   pr-8"
                                                to={`/update-category-page/${page?.page_id}`}
                                            >
                                                <button>
                                                    <FaRegEdit className="text-2xl text-[#3697A5]"/>
                                                </button>
                                            </Link>
                                            <button
                                                className="flex items-center justify-start  "
                                                onClick={() => handleDeleteClick(page?.page_id)}
                                            >
                                                <MdDelete className="text-2xl text-red-600"/>
                                            </button>
                                            {isModalOpen === page?.page_id && (
                                                <div
                                                    className="fixed inset-0 flex items-center justify-center bg-gray-500/50">
                                                    <div className="bg-white p-6 rounded-lg shadow-lg">
                                                        <h2 className="text-lg font-semibold mb-4">
                                                            Haqiqatan ham o‘chirmoqchimisiz?
                                                        </h2>
                                                        <p className="mb-6">
                                <span className="text-red-600">
                                  {page?.page_name_uz || "Bu element"}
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
                                                                onClick={() => deleteHandler(page?.page_id)}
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

export default ListCategoryPage;
