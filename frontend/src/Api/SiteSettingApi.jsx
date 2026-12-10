import axios from "axios";
import axiosInstance from "./axiosInstance";

const API_URL = import.meta.env.VITE_API_URL;

// Barcha bo'limlar: {statistics, contacts, links, partners, gallery, footer, tour, saved: [...]}
export const GetSiteSettings = async () => {
    const response = await axios.get(`${API_URL}/site_setting/get_site_settings`);
    return response.data;
};

// Bitta bo'limni (tabni) to'liq saqlaydi
export const UpdateSiteSettingApi = async ({key, value}) => {
    const response = await axiosInstance.put(`${API_URL}/site_setting/update_site_setting/${key}`, value);
    return response.data;
};

// Rasm yoki videoni yuklaydi, yo'lini qaytaradi ("uploads/...")
export const UploadSiteSettingFileApi = async ({file, kind = "image"}) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("kind", kind);
    const response = await axiosInstance.post(
        `${API_URL}/site_setting/upload_site_setting_file`, formData,
        {headers: {"Content-Type": "multipart/form-data"}}
    );
    return response.data.path;
};
