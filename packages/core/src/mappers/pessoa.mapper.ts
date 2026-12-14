import { child, text, type XmlNode } from "../parser/xml-reader";
import type { Endereco, Pessoa } from "../domain/nfe";
import { toText } from "../utils/number";

function mapEndereco(node: XmlNode | undefined): Endereco | undefined {
  if (!node) return undefined;
  const logradouro = text(node, "xLgr");
  const bairro = text(node, "xBairro");
  const codigoMunicipio = text(node, "cMun");
  const municipio = text(node, "xMun");
  const uf = text(node, "UF");
  if (!logradouro || !bairro || !codigoMunicipio || !municipio || !uf) return undefined;

  return {
    logradouro,
    numero: text(node, "nro") ?? "S/N",
    complemento: toText(text(node, "xCpl")),
    bairro,
    codigoMunicipio,
    municipio,
    uf,
    cep: toText(text(node, "CEP")),
    codigoPais: toText(text(node, "cPais")),
    pais: toText(text(node, "xPais")),
    telefone: toText(text(node, "fone")),
  };
}

/** Mapeia `emit` ou `dest`/`retirada`/`entrega` para {@link Pessoa}. */
export function mapPessoa(node: XmlNode | undefined): Pessoa | undefined {
  if (!node) return undefined;

  const cnpj = toText(text(node, "CNPJ"));
  const cpf = toText(text(node, "CPF"));
  const documento = cnpj ?? cpf;
  const nome = text(node, "xNome") ?? text(node, "xFant");
  if (!documento || !nome) return undefined;

  return {
    documento,
    tipoDocumento: cnpj ? "CNPJ" : "CPF",
    nome,
    nomeFantasia: toText(text(node, "xFant")),
    inscricaoEstadual: toText(text(node, "IE")),
    endereco: mapEndereco(child(node, "enderEmit") ?? child(node, "enderDest")),
    email: toText(text(node, "email")),
  };
}
