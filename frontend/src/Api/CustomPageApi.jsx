import axiosInstance from "./axiosInstance";
import {getPaged} from "./pagination.jsx";

const API_URL = import.meta.env.VITE_API_URL;
const PUBLIC_SITE_URL = (import.meta.env.VITE_PUBLIC_SITE_URL || "https://nsumt.uz").replace(/\/+$/, "");

// Saytda sahifa shu manzilda ochiladi (nsumt_frontend: /page/:slug)
export const publicPagePath = (slug) => `/page/${slug}`;
export const publicPageUrl = (slug) => `${PUBLIC_SITE_URL}${publicPagePath(slug)}`;
export const PUBLIC_PAGE_PREFIX = `${PUBLIC_SITE_URL.replace(/^https?:\/\//, "")}/page/`;

const FIELDS = ["title_uz", "title_ru", "title_en", "text_uz", "text_ru", "text_en", "slug"];

const toFormData = (pageData) => {
    const formData = new FormData();
    FIELDS.forEach((field) => formData.append(field, pageData[field] ?? ""));
    formData.append("is_published", pageData.is_published ? "true" : "false");
    if (pageData.photo) formData.append("photo", pageData.photo);
    if (pageData.remove_photo) formData.append("remove_photo", "true");
    return formData;
};

const multipart = {headers: {"Content-Type": "multipart/form-data"}};

export const GetCustomPagesPaged = (page, filters) =>
    getPaged(axiosInstance, `${API_URL}/custom_page/get_pages`, page, filters);

export const detailCustomPage = async (pageId) => {
    const response = await axiosInstance.get(`${API_URL}/custom_page/page_detail/${pageId}`);
    return response.data;
};

export const CreateCustomPageApi = async (pageData) => {
    const response = await axiosInstance.post(`${API_URL}/custom_page/add_page`, toFormData(pageData), multipart);
    return response.data;
};

export const UpdateCustomPageApi = async (pageId, pageData) => {
    const response = await axiosInstance.put(`${API_URL}/custom_page/update_page/${pageId}`, toFormData(pageData), multipart);
    return response.data;
};

export const DeleteCustomPage = async (pageId) => {
    const response = await axiosInstance.delete(`${API_URL}/custom_page/delete_page/${pageId}`);
    return response.data;
};
