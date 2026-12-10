import React, {useState} from "react";
import {useMutation, useQuery} from "@tanstack/react-query";

import toast from "react-hot-toast";
import {Link} from "react-router-dom";
import {FaRegEdit} from "react-icons/fa";
import {MdDelete} from "react-icons/md";
import {DeleteDepartmentPage, GetDepartmentPagePaged} from "../../Api/DepartmentPageApi.jsx";
import {usePagedQuery} from "../../hooks/usePagedQuery.jsx";
import Pagination from "../../components/Pagination.jsx";
import {GetAllFaculty} from "../../Api/FacultyApi.jsx";
import {GetAllDepartment} from "../../Api/DepartmentApi.jsx";
import {useListFilters} from "../../hooks/useListFilters.jsx";
import {EmptyRow, FilterSelect, ListToolbar} from "../../components/ListToolbar.jsx";

const INITIAL_FILTERS = {search: "", faculty_id: "", department_id: ""};

function ListDepartmentPage() {
    const [isModalOpen, setIsModalOpen] = useState(null);
    const {filters, setFilter, setFilters, reset, isActive, queryFilters} = useListFilters("department-page", INITIAL_FILTERS);
    const {data, refetch, page, pageCount, total, offset, setPage, isFetching} =
        usePagedQuery("list-department-page", GetDepartmentPagePaged, queryFilters);
    const {data: faculties} = useQuery({queryKey: ["list-faculty"], queryFn: GetAllFaculty});
    const {data: departments} = useQuery({queryKey: ["list-department"], queryFn: GetAllDepartment});

    // Fakultet tanlansa, kafedralar ro'yxatida faqat shu fakultetnikilar qoladi
    const departmentOptions = (departments ?? [])
        .filter((d) => !filters.faculty_id || String(d.faculty_id) === filters.faculty_id)
        .map((d) => ({value: String(d.department_id), label: d.department_name_uz}));

    const changeFaculty = (facultyId) => {
        setFilters((prev) => {
            const department = (departments ?? []).find((d) => String(d.department_id) === prev.department_id);
            const keepDepartment = !facultyId || (department && String(department.faculty_id) === facultyId);
            return {...prev, faculty_id: facultyId, department_id: keepDepartment ? prev.department_id : ""};
        });
    };

    const departmentPageMutation = useMutation({
        mutationKey: ["department-page-delete"],
        mutationFn: DeleteDepartmentPage,
        onSuccess: (data) => {
            toast.success(data.message || "Page muvaffaqiyatli o'chirildi");
            setIsModalOpen(null);
        },
        onError: (error) => {
            toast.error(error.message || "Xatolik yuz berdi");
        },
    });

    const handleDeleteClick = (departmentPageId) => {
        setIsModalOpen(departmentPageId); // Modalni ochish
    };

    const deleteHandler = async (departmentPageId) => {
        departmentPageMutation
            .mutateAsync(departmentPageId)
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
                <h2 className="text-2xl font-bold text-gray-800">Kafedra sahifalar</h2>
                <Link to="/create-department-page" className="btn btn-primary">
                    Yangi sahifasi yaratish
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
                        label="Fakultet"
                        value={filters.faculty_id}
                        onChange={changeFaculty}
                        options={(faculties ?? []).map((f) => ({value: String(f.faculty_id), label: f.faculty_name_uz}))}
                    />
                    <FilterSelect
                        label="Kafedra"
                        value={filters.department_id}
                        onChange={(value) => setFilter("department_id", value)}
                        options={departmentOptions}
                    />
                </ListToolbar>
                <div className="p-4">
                    <table className="w-full">
                        <thead>
                        <tr className="text-left bg-gray-50">
                            <th className="p-3 text-gray-600">N</th>
                            <th className="p-3 text-gray-600"> Sub Kategoriya nomi</th>
                            <th className="p-3 text-gray-600"> Kafedra nomi</th>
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
                                <tr className="border-t" key={page?.id}>
                                    <td className="p-3 ">{offset + index + 1}</td>
                                    <td className="p-3 ">{page?.name_uz}</td>
                                    <td className="p-3 ">{page?.department?.name_uz}</td>
                                    <td className="p-3 ">{page?.order}</td>

                                    <td className="p-3">
                                        <div className="flex justify-center">
                                            <Link
                                                className=" flex items-center justify-start   pr-8"
                                                to={`/update-department-page/${page?.id}`}
                                            >
                                                <button>
                                                    <FaRegEdit className="text-2xl text-[#3697A5]"/>
                                                </button>
                                            </Link>
                                            <button
                                                className="flex items-center justify-start  "
                                                onClick={() => handleDeleteClick(page?.id)}
                                            >
                                                <MdDelete className="text-2xl text-red-600"/>
                                            </button>
                                            {isModalOpen === page?.id && (
                                                <div
                                                    className="fixed inset-0 flex items-center justify-center bg-gray-500/50">
                                                    <div className="bg-white p-6 rounded-lg shadow-lg">
                                                        <h2 className="text-lg font-semibold mb-4">
                                                            Haqiqatan ham o‘chirmoqchimisiz?
                                                        </h2>
                                                        <p className="mb-6">
                                <span className="text-red-600">
                                  {page?.name_uz || "Bu element"}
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
                                                                onClick={() => deleteHandler(page?.id)}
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

export default ListDepartmentPage;
