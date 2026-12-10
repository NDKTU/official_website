import axios from "axios";
import axiosInstance from "./axiosInstance";

const API_URL = import.meta.env.VITE_API_URL;

export const GetSiteImages = async () => {
    const response = await axios.get(`${API_URL}/site_image/get_site_images`);
    return response.data;
};

export const UpdateSiteImageApi = async ({key, photo}) => {
    const formData = new FormData();
    formData.append("photo", photo);
    const response = await axiosInstance.put(
        `${API_URL}/site_image/update_site_image/${key}`, formData,
        {headers: {"Content-Type": "multipart/form-data"}}
    );
    return response.data;
};

export const DeleteSiteImageApi = async (key) => {
    const response = await axiosInstance.delete(`${API_URL}/site_image/delete_site_image/${key}`);
    return response.data;
};
