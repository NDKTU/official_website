const API_URL = import.meta.env.VITE_API_URL;

const fileHtml = (fileUrl) => {
    const extension = fileUrl.split(".").pop().toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(extension)) {
        return `<img src="${fileUrl}" alt="" style="max-width: 100%;">`;
    }
    const labels = {pdf: "PDF faylni ochish", doc: "Word faylni yuklab olish", docx: "Word faylni yuklab olish",
        xls: "Excel faylni yuklab olish", xlsx: "Excel faylni yuklab olish"};
    return `<a href="${fileUrl}" target="_blank">${labels[extension] || "Faylni yuklab olish"}</a>`;
};

// Matn muharriri: rasm va fayllar backenddagi /upload orqali yuklanadi
export const buildJoditConfig = ({height = 320} = {}) => ({
    readonly: false,
    height,
    toolbarButtonSize: "middle",
    style: {
        table: {border: "1px solid #ccc", "border-collapse": "collapse"},
        "td, th": {border: "1px solid #ccc", padding: "5px"},
    },
    uploader: {
        url: `${API_URL}/upload`,
        insertImageAsBase64URI: false,
        imagesExtensions: ["jpg", "png", "jpeg", "gif", "webp"],
        method: "POST",
        format: "json",
        prepareData(formData) {
            const file = formData.get("files[0]");
            formData.delete("files[0]");
            formData.append("upload_file", file); // backend kutayotgan nom
            return formData;
        },
        isSuccess: (resp) => resp.file_url !== undefined,
        process: (resp) => ({files: resp.file_url ? [resp.file_url] : []}),
        defaultHandlerSuccess(data) {
            if (data.files?.[0]) this.s.insertHTML(fileHtml(data.files[0]));
        },
    },
});
