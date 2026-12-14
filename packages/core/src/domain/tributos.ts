import type {
  CstIcms,
  CstIpi,
  CstPisCofins,
  Csosn,
  ModalidadeBc,
  ModalidadeBcSt,
  Origem,
} from "./enums";

/** Campos comuns ao ICMS normal (CST 00, 10, 20, 51, 70, 90). */
interface IcmsBase {
  origem: Origem;
  modBC?: ModalidadeBc;
  /** vBC — base de cálculo do ICMS. */
  vBC?: number;
  /** pICMS — alíquota do ICMS. */
  pICMS?: number;
  /** vICMS — valor do ICMS. */
  vICMS?: number;
}

/** Campos de ICMS-ST, presentes nos grupos com substituição tributária. */
interface IcmsStFields {
  modBCST?: ModalidadeBcSt;
  /** pMVAST — percentual de margem de valor agregado do ICMS ST. */
  pMVAST?: number;
  /** vBCST — base de cálculo do ICMS ST. */
  vBCST?: number;
  /** pICMSST — alíquota do ICMS ST. */
  pICMSST?: number;
  /** vICMSST — valor do ICMS ST. */
  vICMSST?: number;
}

export type IcmsNormal =
  | ({ grupo: "ICMS00"; cst: "00" } & IcmsBase)
  | ({ grupo: "ICMS10"; cst: "10" } & IcmsBase & IcmsStFields)
  | ({ grupo: "ICMS20"; cst: "20" } & IcmsBase & { pRedBC?: number })
  | ({ grupo: "ICMS30"; cst: "30"; origem: Origem } & IcmsStFields)
  | ({ grupo: "ICMS40"; cst: "40" | "41" | "50"; origem: Origem })
  | ({ grupo: "ICMS51"; cst: "51" } & IcmsBase & { pDif?: number; vICMSDif?: number })
  | ({ grupo: "ICMS60"; cst: "60"; origem: Origem } & {
      vBCSTRet?: number;
      vICMSSTRet?: number;
    })
  | ({ grupo: "ICMS70"; cst: "70" } & IcmsBase & IcmsStFields & { pRedBC?: number })
  | ({ grupo: "ICMS90"; cst: "90" } & IcmsBase & IcmsStFields & { pRedBC?: number });

export type IcmsSimplesNacional =
  | { grupo: "ICMSSN101"; csosn: "101"; origem: Origem; pCredSN?: number; vCredICMSSN?: number }
  | ({ grupo: "ICMSSN102"; csosn: "102" | "103" | "300" | "400"; origem: Origem })
  | ({ grupo: "ICMSSN201"; csosn: "201"; origem: Origem } & IcmsStFields & {
        pCredSN?: number;
        vCredICMSSN?: number;
      })
  | ({ grupo: "ICMSSN202"; csosn: "202" | "203"; origem: Origem } & IcmsStFields)
  | ({ grupo: "ICMSSN500"; csosn: "500"; origem: Origem } & {
      vBCSTRet?: number;
      vICMSSTRet?: number;
    })
  | ({ grupo: "ICMSSN900"; csosn: "900"; origem: Origem } & IcmsBase & IcmsStFields);

/** União discriminada de todos os grupos de ICMS suportados. */
export type Icms = IcmsNormal | IcmsSimplesNacional;

export function isIcmsNormal(icms: Icms): icms is IcmsNormal {
  return "cst" in icms;
}

export function isIcmsSimplesNacional(icms: Icms): icms is IcmsSimplesNacional {
  return "csosn" in icms;
}

/** IPI — tributado (50) ou não tributado/isento/outros (demais CST). */
export type Ipi =
  | {
      grupo: "IPITrib";
      cst: "00" | "49" | "50" | "99";
      /** vBC — base de cálculo do IPI. */
      vBC?: number;
      /** pIPI — alíquota do IPI. */
      pIPI?: number;
      /** vIPI — valor do IPI. */
      vIPI?: number;
    }
  | {
      grupo: "IPINT";
      cst: "01" | "02" | "03" | "04" | "05" | "51" | "52" | "53" | "54" | "55";
    };

export function isCstIpi(value: string): value is CstIpi {
  return [
    "00",
    "01",
    "02",
    "03",
    "04",
    "05",
    "49",
    "50",
    "51",
    "52",
    "53",
    "54",
    "55",
    "99",
  ].includes(value);
}

interface PisCofinsAliquota {
  /** vBC — base de cálculo. */
  vBC?: number;
  /** pPIS/pCOFINS — alíquota percentual. */
  pAliq?: number;
  /** vPIS/vCOFINS — valor do tributo. */
  vTributo?: number;
}

interface PisCofinsQuantidade {
  /** qBCProd — quantidade vendida usada como base. */
  qBCProd?: number;
  /** vAliqProd — alíquota em valor (R$) por unidade. */
  vAliqProd?: number;
  vTributo?: number;
}

/** PIS ou COFINS — mesma estrutura de CST para ambos os tributos. */
export type PisCofins =
  | ({ grupo: "Aliquota"; cst: CstPisCofins } & PisCofinsAliquota)
  | ({ grupo: "Quantidade"; cst: CstPisCofins } & PisCofinsQuantidade)
  | { grupo: "NaoTributado"; cst: CstPisCofins }
  | { grupo: "OutrasOperacoes"; cst: CstPisCofins };

export function isCsosn(value: string): value is Csosn {
  return [
    "101",
    "102",
    "103",
    "201",
    "202",
    "203",
    "300",
    "400",
    "500",
    "900",
  ].includes(value);
}

export function isCstIcms(value: string): value is CstIcms {
  return ["00", "10", "20", "30", "40", "41", "50", "51", "60", "70", "90"].includes(value);
}
