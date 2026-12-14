import { child, text, type XmlNode } from "../parser/xml-reader";
import type { Icms } from "../domain/tributos";
import type { Origem } from "../domain/enums";
import { issue, type NfeIssue } from "../domain/result";
import { toDecimal } from "../utils/number";

function origem(node: XmlNode): Origem {
  return (text(node, "orig") as Origem | undefined) ?? "0";
}

/** Mapeia o grupo `<imposto><ICMS>` (um único filho: ICMS00, ICMS10, ICMSSN101...) para {@link Icms}. */
export function mapIcms(icmsNode: XmlNode | undefined, path: string): [Icms | undefined, NfeIssue[]] {
  const issues: NfeIssue[] = [];
  if (!icmsNode) {
    issues.push(issue("error", "ICMS_AUSENTE", "Grupo <ICMS> não encontrado.", path));
    return [undefined, issues];
  }

  const grupoKey = Object.keys(icmsNode).find((key) => key.startsWith("ICMS"));
  const node = grupoKey ? child(icmsNode, grupoKey) : undefined;
  if (!grupoKey || !node) {
    issues.push(issue("error", "ICMS_GRUPO_DESCONHECIDO", "Nenhum grupo ICMSxx/ICMSSNxxx reconhecido.", path));
    return [undefined, issues];
  }

  const csosn = text(node, "CSOSN");
  const cst = text(node, "CST");

  switch (grupoKey) {
    case "ICMS00":
      return [
        {
          grupo: "ICMS00",
          cst: "00",
          origem: origem(node),
          modBC: text(node, "modBC") as never,
          vBC: toDecimal(text(node, "vBC")),
          pICMS: toDecimal(text(node, "pICMS")),
          vICMS: toDecimal(text(node, "vICMS")),
        },
        issues,
      ];
    case "ICMS10":
      return [
        {
          grupo: "ICMS10",
          cst: "10",
          origem: origem(node),
          modBC: text(node, "modBC") as never,
          vBC: toDecimal(text(node, "vBC")),
          pICMS: toDecimal(text(node, "pICMS")),
          vICMS: toDecimal(text(node, "vICMS")),
          modBCST: text(node, "modBCST") as never,
          pMVAST: toDecimal(text(node, "pMVAST")),
          vBCST: toDecimal(text(node, "vBCST")),
          pICMSST: toDecimal(text(node, "pICMSST")),
          vICMSST: toDecimal(text(node, "vICMSST")),
        },
        issues,
      ];
    case "ICMS20":
      return [
        {
          grupo: "ICMS20",
          cst: "20",
          origem: origem(node),
          modBC: text(node, "modBC") as never,
          vBC: toDecimal(text(node, "vBC")),
          pRedBC: toDecimal(text(node, "pRedBC")),
          pICMS: toDecimal(text(node, "pICMS")),
          vICMS: toDecimal(text(node, "vICMS")),
        },
        issues,
      ];
    case "ICMS30":
      return [
        {
          grupo: "ICMS30",
          cst: "30",
          origem: origem(node),
          modBCST: text(node, "modBCST") as never,
          pMVAST: toDecimal(text(node, "pMVAST")),
          vBCST: toDecimal(text(node, "vBCST")),
          pICMSST: toDecimal(text(node, "pICMSST")),
          vICMSST: toDecimal(text(node, "vICMSST")),
        },
        issues,
      ];
    case "ICMS40":
      return [
        { grupo: "ICMS40", cst: (cst as "40" | "41" | "50") ?? "40", origem: origem(node) },
        issues,
      ];
    case "ICMS51":
      return [
        {
          grupo: "ICMS51",
          cst: "51",
          origem: origem(node),
          modBC: text(node, "modBC") as never,
          vBC: toDecimal(text(node, "vBC")),
          pICMS: toDecimal(text(node, "pICMS")),
          vICMS: toDecimal(text(node, "vICMS")),
          pDif: toDecimal(text(node, "pDif")),
          vICMSDif: toDecimal(text(node, "vICMSDif")),
        },
        issues,
      ];
    case "ICMS60":
      return [
        {
          grupo: "ICMS60",
          cst: "60",
          origem: origem(node),
          vBCSTRet: toDecimal(text(node, "vBCSTRet")),
          vICMSSTRet: toDecimal(text(node, "vICMSSTRet")),
        },
        issues,
      ];
    case "ICMS70":
      return [
        {
          grupo: "ICMS70",
          cst: "70",
          origem: origem(node),
          modBC: text(node, "modBC") as never,
          vBC: toDecimal(text(node, "vBC")),
          pRedBC: toDecimal(text(node, "pRedBC")),
          pICMS: toDecimal(text(node, "pICMS")),
          vICMS: toDecimal(text(node, "vICMS")),
          modBCST: text(node, "modBCST") as never,
          pMVAST: toDecimal(text(node, "pMVAST")),
          vBCST: toDecimal(text(node, "vBCST")),
          pICMSST: toDecimal(text(node, "pICMSST")),
          vICMSST: toDecimal(text(node, "vICMSST")),
        },
        issues,
      ];
    case "ICMS90":
      return [
        {
          grupo: "ICMS90",
          cst: "90",
          origem: origem(node),
          modBC: text(node, "modBC") as never,
          vBC: toDecimal(text(node, "vBC")),
          pRedBC: toDecimal(text(node, "pRedBC")),
          pICMS: toDecimal(text(node, "pICMS")),
          vICMS: toDecimal(text(node, "vICMS")),
          modBCST: text(node, "modBCST") as never,
          pMVAST: toDecimal(text(node, "pMVAST")),
          vBCST: toDecimal(text(node, "vBCST")),
          pICMSST: toDecimal(text(node, "pICMSST")),
          vICMSST: toDecimal(text(node, "vICMSST")),
        },
        issues,
      ];
    case "ICMSSN101":
      return [
        {
          grupo: "ICMSSN101",
          csosn: "101",
          origem: origem(node),
          pCredSN: toDecimal(text(node, "pCredSN")),
          vCredICMSSN: toDecimal(text(node, "vCredICMSSN")),
        },
        issues,
      ];
    case "ICMSSN102":
      return [
        {
          grupo: "ICMSSN102",
          csosn: (csosn as "102" | "103" | "300" | "400") ?? "102",
          origem: origem(node),
        },
        issues,
      ];
    case "ICMSSN201":
      return [
        {
          grupo: "ICMSSN201",
          csosn: "201",
          origem: origem(node),
          modBCST: text(node, "modBCST") as never,
          pMVAST: toDecimal(text(node, "pMVAST")),
          vBCST: toDecimal(text(node, "vBCST")),
          pICMSST: toDecimal(text(node, "pICMSST")),
          vICMSST: toDecimal(text(node, "vICMSST")),
          pCredSN: toDecimal(text(node, "pCredSN")),
          vCredICMSSN: toDecimal(text(node, "vCredICMSSN")),
        },
        issues,
      ];
    case "ICMSSN202":
      return [
        {
          grupo: "ICMSSN202",
          csosn: (csosn as "202" | "203") ?? "202",
          origem: origem(node),
          modBCST: text(node, "modBCST") as never,
          pMVAST: toDecimal(text(node, "pMVAST")),
          vBCST: toDecimal(text(node, "vBCST")),
          pICMSST: toDecimal(text(node, "pICMSST")),
          vICMSST: toDecimal(text(node, "vICMSST")),
        },
        issues,
      ];
    case "ICMSSN500":
      return [
        {
          grupo: "ICMSSN500",
          csosn: "500",
          origem: origem(node),
          vBCSTRet: toDecimal(text(node, "vBCSTRet")),
          vICMSSTRet: toDecimal(text(node, "vICMSSTRet")),
        },
        issues,
      ];
    case "ICMSSN900":
      return [
        {
          grupo: "ICMSSN900",
          csosn: "900",
          origem: origem(node),
          modBC: text(node, "modBC") as never,
          vBC: toDecimal(text(node, "vBC")),
          pICMS: toDecimal(text(node, "pICMS")),
          vICMS: toDecimal(text(node, "vICMS")),
          modBCST: text(node, "modBCST") as never,
          pMVAST: toDecimal(text(node, "pMVAST")),
          vBCST: toDecimal(text(node, "vBCST")),
          pICMSST: toDecimal(text(node, "pICMSST")),
          vICMSST: toDecimal(text(node, "vICMSST")),
        },
        issues,
      ];
    default:
      issues.push(issue("error", "ICMS_GRUPO_NAO_SUPORTADO", `Grupo "${grupoKey}" não é suportado.`, path));
      return [undefined, issues];
  }
}
