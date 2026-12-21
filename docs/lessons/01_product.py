"""المرحلة الأولى: مثال صغير يربط نص المحاضرة برقم الصفحة."""

from dataclasses import dataclass


@dataclass
class Page:
    number: int
    text: str


pages = [
    Page(number=1, text="1NF بتطلب قيمة واحدة في كل خلية حسب مجال العمود."),
    Page(number=2, text="3NF بتقيّد الاعتماد الوظيفي لتقليل التكرار."),
]


def find_page(keyword: str) -> Page | None:
    keyword = keyword.strip().casefold()
    if not keyword:
        return None
    for page in pages:
        if keyword in page.text.casefold():
            return page
    return None


if __name__ == "__main__":
    result = find_page("3NF")
    if result:
        print(f"صفحة {result.number}: {result.text}")
    else:
        print("ملقتش معلومة مناسبة في المحاضرة.")
