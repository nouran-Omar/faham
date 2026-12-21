"""Generate the small, text-based lecture used by the sample upload button."""
from pathlib import Path
import textwrap

chapters = [
    ("Database Systems", "A database is an organized collection of related data."),
    ("Relations", "A relation contains tuples and attributes. Each tuple represents a record."),
    ("Primary Keys", "A primary key uniquely identifies a row in a table."),
    ("Candidate Keys", "A candidate key is a minimal superkey."),
    ("Foreign Keys", "A foreign key references a key in another relation."),
    ("Data Redundancy", "Repeated data can cause update, insertion and deletion anomalies."),
    ("Normalization", "Normalization organizes relations to reduce redundancy and update anomalies."),
    ("First Normal Form (1NF)", "Each attribute holds one value from its defined domain. Repeating groups are removed."),
    ("Atomic Values", "An atomic value is a single value in the defined domain of an attribute."),
    ("Repeating Groups", "Repeated values can be represented by separate rows or a related table."),
    ("Functional Dependencies", "A functional dependency X -> Y means that each value of X determines a value of Y."),
    ("Composite Keys", "A composite key contains more than one attribute."),
    ("Partial Dependencies", "A partial dependency occurs when a non-key attribute depends on part of a candidate key."),
    ("Third Normal Form (3NF)", "For every non-trivial functional dependency X -> A, X is a superkey or A is a prime attribute."),
    ("Second Normal Form (2NF)", "A relation is in 2NF when it is in 1NF and no non-key attribute depends on part of a candidate key."),
    ("Transitive Dependencies", "A transitive dependency can occur when a non-key attribute depends on another non-key attribute."),
    ("Boyce-Codd Normal Form", "For each non-trivial functional dependency X -> Y, X must be a superkey."),
    ("Decomposition", "Decomposition splits a relation into smaller relations."),
    ("Lossless Decomposition", "A lossless decomposition can reconstruct the original relation by joining the resulting relations."),
    ("Dependency Preservation", "A dependency-preserving decomposition allows dependencies to be checked without joining tables."),
    ("Relationships", "A foreign key connects records in related tables."),
    ("One-to-Many", "One parent record can be associated with many child records."),
    ("Many-to-Many", "A junction table can represent a many-to-many relationship."),
    ("Enrollment Example", "An enrollment table may use StudentID and CourseID as a composite key."),
    ("Update Anomaly", "An update anomaly occurs when the same fact must be changed in multiple rows."),
    ("Insertion Anomaly", "An insertion anomaly occurs when a fact cannot be added independently."),
    ("Deletion Anomaly", "A deletion anomaly occurs when removing a row also removes an unrelated fact."),
    ("Keys Review", "A candidate key is a minimal superkey."),
    ("Dependencies Review", "A functional dependency describes a constraint between attributes."),
    ("Normalization Review", "Normalization uses dependencies to guide the design of relations."),
    ("Practice Questions", "Identify candidate keys before checking the normal form."),
    ("Summary", "Review 1NF, 2NF and 3NF using small table examples."),
]


def escape(text):
    return text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def label(text, x, y, size=12, bold=False):
    font = "F2" if bold else "F1"
    return f"BT /{font} {size} Tf {x} {y} Td ({escape(text)}) Tj ET\n"


def build():
    objects = ["<< /Type /Catalog /Pages 2 0 R >>", "",
               "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
               "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"]
    refs = []
    for i, (title, body) in enumerate(chapters):
        page_id = 5 + i * 2
        refs.append(f"{page_id} 0 R")
        stream = "0.97 0.97 1 rg 0 730 612 62 re f\n0.2 0.23 0.96 rg\n"
        stream += label("DATABASE SYSTEMS  /  LECTURE 04", 42, 755, 12, True)
        stream += "0.08 0.09 0.15 rg\n" + label(title, 42, 680, 23, True)
        stream += "0.95 0.94 1 rg 40 523 532 105 re f\n0.08 0.09 0.15 rg\n"
        for j, line in enumerate(textwrap.wrap(body, width=72)):
            stream += label(line, 53, 599-j*19, 13)
        stream += label("Study notes", 42, 480, 15, True)
        stream += label("Identify keys and dependencies in a small table.", 42, 455, 12)
        stream += "0.88 0.88 0.94 RG 42 420 m 570 420 l S\n"
        stream += label(f"Fahem sample lecture  /  Page {i+1} of {len(chapters)}", 42, 35, 10)
        objects.append(f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents {page_id+1} 0 R >>")
        objects.append(f"<< /Length {len(stream.encode())} >>\nstream\n{stream}endstream")
    objects[1] = f"<< /Type /Pages /Kids [{' '.join(refs)}] /Count {len(refs)} >>"
    pdf = "%PDF-1.4\n"
    offsets = []
    for i, obj in enumerate(objects, 1):
        offsets.append(len(pdf.encode()))
        pdf += f"{i} 0 obj\n{obj}\nendobj\n"
    start = len(pdf.encode())
    pdf += f"xref\n0 {len(objects)+1}\n0000000000 65535 f \n"
    pdf += "".join(f"{offset:010d} 00000 n \n" for offset in offsets)
    pdf += f"trailer\n<< /Size {len(objects)+1} /Root 1 0 R >>\nstartxref\n{start}\n%%EOF"
    return pdf.encode()


if __name__ == "__main__":
    destination = Path(__file__).resolve().parents[1] / "public" / "sample-lecture.pdf"
    destination.write_bytes(build())
    print(f"Generated sample lecture PDF ({destination.stat().st_size} bytes).")
