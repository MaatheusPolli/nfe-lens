import { attr, child, children, text } from "./xml-reader";
import { readXml } from "./xml-reader";
import { detectRoot } from "./detect-root";
import type { NfeDocument } from "../domain/nfe";
import {
  fail,
  issue,
  ok,
  type NfeIssue,
  type NfeParseError,
  type NfeParseWarning,
  type Result,
} from "../domain/result";
import { validarChaveAcesso } from "../validators/chave-acesso";
import { validarTotais } from "../validators/totais";
import { mapIde } from "../mappers/ide.mapper";
import { mapPessoa } from "../mappers/pessoa.mapper";
import { mapItem } from "../mappers/item.mapper";
import { mapTotais } from "../mappers/totais.mapper";
import { mapTransporte } from "../mappers/transporte.mapper";
import { mapCobranca } from "../mappers/cobranca.mapper";
import { mapPagamentos } from "../mappers/pagamento.mapper";
import { mapProtocolo } from "../mappers/protocolo.mapper";
import { toText } from "../utils/number";

function bucket(errors: NfeParseError[], warnings: NfeParseWarning[], issues: NfeIssue[]): void {
  for (const i of issues) {
    if (i.level === "error") errors.push(i as NfeParseError);
    else warnings.push(i as NfeParseWarning);
  }
}

/** Faz o parse de um XML de NF-e (`NFe` pura ou `nfeProc`) para {@link NfeDocument}. */
export function parseNfe(xml: string): Result<NfeDocument> {
  const parsed = readXml(xml);
  if (!parsed) {
    return fail([issue("error", "XML_INVALIDO", "O arquivo não é um XML válido.") as NfeParseError]);
  }

  const root = detectRoot(parsed);
  if (!root) {
    return fail([
      issue("error", "RAIZ_NAO_RECONHECIDA", "Estrutura <NFe>/<nfeProc>/<infNFe> não encontrada.") as NfeParseError,
    ]);
  }

  const { infNFe, infProt } = root;
  const errors: NfeParseError[] = [];
  const warnings: NfeParseWarning[] = [];

  const chaveBruta = attr(infNFe, "Id");
  const chaveAcesso = (chaveBruta ?? "").replace(/^NFe/, "");
  bucket(errors, warnings, validarChaveAcesso(chaveAcesso));

  const versao = attr(infNFe, "versao") ?? "4.00";

  const [ide, ideIssues] = mapIde(child(infNFe, "ide"));
  bucket(errors, warnings, ideIssues);

  const emitente = mapPessoa(child(infNFe, "emit"));
  if (!emitente) errors.push(issue("error", "EMITENTE_INVALIDO", "Grupo <emit> ausente ou incompleto.") as NfeParseError);

  const destinatario = mapPessoa(child(infNFe, "dest"));

  const itens: NfeDocument["itens"] = [];
  const detNodes = children(infNFe, "det");
  if (detNodes.length === 0) {
    errors.push(issue("error", "SEM_ITENS", "Nota sem nenhum item <det>.") as NfeParseError);
  }
  detNodes.forEach((detNode, index) => {
    const [item, itemIssues] = mapItem(detNode, index);
    bucket(errors, warnings, itemIssues);
    if (item) itens.push(item);
  });

  const [totais, totaisIssues] = mapTotais(child(infNFe, "total"));
  bucket(errors, warnings, totaisIssues);

  if (errors.length > 0) {
    return fail(errors, warnings);
  }

  // A partir daqui, os campos obrigatórios foram validados.
  const doc: NfeDocument = {
    chaveAcesso,
    versao,
    ide: ide!,
    emitente: emitente!,
    destinatario,
    itens,
    totais: totais!,
    transporte: mapTransporte(child(infNFe, "transp")),
    cobranca: mapCobranca(child(infNFe, "cobr")),
    pagamentos: mapPagamentos(child(infNFe, "pag")),
    infoAdicional: toText(text(child(infNFe, "infAdic"), "infCpl")),
    protocolo: mapProtocolo(infProt),
    avisos: [],
  };

  const divergencias = validarTotais(itens, doc.totais);
  warnings.push(...(divergencias as NfeParseWarning[]));
  doc.avisos = warnings;

  return ok(doc, warnings);
}
