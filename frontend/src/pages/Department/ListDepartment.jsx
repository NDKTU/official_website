import React, {useState} from "react";
import {useMutation, useQuery} from "@tanstack/react-query";

import toast from "react-hot-toast";
import {Link} from "react-router-dom";
import {FaRegEdit} from "react-icons/fa";
import {MdDelete} from "react-icons/md";
import {DeleteDepartment, GetDepartmentPaged} from "../../Api/DepartmentApi";
import {usePagedQuery} from "../../hooks/usePagedQuery.jsx";
import Pagination from "../../components/Pagination.jsx";
import {GetAllFaculty} from "../../Api/FacultyApi.jsx";
import {useListFilters} from "../../hooks/useListFilters.jsx";
import {EmptyRow, FilterSelect, ListToolbar} from "../../components/ListToolbar.jsx";

const INITIAL_FILTERS = {search: "", faculty_id: ""};

function ListDepartment() {
    const [isModalOpen, setIsModalOpen] = useState(null);
    const {filters, setFilter, reset, isActive, queryFilters} = useListFilters("department", INITIAL_FILTERS);
    const {data, refetch, page, pageCount, total, offset, setPage, isFetching} =
        usePagedQuery("list-department", GetDepartmentPaged, queryFilters);
    const {data: faculties} = useQuery({queryKey: ["list-faculty"], queryFn: GetAllFaculty});

    const departmentMutation = useMutation({
        mutationKey: ["department-delete"],
        mutationFn: DeleteDepartment,
        onSuccess: (data) => {
            toast.success(data.message || "Kafedra muvaffaqiyatli o'chirildi");
            setIsModalOpen(null);
        },
        onError: (error) => {
            toast.error(error.message || "Xatolik yuz berdi");
        },
    });

    const handleDeleteClick = (departmentId) => {
        setIsModalOpen(departmentId); // Modalni ochish
    };

    const deleteHandler = async (departmentId) => {
        departmentMutation
            .mutateAsync(departmentId)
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
                <h2 className="text-2xl font-bold text-gray-800">Kafedralar</h2>
                <Link to="/create-department" className="btn btn-primary">
                    Yangi fakultet
                </Link>
            </div>

            <div className="bg-white rounded-lg shadow">
                <ListToolbar
                    search={filters.search}
                    onSearch={(value) => setFilter("search", value)}
                    placeholder="Kafedra nomi bo'yicha qidirish..."
                    isActive={isActive}
                    onReset={reset}
                    total={total}
                >
                    <FilterSelect
                        label="Fakultet"
                        value={filters.faculty_id}
                        onChange={(value) => setFilter("faculty_id", value)}
                        options={(faculties ?? []).map((f) => ({value: String(f.faculty_id), label: f.faculty_name_uz}))}
                    />
                </ListToolbar>
                <div className="p-4">
                    <table className="w-full">
                        <thead>
                        <tr className="text-left bg-gray-50">
                            <th className="p-3 text-gray-600">N</th>
                            <th className="p-3 text-gray-600">Fakultet nomi</th>
                            <th className="p-3 text-gray-600">Kafedra nomi</th>
                            <th className="p-3 text-gray-600 flex justify-center ">
                                Action
                            </th>
                        </tr>
                        </thead>
                        <tbody>
                        {!isFetching && data?.length === 0 && <EmptyRow colSpan={4} filtered={isActive}/>}
                        {data?.map((kafedra, index) => {
                            return (
                                <tr className="border-t" key={kafedra?.department_id}>
                                    <td className="p-3 ">{offset + index + 1}</td>
                                    <td className="p-3 ">{kafedra?.faculty_name_uz}</td>
                                    <td className="p-3 ">{kafedra?.department_name_uz}</td>

                                    <td className="p-3">
                                        <div className="flex justify-center">
                                            <Link
                                                className=" flex items-center justify-start   pr-8"
                                                to={`/update-department/${kafedra?.department_id}`}
                                            >
                                                <button>
                                                    <FaRegEdit className="text-2xl text-[#3697A5]"/>
                                                </button>
                                            </Link>
                                            <button
                                                className="flex items-center justify-start  "
                                                onClick={() => handleDeleteClick(kafedra?.department_id)}
                                            >
                                                <MdDelete className="text-2xl text-red-600"/>
                                            </button>
                                            {isModalOpen === kafedra?.department_id && (
                                                <div
                                                    className="fixed inset-0 flex items-center justify-center bg-gray-500/50">
                                                    <div className="bg-white p-6 rounded-lg shadow-lg">
                                                        <h2 className="text-lg font-semibold mb-4">
                                                            Haqiqatan ham o‘chirmoqchimisiz?
                                                        </h2>
                                                        <p className="mb-6">
                                <span className="text-red-600">
                                  {kafedra?.department_name_uz || "Bu element"}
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
                                                                onClick={() => deleteHandler(kafedra?.department_id)}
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

export default ListDepartment;
