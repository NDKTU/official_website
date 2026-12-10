import toast from "react-hot-toast";

// navigator.clipboard faqat https/localhost'da ishlaydi, boshqa holatda eski usul
export async function copyText(text, message = "Havola nusxalandi") {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
        } else {
            const area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            const ok = document.execCommand("copy");
            area.remove();
            if (!ok) throw new Error("copy failed");
        }
        toast.success(message, {id: "copy"});
        return true;
    } catch {
        toast.error("Nusxalab bo'lmadi. Havolani qo'lda belgilab oling", {id: "copy"});
        return false;
    }
}
