import React, {useState} from "react";
import toast from "react-hot-toast";
import {
    Award, BarChart3, BookOpen, Briefcase, Building2, FlaskConical, Globe, GraduationCap, Handshake,
    Images, Library, Link2, Loader2, Mail, MapPin, Phone, Plus, Presentation, Trash2, ArrowLeft, ArrowRight,
    PanelBottom, Users, Video, Wallpaper, Contact,
} from "lucide-react";
import {FaFacebookF, FaInstagram, FaTelegramPlane, FaYoutube} from "react-icons/fa";
import {
    emptyI18n, Hint, IconButton, LangFields, ListEditor, MediaPicker, Section, TextField,
} from "./SettingsFields.jsx";
import {UploadSiteSettingFileApi} from "../../Api/SiteSettingApi.jsx";
import {mediaUrl} from "../../Api/mediaUrl.js";
import SiteImages from "../SiteImages/SiteImages.jsx";

// ---------------------------------------------------------------------------
// 1. Universitet raqamlarda
// ---------------------------------------------------------------------------

const STAT_ICONS = [
    {key: "building", icon: Building2, label: "Bino"},
    {key: "teacher", icon: Presentation, label: "O'qituvchi"},
    {key: "graduate", icon: GraduationCap, label: "Bitiruvchi"},
    {key: "users", icon: Users, label: "Odamlar"},
    {key: "book", icon: BookOpen, label: "Kitob"},
    {key: "library", icon: Library, label: "Kutubxona"},
    {key: "flask", icon: FlaskConical, label: "Ilm-fan"},
    {key: "globe", icon: Globe, label: "Xalqaro"},
    {key: "award", icon: Award, label: "Mukofot"},
    {key: "briefcase", icon: Briefcase, label: "Ish"},
];

function IconChoice({value, onChange}) {
    return (
        <div>
            <p className="mb-1.5 text-sm font-medium text-gray-800">Belgi (ikonka)</p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Belgi">
                {STAT_ICONS.map(({key, icon: Icon, label}) => (
                    <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={value === key}
                        title={label}
                        onClick={() => onChange(key)}
                        className={`flex h-10 w-10 items-center justify-center rounded-lg border transition ${value === key
                            ? "border-[var(--primary-color)] bg-[var(--primary-color)] text-white"
                            : "border-gray-300 bg-white text-gray-600 hover:border-[var(--primary-color)]"}`}
                    >
                        <Icon className="h-5 w-5"/>
                    </button>
                ))}
            </div>
        </div>
    );
}

function StatisticsTab({bind}) {
    return (
        <>
            <Section title="Bo'lim sarlavhasi">
                <LangFields label="Sarlavha ustidagi kichik yozuv" {...bind("eyebrow")}
                            hint="Sariq rangdagi kichik yozuv, masalan: «Raqamlarda»"/>
                <LangFields label="Sarlavha" {...bind("title")}/>
            </Section>
            <Section
                title="Raqamlar"
                description="Saytda bir qatorda 4 tadan ko'rinadi. Tartibini strelkalar bilan o'zgartiring."
            >
                <ListEditor
                    items={bind("items").value}
                    onChange={bind("items").onChange}
                    addLabel="Raqam qo'shish"
                    newItem={() => ({number: 0, suffix: "", icon: "building", label: emptyI18n()})}
                    itemTitle={(item) => `${item.number}${item.suffix || ""} — ${item.label?.uz || "nomsiz"}`}
                    renderItem={(item, update) => (
                        <>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_140px]">
                                <TextField
                                    label="Raqam" type="number" min="0" step="1" required
                                    value={item.number}
                                    onChange={(v) => update({...item, number: v === "" ? "" : Number(v)})}
                                />
                                <TextField
                                    label="Qo'shimcha belgi" maxLength={3} placeholder="+ yoki %"
                                    value={item.suffix}
                                    onChange={(v) => update({...item, suffix: v})}
                                />
                            </div>
                            <LangFields label="Nomi" required value={item.label}
                                        onChange={(v) => update({...item, label: v})}/>
                            <IconChoice value={item.icon} onChange={(v) => update({...item, icon: v})}/>
                        </>
                    )}
                />
            </Section>
        </>
    );
}

// ---------------------------------------------------------------------------
// 2. Aloqa va ijtimoiy tarmoqlar
// ---------------------------------------------------------------------------

function ContactsTab({bind}) {
    return (
        <>
            <Section title="Aloqa ma'lumotlari" description="Sayt tepasidagi panelda va footerda ko'rinadi.">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <TextField label="Telefon" icon={Phone} placeholder="+998 (79) 223-53-62" {...bind("phone")}/>
                    <TextField label="Email" type="email" icon={Mail} placeholder="info@nsumt.uz" {...bind("email")}/>
                </div>
                <LangFields label="Manzil" {...bind("address")}/>
                <TextField
                    label="Xaritadagi manzil havolasi" icon={MapPin} placeholder="https://maps.google.com/..."
                    hint="Manzil bosilganda ochiladigan Google yoki Yandex xarita havolasi."
                    {...bind("map_url")}
                />
            </Section>
            <Section title="Ijtimoiy tarmoqlar" description="Bo'sh qoldirilgan tarmoq saytda ko'rinmaydi.">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <TextField label="Telegram" icon={FaTelegramPlane} placeholder="https://t.me/..." {...bind("telegram")}/>
                    <TextField label="Instagram" icon={FaInstagram} placeholder="https://www.instagram.com/..." {...bind("instagram")}/>
                    <TextField label="Facebook" icon={FaFacebookF} placeholder="https://www.facebook.com/..." {...bind("facebook")}/>
                    <TextField label="YouTube" icon={FaYoutube} placeholder="https://www.youtube.com/..." {...bind("youtube")}/>
                </div>
            </Section>
        </>
    );
}

// ---------------------------------------------------------------------------
// 3. Havolalar
// ---------------------------------------------------------------------------

function LinkList({bind, path}) {
    return (
        <ListEditor
            items={bind(path).value}
            onChange={bind(path).onChange}
            addLabel="Havola qo'shish"
            newItem={() => ({label: emptyI18n(), url: ""})}
            itemTitle={(item) => item.label?.uz || "nomsiz"}
            renderItem={(item, update) => (
                <>
                    <LangFields label="Nomi" required value={item.label}
                                onChange={(v) => update({...item, label: v})}/>
                    <TextField
                        label="Havola (URL)" required icon={Link2} placeholder="https://..."
                        hint="Sayt ichidagi sahifa uchun /apply kabi qisqa yozish ham mumkin."
                        value={item.url} onChange={(v) => update({...item, url: v})}
                    />
                </>
            )}
        />
    );
}

function LinksTab({bind}) {
    return (
        <>
            <Section title="Yuqori panel havolalari"
                     description="Sayt eng tepasidagi ingichka paneldagi tugmalar (LMS, HEMIS va h.k.).">
                <LinkList bind={bind} path="header_links"/>
            </Section>
            <Section title="Footer — «Tezkor havolalar» ustuni">
                <LinkList bind={bind} path="footer_quick_links"/>
            </Section>
            <Section title="Footer — «Muhim havolalar» ustuni">
                <LinkList bind={bind} path="footer_important_links"/>
            </Section>
        </>
    );
}

// ---------------------------------------------------------------------------
// 4. Hamkorlar
// ---------------------------------------------------------------------------

function PartnersTab({bind}) {
    return (
        <>
            <Section title="Bo'lim sarlavhasi" description="Bosh sahifadagi «Hamkorlarimiz» bo'limi.">
                <LangFields label="Sarlavha ustidagi kichik yozuv" {...bind("eyebrow")}/>
                <LangFields label="Sarlavha" {...bind("title")}/>
                <LangFields label="Qisqa izoh" {...bind("subtitle")}/>
            </Section>
            <Section title="Hamkor tashkilotlar">
                <ListEditor
                    items={bind("items").value}
                    onChange={bind("items").onChange}
                    addLabel="Hamkor qo'shish"
                    newItem={() => ({name: emptyI18n(), url: "", photo: null})}
                    itemTitle={(item) => item.name?.uz || "nomsiz"}
                    renderItem={(item, update) => (
                        <>
                            <MediaPicker
                                label="Logotip" value={item.photo}
                                onChange={(v) => update({...item, photo: v})}
                                emptyText="Saytdagi standart logotip"
                                hint="Yangi hamkor uchun logotip yuklang. Oq yoki shaffof fonli rasm yaxshi ko'rinadi."
                            />
                            <LangFields label="Tashkilot nomi" required value={item.name}
                                        onChange={(v) => update({...item, name: v})}/>
                            <TextField label="Sayti" icon={Link2} placeholder="https://..."
                                       value={item.url} onChange={(v) => update({...item, url: v})}/>
                        </>
                    )}
                />
            </Section>
            <Section title="Footerdagi kichik logotiplar"
                     description="Footerning «Muhim havolalar» ustuni ostidagi kvadrat logotiplar (Sustainability, SDG).">
                <ListEditor
                    items={bind("badges").value}
                    onChange={bind("badges").onChange}
                    addLabel="Logotip qo'shish"
                    newItem={() => ({name: "", url: "", photo: null})}
                    itemTitle={(item) => item.name || "nomsiz"}
                    renderItem={(item, update) => (
                        <>
                            <MediaPicker
                                value={item.photo} className="h-24"
                                onChange={(v) => update({...item, photo: v})}
                                emptyText="Saytdagi standart logotip"
                            />
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <TextField label="Nomi" placeholder="Masalan: SDG"
                                           value={item.name} onChange={(v) => update({...item, name: v})}/>
                                <TextField label="Havola" icon={Link2} placeholder="https://..."
                                           value={item.url} onChange={(v) => update({...item, url: v})}/>
                            </div>
                        </>
                    )}
                />
            </Section>
        </>
    );
}

// ---------------------------------------------------------------------------
// 5. Fotogalereya
// ---------------------------------------------------------------------------

function GalleryTab({bind}) {
    const {value: photos, onChange} = bind("photos");
    const [uploading, setUploading] = useState(0);

    const onPick = async (event) => {
        const files = [...(event.currentTarget.files || [])];
        event.currentTarget.value = "";
        if (!files.length) return;
        setUploading(files.length);
        const added = [];
        for (const file of files) {
            try {
                added.push(await UploadSiteSettingFileApi({file}));
            } catch (error) {
                toast.error(`${file.name}: ${error.message || "yuklanmadi"}`);
            }
            setUploading((n) => n - 1);
        }
        onChange((prev) => [...prev, ...added]);
    };

    const move = (from, to) => {
        const next = [...photos];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        onChange(next);
    };

    return (
        <Section
            title="Footer fotogalereyasi"
            description="Birinchi rasm kattaroq ko'rinadi. 6 ta rasm tavsiya etiladi. Hech narsa qo'shilmasa, saytdagi standart rasmlar ko'rinadi."
            action={
                <label className="btn-primary cursor-pointer !text-[13px] !text-white">
                    <Plus className="h-4 w-4"/> Rasm qo'shish
                    <input type="file" accept="image/*" multiple className="hidden" onChange={onPick}/>
                </label>
            }
        >
            {photos.length === 0 && !uploading && (
                <p className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
                    Hozircha saytdagi standart rasmlar ko'rinmoqda. Bir nechta rasmni birdaniga tanlash mumkin.
                </p>
            )}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {photos.map((photo, index) => (
                    <div key={photo + index} className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                        <div className="relative aspect-square bg-gray-100">
                            <img src={mediaUrl(photo)} alt="" className="h-full w-full object-cover"/>
                            <span className="absolute left-2 top-2 rounded bg-black/60 px-2 py-0.5 text-xs font-semibold text-white">
                                {index + 1}{index === 0 ? " · katta" : ""}
                            </span>
                        </div>
                        <div className="flex items-center justify-between px-2 py-1">
                            <div className="flex">
                                <IconButton label="Oldinga" disabled={index === 0} onClick={() => move(index, index - 1)}>
                                    <ArrowLeft className="h-4 w-4"/>
                                </IconButton>
                                <IconButton label="Keyinga" disabled={index === photos.length - 1} onClick={() => move(index, index + 1)}>
                                    <ArrowRight className="h-4 w-4"/>
                                </IconButton>
                            </div>
                            <IconButton label="O'chirish" danger onClick={() => onChange(photos.filter((_, i) => i !== index))}>
                                <Trash2 className="h-4 w-4"/>
                            </IconButton>
                        </div>
                    </div>
                ))}
                {Array.from({length: uploading}, (_, i) => (
                    <div key={`up-${i}`} className="flex aspect-square items-center justify-center rounded-lg border border-dashed border-gray-300">
                        <Loader2 className="h-6 w-6 animate-spin text-[var(--primary-color)]"/>
                    </div>
                ))}
            </div>
        </Section>
    );
}

// ---------------------------------------------------------------------------
// 6. Footer matnlari
// ---------------------------------------------------------------------------

// "Sifatli ta'lim — [porloq kelajak] poydevori" -> qavs ichidagisi rangli
function HighlightPreview({text}) {
    const parts = (text || "").split(/(\[[^\]]*\])/g);
    return (
        <div className="rounded-lg bg-[#06181d] px-4 py-3 text-lg font-bold text-white">
            {parts.map((part, i) =>
                part.startsWith("[") && part.endsWith("]")
                    ? <span key={i} className="text-[#5fd3c4]">{part.slice(1, -1)}</span>
                    : <span key={i}>{part}</span>
            )}
        </div>
    );
}

function FooterTab({bind}) {
    const cta = bind("cta_title");
    return (
        <>
            <Section title="Footer tepasidagi katta yozuv">
                <LangFields
                    label="Asosiy yozuv" {...cta}
                    hint="Rangli ajratib ko'rsatiladigan so'zlarni [kvadrat qavs] ichiga oling."
                />
                <div>
                    <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-gray-500">Ko'rinishi (o'zbekcha)</p>
                    <HighlightPreview text={cta.value?.uz}/>
                </div>
                <LangFields label="Ostidagi kichik yozuv" {...bind("cta_subtitle")}/>
            </Section>
            <Section title="Universitet nomi va mualliflik huquqi">
                <LangFields label="Universitet nomi" {...bind("university_name")}
                            hint="Footerdagi logotip yonida chiqadi."/>
                <LangFields label="Mualliflik huquqi yozuvi" multiline {...bind("copyright")}
                            hint="Boshiga «© joriy yil» avtomatik qo'shiladi."/>
            </Section>
        </>
    );
}

// ---------------------------------------------------------------------------
// 7. Video (virtual sayohat)
// ---------------------------------------------------------------------------

function TourTab({bind}) {
    return (
        <>
            <Section title="Video" description="Bosh sahifaning eng pastidagi «Virtual sayohat» bo'limi.">
                <MediaPicker
                    kind="video" {...bind("video")} className="h-32"
                    emptyText="Saytdagi standart dron videosi"
                    hint="MP4 yoki WEBM, 50 MB gacha."
                />
            </Section>
            <Section title="Matnlar">
                <LangFields label="Sarlavha ustidagi kichik yozuv" {...bind("eyebrow")}/>
                <LangFields label="Sarlavha" {...bind("title")}/>
                <LangFields label="Qisqa izoh" multiline {...bind("subtitle")}/>
                <LangFields label="Video ustidagi belgi" {...bind("badge")} hint="Video chap yuqori burchagidagi yozuv."/>
                <LangFields label="Video ichidagi katta yozuv" {...bind("university")}/>
                <LangFields label="Joylashuv" {...bind("location")}/>
            </Section>
        </>
    );
}

// ---------------------------------------------------------------------------
// Tablar ro'yxati (tartibi shu yerda)
// ---------------------------------------------------------------------------

export const SETTINGS_TABS = [
    {key: "statistics", label: "Raqamlar", icon: BarChart3, render: StatisticsTab,
        description: "Bosh sahifadagi «Universitet raqamlarda» bo'limi: kafedralar, o'qituvchilar, talabalar soni va h.k."},
    {key: "contacts", label: "Aloqa", icon: Contact, render: ContactsTab,
        description: "Telefon, email, manzil va ijtimoiy tarmoqlar havolalari."},
    {key: "links", label: "Havolalar", icon: Link2, render: LinksTab,
        description: "Sayt tepasidagi panel va footerdagi havolalar ro'yxati."},
    {key: "partners", label: "Hamkorlar", icon: Handshake, render: PartnersTab,
        description: "«Hamkorlarimiz» bo'limi va footerdagi kichik logotiplar."},
    {key: "gallery", label: "Fotogalereya", icon: Images, render: GalleryTab,
        description: "Footerdagi fotogalereya rasmlari."},
    {key: "footer", label: "Footer matnlari", icon: PanelBottom, render: FooterTab,
        description: "Footerdagi katta yozuv, universitet nomi va mualliflik huquqi matni."},
    {key: "tour", label: "Video", icon: Video, render: TourTab,
        description: "«Virtual sayohat» bo'limidagi video va matnlar."},
    // Fon rasmlari o'z API si bilan ishlaydi: har bir rasm darhol saqlanadi
    {key: "backgrounds", label: "Fon rasmlari", icon: Wallpaper, standalone: () => <SiteImages embedded/>,
        description: "Saytdagi fon rasmlari. Har bir rasm alohida saqlanadi."},
];
