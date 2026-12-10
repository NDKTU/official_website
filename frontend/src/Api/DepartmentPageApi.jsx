const API_URL = import.meta.env.VITE_API_URL;
import axiosInstance from "./axiosInstance";
import {getPaged} from "./pagination.jsx";

export const CreateDepartmentPageApi = async (departmentPageData) => {
    const response = await axiosInstance.post(
        `${API_URL}/department_page/add_page`,
        {
            name_uz: departmentPageData.name_uz,
            name_ru: departmentPageData.name_ru,
            name_en: departmentPageData.name_en,
            title_uz: departmentPageData.title_uz,
            title_ru: departmentPageData.title_ru,
            title_en: departmentPageData.title_en,
            text_uz: departmentPageData.text_uz,
            text_ru: departmentPageData.text_ru,
            text_en: departmentPageData.text_en,
            department_id: departmentPageData.departmentId,
            order: departmentPageData.order
        },
    );
    return await response.data;
};

export const GetAllDepartmentPage = async () => {
    const response = await axiosInstance.get(`${API_URL}/department_page/get_all_pages`);
    return response.data;
};
export const GetDepartmentPagePaged = (page, filters) =>
    getPaged(axiosInstance, `${API_URL}/department_page/get_all_pages`, page, filters);
export const DeleteDepartmentPage = async (departmentPageId) => {
    const response = await axiosInstance.delete(
        `${API_URL}/department_page/delete_page/${departmentPageId}`
    );
    return response.data;
};

export const detailDepartmentPage = async (departmentPageId) => {
    const response = await axiosInstance.get(`${API_URL}/department_page/page_detail/${departmentPageId}`, {});
    return response.data;
};
export const UpdateDepartmentPageApi = async (departmentPageData) => {
    const response = await axiosInstance.put(
        `${API_URL}/department_page/update_page/${departmentPageData?.departmentPageId}`,
        {
            name_uz: departmentPageData.name_uz,
            name_ru: departmentPageData.name_ru,
            name_en: departmentPageData.name_en,
            title_uz: departmentPageData.title_uz,
            title_ru: departmentPageData.title_ru,
            title_en: departmentPageData.title_en,
            text_uz: departmentPageData.text_uz,
            text_ru: departmentPageData.text_ru,
            text_en: departmentPageData.text_en,
            department_id: departmentPageData.departmentId,
            order: departmentPageData.order
        }
    );
    return response.data;
};