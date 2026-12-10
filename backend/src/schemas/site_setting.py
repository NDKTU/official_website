from typing import List, Literal, Optional

from pydantic import BaseModel, Field, field_validator


# ---------------------------------------------------------------------------
# Umumiy qismlar
# ---------------------------------------------------------------------------

class I18n(BaseModel):
    """Bitta matnning 3 tildagi ko'rinishi."""
    uz: str = ''
    ru: str = ''
    en: str = ''

    @field_validator('uz', 'ru', 'en', mode='before')
    @classmethod
    def _strip(cls, value):
        return (value or '').strip()


class RequiredI18n(I18n):
    """Kamida o'zbekcha varianti to'ldirilishi shart bo'lgan matn."""

    @field_validator('uz')
    @classmethod
    def _uz_required(cls, value):
        if not value:
            raise ValueError("O'zbekcha matn to'ldirilishi shart")
        return value


def _clean(value):
    return (value or '').strip()


class LinkItem(BaseModel):
    label: RequiredI18n
    url: str

    @field_validator('url', mode='before')
    @classmethod
    def _url(cls, value):
        value = _clean(value)
        if not value:
            raise ValueError("Havola to'ldirilishi shart")
        return value


# ---------------------------------------------------------------------------
# 1. Universitet raqamlarda
# ---------------------------------------------------------------------------

STAT_ICONS = ('building', 'teacher', 'graduate', 'users', 'book', 'flask', 'globe', 'award', 'briefcase', 'library')


class StatItem(BaseModel):
    number: int = Field(ge=0)
    suffix: str = ''
    icon: Literal[STAT_ICONS] = 'building'
    label: RequiredI18n

    @field_validator('suffix', mode='before')
    @classmethod
    def _suffix(cls, value):
        return _clean(value)[:3]


class StatisticsSection(BaseModel):
    eyebrow: I18n
    title: I18n
    items: List[StatItem]


# ---------------------------------------------------------------------------
# 2. Aloqa va ijtimoiy tarmoqlar
# ---------------------------------------------------------------------------

class ContactsSection(BaseModel):
    address: I18n
    map_url: str = ''
    phone: str = ''
    email: str = ''
    telegram: str = ''
    instagram: str = ''
    facebook: str = ''
    youtube: str = ''

    @field_validator('map_url', 'phone', 'email', 'telegram', 'instagram', 'facebook', 'youtube', mode='before')
    @classmethod
    def _strip(cls, value):
        return _clean(value)


# ---------------------------------------------------------------------------
# 3. Havolalar
# ---------------------------------------------------------------------------

class LinksSection(BaseModel):
    header_links: List[LinkItem]          # sayt tepasidagi ingichka paneldagi havolalar
    footer_quick_links: List[LinkItem]    # footer: "Tezkor havolalar"
    footer_important_links: List[LinkItem]  # footer: "Muhim havolalar"


# ---------------------------------------------------------------------------
# 4. Hamkorlar
# ---------------------------------------------------------------------------

class PartnerItem(BaseModel):
    name: RequiredI18n
    url: str = ''
    photo: Optional[str] = None  # bo'sh bo'lsa saytdagi standart logotip

    @field_validator('url', mode='before')
    @classmethod
    def _url(cls, value):
        return _clean(value)


class BadgeItem(BaseModel):
    name: str = ''
    url: str = ''
    photo: Optional[str] = None

    @field_validator('name', 'url', mode='before')
    @classmethod
    def _strip(cls, value):
        return _clean(value)


class PartnersSection(BaseModel):
    eyebrow: I18n
    title: I18n
    subtitle: I18n
    items: List[PartnerItem]
    badges: List[BadgeItem]  # footerdagi kichik logotiplar (Sustainability, SDG)


# ---------------------------------------------------------------------------
# 5. Fotogalereya (footer)
# ---------------------------------------------------------------------------

class GallerySection(BaseModel):
    photos: List[str]  # bo'sh bo'lsa saytdagi standart rasmlar


# ---------------------------------------------------------------------------
# 6. Footer matnlari
# ---------------------------------------------------------------------------

class FooterSection(BaseModel):
    # [kvadrat qavs] ichidagi so'zlar saytda rangli ajratib ko'rsatiladi
    cta_title: I18n
    cta_subtitle: I18n
    university_name: I18n
    copyright: I18n


# ---------------------------------------------------------------------------
# 7. Video (virtual sayohat)
# ---------------------------------------------------------------------------

class TourSection(BaseModel):
    eyebrow: I18n
    title: I18n
    subtitle: I18n
    badge: I18n
    university: I18n
    location: I18n
    video: Optional[str] = None  # bo'sh bo'lsa saytdagi standart dron videosi


# Bo'lim kaliti -> (pydantic sxema, admin paneldagi nomi)
SITE_SETTING_SECTIONS = {
    'statistics': (StatisticsSection, "Universitet raqamlarda"),
    'contacts': (ContactsSection, "Aloqa va ijtimoiy tarmoqlar"),
    'links': (LinksSection, "Havolalar"),
    'partners': (PartnersSection, "Hamkorlar"),
    'gallery': (GallerySection, "Fotogalereya"),
    'footer': (FooterSection, "Footer matnlari"),
    'tour': (TourSection, "Video (virtual sayohat)"),
}


# ---------------------------------------------------------------------------
# Standart qiymatlar: hozir saytda qattiq yozilgan ma'lumotlar.
# Admin biror bo'limni saqlamaguncha shu qiymatlar qaytariladi.
# ---------------------------------------------------------------------------

def _t(uz, ru, en):
    return {'uz': uz, 'ru': ru, 'en': en}


def _link(uz, ru, en, url):
    return {'label': _t(uz, ru, en), 'url': url}


SITE_SETTING_DEFAULTS = {
    'statistics': {
        'eyebrow': _t("Raqamlarda", "В цифрах", "In numbers"),
        'title': _t("Universitet raqamlarda", "Университет в цифрах", "University in numbers"),
        'items': [
            {'number': 20, 'suffix': '', 'icon': 'building',
             'label': _t("Kafedralar", "Кафедры", "Departments")},
            {'number': 350, 'suffix': '', 'icon': 'teacher',
             'label': _t("Professor-o'qituvchilar", "Профессора и преподаватели", "Professors and lecturers")},
            {'number': 330, 'suffix': '', 'icon': 'graduate',
             'label': _t("Magistr va doktorantlar", "Магистранты и докторанты", "Master's and doctoral students")},
            {'number': 11500, 'suffix': '+', 'icon': 'users',
             'label': _t("Talabalar", "Студенты", "Students")},
        ],
    },
    'contacts': {
        'address': _t("Navoiy sh., G'alabashoh ko'chasi", "г. Навои, ул. Галабашох", "Galabashoh street, Navoi city"),
        'map_url': "https://www.google.com/maps/search/?api=1&query=Navoiy+davlat+konchilik+va+texnologiyalar+universiteti",
        'phone': "+998 (79) 223-53-62",
        'email': "info@nsumt.uz",
        'telegram': "https://t.me/ndktu_rasmiy",
        'instagram': "https://www.instagram.com/ndktu_rasmiy/",
        'facebook': "https://www.facebook.com/people/Navoiy-davlat-konchilik-va-texnologiyalar-universiteti/100084499322553/",
        'youtube': "https://www.youtube.com/@navdktu4642",
    },
    'links': {
        'header_links': [
            _link("LMS", "LMS", "LMS", "https://lms.nsumt.uz"),
            _link("O'quv jarayoni", "Учебный процесс", "Educational process", "https://epmos.nsumt.uz"),
            _link("HEMIS", "HEMIS", "HEMIS", "https://hemis.ndki.uz/"),
            _link("Student HEMIS", "Student HEMIS", "Student HEMIS", "https://student.ndki.uz/"),
        ],
        'footer_quick_links': [
            _link("Hemis o'qituvchi", "HEMIS для преподавателей", "HEMIS for teachers", "https://hemis.ndki.uz/dashboard/login"),
            _link("Hemis talaba", "HEMIS для студентов", "HEMIS for students", "https://student.ndki.uz/dashboard/login"),
            _link("Grantga ariza yuborish", "Подать заявку на грант", "Apply for a grant", "https://grant.nsumt.uz/"),
            _link("Raqamli kutubxona", "Цифровая библиотека", "Digital library", "http://akbt.nsumt.uz/uz"),
            _link("Lokal elektron kutubxona", "Локальная электронная библиотека", "Local e-library", "http://kitob.ngmk.uz"),
        ],
        'footer_important_links': [
            _link("Biz haqimizda", "О нас", "About us", "#"),
            _link("Bo'sh ish o'rinlari", "Вакансии", "Vacancies", "#"),
            _link("Onlayn ariza berish", "Онлайн-заявка", "Apply online", "https://nsumt.uz/apply"),
        ],
    },
    'partners': {
        'eyebrow': _t("Hamkorlik", "Сотрудничество", "Partnership"),
        'title': _t("Hamkorlarimiz", "Наши партнёры", "Our partners"),
        'subtitle': _t("Biz yetakchi tashkilotlar bilan hamkorlik qilamiz",
                       "Мы сотрудничаем с ведущими организациями",
                       "We work with leading organizations"),
        'items': [
            {'name': _t("Navoiy kon-metallurgiya kombinati", "Навоийский горно-металлургический комбинат",
                        "Navoi Mining and Metallurgical Company"),
             'url': "https://www.ngmk.uz/uz/", 'photo': None},
            {'name': _t("Oliy ta'lim, fan va innovatsiyalar vazirligi",
                        "Министерство высшего образования, науки и инноваций",
                        "Ministry of Higher Education, Science and Innovation"),
             'url': "https://gov.uz/oz/edu", 'photo': None},
            {'name': _t("Tog'-kon sanoati va geologiya vazirligi",
                        "Министерство горнодобывающей промышленности и геологии",
                        "Ministry of Mining Industry and Geology"),
             'url': "https://gov.uz/oz/mingeo", 'photo': None},
            {'name': _t("Yagona interaktiv davlat xizmatlari portali",
                        "Единый портал интерактивных государственных услуг",
                        "Single Portal of Interactive Public Services"),
             'url': "https://my.gov.uz/uz", 'photo': None},
        ],
        'badges': [
            {'name': "Sustainability", 'url': "https://sustainability.nsumt.uz/", 'photo': None},
            {'name': "SDG", 'url': "https://sdg.nsumt.uz/", 'photo': None},
        ],
    },
    'gallery': {
        'photos': [],
    },
    'footer': {
        'cta_title': _t("Sifatli ta'lim — [porloq kelajak] poydevori",
                        "Качественное образование — основа [светлого будущего]",
                        "Quality education is the foundation of a [bright future]"),
        'cta_subtitle': _t("Biz bilan yuksak marralarni zabt eting.",
                           "Покоряйте новые вершины вместе с нами.",
                           "Reach new heights with us."),
        'university_name': _t("Navoiy davlat konchilik va texnologiyalar universiteti",
                              "Навоийский государственный горно-технологический университет",
                              "Navoi State University of Mining and Technologies"),
        'copyright': _t("Navoiy davlat konchilik va texnologiyalar universiteti. Barcha huquqlar himoyalangan.",
                        "Навоийский государственный горно-технологический университет. Все права защищены.",
                        "Navoi State University of Mining and Technologies. All rights reserved."),
    },
    'tour': {
        'eyebrow': _t("Virtual sayohat", "Виртуальный тур", "Virtual tour"),
        'title': _t("Universitetimiz bo'ylab sayohat", "Прогулка по университету", "A tour of our university"),
        'subtitle': _t("Zamonaviy kampus, yashil xiyobonlar va muhtasham binolarni qush parvozi balandligidan tomosha qiling",
                       "Современный кампус, зелёные аллеи и величественные здания — с высоты птичьего полёта",
                       "See the modern campus, green alleys and grand buildings from a bird's-eye view"),
        'badge': _t("Dron tasviri", "Съёмка с дрона", "Drone footage"),
        'university': _t("Navoiy davlat konchilik va texnologiyalar universiteti",
                         "Навоийский государственный горно-технологический университет",
                         "Navoi State University of Mining and Technologies"),
        'location': _t("Navoiy shahri, O'zbekiston", "город Навои, Узбекистан", "Navoi city, Uzbekistan"),
        'video': None,
    },
}
