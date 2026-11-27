const { badRequest } = require("./errors");

const TRUE_VALUES = new Set([true, "true", 1, "1"]);
const FALSE_VALUES = new Set([false, "false", 0, "0"]);

function isMissing(value) {
  return value === undefined || value === null || value === "";
}

// Só campos declarados chegam ao resultado: bloqueia atribuição em massa de colunas.
function parse(schema, input) {
  const source = input !== null && typeof input === "object" ? input : {};
  const output = {};

  for (const [field, rule] of Object.entries(schema)) {
    const label = rule.label ?? field;
    const invalid = rule.message ?? `Valor inválido para ${label}.`;
    const fail = (message) => {
      throw badRequest(message, { field });
    };

    let value = source[field];
    if (typeof value === "string" && rule.trim !== false) value = value.trim();

    if (isMissing(value)) {
      if (rule.required) fail(rule.requiredMessage ?? `Informe ${label}.`);
      if (rule.default !== undefined) output[field] = rule.default;
      continue;
    }

    switch (rule.type) {
      case "string":
        if (typeof value !== "string") fail(invalid);
        if (rule.minLength !== undefined && value.length < rule.minLength) fail(invalid);
        if (rule.maxLength !== undefined && value.length > rule.maxLength) fail(invalid);
        break;
      case "number":
      case "integer":
        value = typeof value === "boolean" ? Number.NaN : Number(value);
        if (!Number.isFinite(value)) fail(invalid);
        if (rule.type === "integer" && !Number.isInteger(value)) fail(invalid);
        if (rule.positive && value <= 0) fail(invalid);
        if (rule.min !== undefined && value < rule.min) fail(invalid);
        if (rule.max !== undefined && value > rule.max) fail(invalid);
        break;
      case "boolean":
        if (TRUE_VALUES.has(value)) value = true;
        else if (FALSE_VALUES.has(value)) value = false;
        else fail(invalid);
        break;
      default:
        throw new Error(`Tipo de validação desconhecido para "${field}": ${rule.type}`);
    }

    if (rule.oneOf && !rule.oneOf.includes(value)) fail(invalid);
    if (rule.check && !rule.check(value)) fail(invalid);
    output[field] = rule.transform ? rule.transform(value) : value;
  }

  return output;
}

module.exports = { parse };
