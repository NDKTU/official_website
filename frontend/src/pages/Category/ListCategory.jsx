import React, {useState} from "react";
import {useQuery, useMutation} from "@tanstack/react-query";
import {DeleteCategory, GetAllCategory} from "../../Api/CategoryApi.jsx";
import toast from "react-hot-toast";
import {Link} from "react-router-dom";
import {FaRegEdit} from "react-icons/fa";
import {MdDelete} from "react-icons/md";
import {matchesSearch, useListFilters} from "../../hooks/useListFilters.jsx";
import {EmptyRow, ListToolbar} from "../../components/ListToolbar.jsx";

const INITIAL_FILTERS = {search: ""};


function ListCategory() {
    const [isModalOpen, setIsModalOpen] = useState(null);
    const {isLoading, data: allCategories, refetch} = useQuery({
        queryKey: ["list-category"], queryFn: GetAllCategory,
    });
    const {filters, setFilter, reset, isActive} = useListFilters("category", INITIAL_FILTERS);
    const data = (allCategories ?? []).filter((category) =>
        matchesSearch(category, filters.search, ["category_name_uz", "category_name_ru", "category_name_en"])
    );

    const categoryMutation = useMutation({
        mutationKey: ["delete-category"], mutationFn: DeleteCategory, onSuccess: (data) => {
            toast.success(data.message || "Kitob muvaffaqiyatli o'chirildi");
        }, onError: (error) => {
            toast.error(error.message || "Xatolik yuz berdi");
        },
    });

    const handleDeleteClick = (facultyId) => {
        setIsModalOpen(facultyId); // Modalni ochish
    };
    const deleteHandler = async (categoryId) => {
        categoryMutation
            .mutateAsync(categoryId)
            .then(() => {
                refetch();
            })
            .catch((e) => console.log(e));
    };
    const cancelDelete = () => {
        setIsModalOpen(null); // Modalni bekor qilish
    };

    return (<div className="space-y-6">
        <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-800">Kategoriyalar</h2>
            <Link to="/create-category" className="btn btn-primary">
                Yangi fakultet
            </Link>
        </div>

        <div className="bg-white rounded-lg shadow">
            <ListToolbar
                search={filters.search}
                onSearch={(value) => setFilter("search", value)}
                placeholder="Kategoriya nomi bo'yicha qidirish (uz, ru, en)..."
                isActive={isActive}
                onReset={reset}
                total={data.length}
            />
            <div className="p-4">
                <table className="w-full">
                    <thead>
                    <tr className="text-left bg-gray-50">
                        <th className="p-3 text-gray-600">№</th>
                        <th className="p-3 text-gray-600">Kategoriya uzb</th>
                        <th className="p-3 text-gray-600">Tartib raqami</th>
                        {/*<th className="p-3 text-gray-600">Kategoriya en</th>*/}
                        {/*<th className="p-3 text-gray-600">Kategoriya ru</th>*/}
                        <th className="p-3 text-gray-600 text-center">Action</th>

                    </tr>
                    </thead>
                    <tbody>
                    {!isLoading && data.length === 0 && <EmptyRow colSpan={4} filtered={isActive}/>}
                    {data.map((category, index) => {
                        return (<tr className="border-t" key={category?.category_id}>
                            <td className="p-3 ">{index + 1}</td>
                            <td className="p-3 ">{category?.category_name_uz}</td>
                            <td className="p-3 ">{category?.category_order}</td>
                            {/*<td className="p-3">{category?.category_name_ru}</td>*/}
                            {/*<td className="p-3">{category?.category_name_en}</td>*/}
                            <td className="p-3">
                                <div className="flex justify-center">
                                    <Link
                                        className=" flex items-center justify-start   pr-8"
                                        to={`/update-category/${category?.category_id}`}
                                    >
                                        <button><FaRegEdit className="text-2xl text-[#3697A5]"/></button>
                                    </Link>
                                    <button
                                        className="flex items-center justify-start  "
                                        // onClick={() => deleteHandler(faculty?.id)}
                                        onClick={() => handleDeleteClick(category?.category_id)}
                                    >
                                        <MdDelete className="text-2xl text-red-600"/>
                                    </button>
                                    {isModalOpen === category?.category_id && (<div
                                        className="fixed inset-0 flex items-center justify-center bg-gray-500/50">
                                        <div className="bg-white p-6 rounded-lg shadow-lg">
                                            <h2 className="text-lg font-semibold mb-4">
                                                Haqiqatan ham o‘chirmoqchimisiz?
                                            </h2>
                                            <p className="mb-6">
                                                            <span className="text-red-600">
                                                             {category?.category_name_uz || "Bu element"}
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
                                                    onClick={() => deleteHandler(category?.category_id)}
                                                >
                                                    O‘chirish
                                                </button>

                                            </div>
                                        </div>
                                    </div>)}
                                </div>
                            </td>
                        </tr>)
                    })}
                    </tbody>
                </table>
            </div>
        </div>
    </div>);
}

export default ListCategory;
