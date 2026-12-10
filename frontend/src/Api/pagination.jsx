export const PAGE_LIMIT = 10;

// Bo'sh qiymatli filtrlar so'rovga qo'shilmaydi
const cleanParams = (params = {}) =>
    Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined)
    );

// Jami soni backenddan X-Total-Count sarlavhasida keladi
export const getPaged = async (client, url, page, filters = {}, limit = PAGE_LIMIT) => {
    const response = await client.get(url, {params: {...cleanParams(filters), page, limit}});
    return {
        items: response.data,
        total: Number(response.headers["x-total-count"]) || 0,
    };
};
