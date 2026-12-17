export const MODEL_FIELDS = [
  "gender",
  "age",
  "region_code",
  "policy_sales_channel",
  "previously_insured",
  "annual_premium",
  "vintage",
  "driving_license",
  "vehicle_age",
  "vehicle_damage",
];

function parseRows(source, delimiter) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];
    if (char === '"' && quoted && next === '"') {
      value += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(value);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }
  if (quoted) throw new Error("O CSV tem aspas sem fechamento.");
  row.push(value);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  return rows;
}

export function parseCustomerCsv(source) {
  const cleanSource = source.replace(/^\uFEFF/, "");
  const firstLine = cleanSource.split(/\r?\n/, 1)[0] || "";
  const commaCount = (firstLine.match(/,/g) || []).length;
  const semicolonCount = (firstLine.match(/;/g) || []).length;
  const rows = parseRows(cleanSource, semicolonCount > commaCount ? ";" : ",");
  if (rows.length < 2) throw new Error("Inclua o cabeçalho e pelo menos um cliente.");

  const headers = rows[0].map((header) => header.trim());
  if (new Set(headers).size !== headers.length) {
    throw new Error("O arquivo contém nomes de coluna repetidos.");
  }
  const missing = MODEL_FIELDS.filter((field) => !headers.includes(field));
  if (missing.length) {
    throw new Error("Colunas obrigatórias ausentes: " + missing.join(", ") + ".");
  }

  const records = rows.slice(1).map((cells, index) => {
    if (cells.length !== headers.length) {
      throw new Error("A linha " + (index + 2) + " tem quantidade de campos diferente do cabeçalho.");
    }
    return headers.reduce((record, header, column) => {
      record[header] = cells[column].trim();
      return record;
    }, {});
  });
  if (records.length > 2000) {
    throw new Error("O arquivo excede o limite de 2.000 clientes.");
  }
  return records;
}
