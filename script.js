document.getElementById("json-to-csv-convert").addEventListener("click", () => {
    const inputText = document.getElementById("source-input").value;
    const outputEl = document.getElementById("converted-output");

    try {
        const data = JSON.parse(inputText);
        const csv = jsonToCsv(data);
        outputEl.textContent = csv;
    } catch (err) {
        outputEl.textContent = "Geçersiz JSON ❌ \nDetail: " + err.message;
    }
});

document.getElementById("csv-to-json-convert").addEventListener("click", () => {
    const inputText = document.getElementById("source-input").value;
    const outputEl = document.getElementById("converted-output");

    try {
        const data = csvToJson(inputText);
        outputEl.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
        outputEl.textContent = "Geçersiz CSV ❌ \nDetail: " + err.message;
    }
});

// --- Yeni Buton İşlevleri ---

// 1. Dosya Yükleme
const uploadBtn = document.getElementById("upload-btn");
const fileInput = document.getElementById("file-upload");
const sourceInput = document.getElementById("source-input");

uploadBtn.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        sourceInput.value = e.target.result;
    };
    reader.readAsText(file);
});

// 2. Dosyaya Kaydet
document.getElementById("save-btn").addEventListener("click", () => {
    const content = document.getElementById("converted-output").textContent;
    if (!content || content.includes("❌")) return;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "converted_data.txt";
    a.click();
    URL.revokeObjectURL(url);
});

// 3. Temizle
document.getElementById("clear-btn").addEventListener("click", () => {
    document.getElementById("source-input").value = "";
    document.getElementById("converted-output").textContent = "";
    fileInput.value = "";
});

// 4. Kopyala
document.getElementById("copy-btn").addEventListener("click", () => {
    const content = document.getElementById("converted-output").textContent;
    if (!content) return;

    navigator.clipboard.writeText(content).then(() => {
        const copyBtnText = document.querySelector("#copy-btn span");
        const originalText = copyBtnText.textContent;
        copyBtnText.textContent = "Kopyalandı!";
        setTimeout(() => {
            copyBtnText.textContent = originalText;
        }, 2000);
    });
});

function jsonToCsv(data) {
    // tek obje gelirse array'e çevir
    const rows = Array.isArray(data) ? data : [data];

    // boşsa
    if (rows.length === 0) return "";

    // header: tüm key'lerin birleşimi (union)
    const headers = [];
    for (const row of rows) {
        if (row && typeof row === "object" && !Array.isArray(row)) {
            for (const key of Object.keys(row)) {
                if (!headers.includes(key)) headers.push(key);
            }
        }
    }

    // header satırı
    const lines = [];
    lines.push(headers.join(","));

    // data satırları
    for (const row of rows) {
        const line = headers.map(h => escapeCsvValue(row?.[h]));
        lines.push(line.join(","));
    }

    return lines.join("\r\n");
}

function csvToJson(csv) {
    if (!csv.trim()) throw new Error("CSV is empty");

    const lines = csv.split("\n").filter(line => line.trim() !== "");
    const headers = lines[0].split(",");
    const headerColumnCount = headers.length;

    const data = [];
    for (let i = 1; i < lines.length; i++) {
        const rowValues = lines[i].split(",");
        if (rowValues.length !== headerColumnCount) {
            throw new Error(`${i + 1}. satırda sütun sayısı uyumsuz! (Beklenen: ${headerColumnCount})`);
        }
        const obj = {};
        for (let j = 0; j < headerColumnCount; j++) {
            obj[headers[j]] = rowValues[j];
        }
        data.push(obj);
    }
    return data;
}

function escapeCsvValue(value) {
    if (value === null || value === undefined) return "";

    // nested obj/array gelirse stringe çevir
    if (typeof value === "object") value = JSON.stringify(value);

    const str = String(value);

    // içinde özel karakter varsa tırnakla sar + " karakterlerini çiftle
    if (str.includes('"') || str.includes(",") || str.includes("\n") || str.includes("\r")) {
        return `"${str.replaceAll('"', '""')}"`;
    }

    return str;
}