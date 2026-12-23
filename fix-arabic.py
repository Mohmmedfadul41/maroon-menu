from pathlib import Path

source = Path("src/App.tsx")
output = Path("src/App.tsx.repaired")

text = source.read_text(encoding="utf-8-sig")
fixed_lines = []
repaired = 0
failed = []

def repair_line(line):
    data = bytearray()

    for char in line:
        try:
            data.extend(char.encode("cp1252"))
        except UnicodeEncodeError:
            if ord(char) <= 255:
                data.append(ord(char))
            else:
                raise

    return data.decode("utf-8")

for number, line in enumerate(text.splitlines(keepends=True), 1):
    if any(mark in line for mark in ("Ø", "Ù", "Ã")):
        try:
            line = repair_line(line)
            repaired += 1
        except (UnicodeError, ValueError):
            failed.append(number)

    fixed_lines.append(line)

result = "".join(fixed_lines)

output.write_text(result, encoding="utf-8")

print("Lines repaired:", repaired)
print("Lines needing review:", failed)
print("\nPreview:")
for line in result.splitlines():
    if "arabic:" in line or "arabicDescription:" in line:
        print(line)
        if "arabicDescription:" in line:
            break

print("\nSaved to:", output)