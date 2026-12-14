import { text, type XmlNode } from "../parser/xml-reader";
import type { Identificacao } from "../domain/nfe";
import type {
  Ambiente,
  FinalidadeEmissao,
  IndicadorPresenca,
  ModeloDocumento,
} from "../domain/enums";
import { issue, type NfeIssue } from "../domain/result";
import { toInt, toText } from "../utils/number";

export function mapIde(node: XmlNode | undefined): [Identificacao | undefined, NfeIssue[]] {
  const issues: NfeIssue[] = [];
  if (!node) {
    issues.push(issue("error", "IDE_AUSENTE", "Grupo <ide> não encontrado no XML."));
    return [undefined, issues];
  }

  const numero = toInt(text(node, "nNF"));
  const serie = toInt(text(node, "serie"));
  const dataEmissao = text(node, "dhEmi") ?? text(node, "dEmi");
  const modelo = text(node, "mod");
  const ambiente = text(node, "tpAmb");
  const finalidade = text(node, "finNFe") ?? "1";
  const indicadorPresenca = text(node, "indPres") ?? "9";
  const codigoUf = text(node, "cUF");
  const tipoOperacao = text(node, "tpNF") ?? "1";
  const natureza = text(node, "natOp") ?? "";

  if (numero === undefined) issues.push(issue("error", "IDE_NUMERO_INVALIDO", "Campo <nNF> ausente ou inválido."));
  if (serie === undefined) issues.push(issue("error", "IDE_SERIE_INVALIDA", "Campo <serie> ausente ou inválido."));
  if (!dataEmissao) issues.push(issue("error", "IDE_DATA_EMISSAO_AUSENTE", "Campo <dhEmi>/<dEmi> ausente."));
  if (modelo !== "55" && modelo !== "65")
    issues.push(issue("error", "IDE_MODELO_NAO_SUPORTADO", `Modelo "${modelo ?? "?"}" não é 55 nem 65.`));
  if (ambiente !== "1" && ambiente !== "2")
    issues.push(issue("error", "IDE_AMBIENTE_INVALIDO", "Campo <tpAmb> ausente ou inválido."));
  if (!codigoUf) issues.push(issue("error", "IDE_UF_AUSENTE", "Campo <cUF> ausente."));
  if (tipoOperacao !== "0" && tipoOperacao !== "1")
    issues.push(issue("error", "IDE_TIPO_OPERACAO_INVALIDO", `Campo <tpNF> "${tipoOperacao}" inválido (esperado 0 ou 1).`));

  if (
    numero === undefined ||
    serie === undefined ||
    !dataEmissao ||
    (modelo !== "55" && modelo !== "65") ||
    (ambiente !== "1" && ambiente !== "2") ||
    !codigoUf ||
    (tipoOperacao !== "0" && tipoOperacao !== "1")
  ) {
    return [undefined, issues];
  }

  return [
    {
      numero,
      serie,
      dataEmissao,
      dataSaidaEntrada: toText(text(node, "dhSaiEnt") ?? text(node, "dSaiEnt")),
      natureza,
      modelo: modelo as ModeloDocumento,
      tipoOperacao,
      ambiente: ambiente as Ambiente,
      finalidade: finalidade as FinalidadeEmissao,
      indicadorPresenca: indicadorPresenca as IndicadorPresenca,
      codigoUf,
      codigoMunicipioFatoGerador: toText(text(node, "cMunFG")),
    },
    issues,
  ];
}
