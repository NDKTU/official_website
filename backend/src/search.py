from typing import Optional

from sqlalchemy import func, or_

# O'zbekcha apostrof turli belgilar bilan yoziladi (o' / o‘ / oʻ ...):
# qidiruvda hammasini oddiy ' deb solishtiramiz
_APOSTROPHES = "‘’ʻʼ`´"
_PLAIN = "'" * len(_APOSTROPHES)


def _normalize(text: str) -> str:
    return text.translate(str.maketrans(_APOSTROPHES, _PLAIN))


def _escape_like(text: str) -> str:
    return text.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_')


def search_condition(term: Optional[str], *columns):
    """Berilgan ustunlardan birortasida `term` uchrasa (katta-kichik harfga qaramay) True.

    term bo'sh bo'lsa None qaytadi: chaqiruvchi shart qo'shmaydi.
    """
    term = (term or '').strip()
    if not term:
        return None

    pattern = f'%{_escape_like(_normalize(term))}%'
    return or_(*(
        func.translate(col, _APOSTROPHES, _PLAIN).ilike(pattern, escape='\\')
        for col in columns
    ))


def apply_search(stmt, term: Optional[str], *columns):
    condition = search_condition(term, *columns)
    return stmt if condition is None else stmt.where(condition)
