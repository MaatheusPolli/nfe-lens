import type {
  Ambiente,
  FinalidadeEmissao,
  IndicadorPagamento,
  IndicadorPresenca,
  MeioPagamento,
  ModalidadeFrete,
  ModeloDocumento,
} from "./enums";
import type { Icms, Ipi, PisCofins } from "./tributos";
import type { NfeParseWarning } from "./result";

export interface Endereco {
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  codigoMunicipio: string;
  municipio: string;
  uf: string;
  cep?: string;
  codigoPais?: string;
  pais?: string;
  telefone?: string;
}

export interface Pessoa {
  /** CNPJ ou CPF, apenas dígitos. */
  documento: string;
  tipoDocumento: "CNPJ" | "CPF";
  nome: string;
  nomeFantasia?: string;
  inscricaoEstadual?: string;
  endereco?: Endereco;
  email?: string;
}

export interface Identificacao {
  numero: number;
  serie: number;
  dataEmissao: string;
  dataSaidaEntrada?: string;
  natureza: string;
  modelo: ModeloDocumento;
  tipoOperacao: "0" | "1";
  ambiente: Ambiente;
  finalidade: FinalidadeEmissao;
  indicadorPresenca: IndicadorPresenca;
  codigoUf: string;
  codigoMunicipioFatoGerador?: string;
}

export interface Produto {
  /** cProd — código do produto/serviço no sistema do emitente. */
  codigo: string;
  /** cEAN — código de barras GTIN, "SEM GTIN" quando ausente. */
  ean?: string;
  /** xProd — descrição do produto/serviço. */
  descricao: string;
  /** NCM — Nomenclatura Comum do Mercosul. */
  ncm: string;
  /** CFOP — Código Fiscal de Operações e Prestações. */
  cfop: string;
  /** uCom — unidade comercial. */
  unidadeComercial: string;
  /** qCom — quantidade comercial. */
  quantidadeComercial: number;
  /** vUnCom — valor unitário de comercialização. */
  valorUnitarioComercial: number;
  /** vProd — valor bruto do produto/serviço. */
  valorProduto: number;
  /** vDesc — valor do desconto. */
  valorDesconto?: number;
  /** vFrete — valor do frete atribuído ao item. */
  valorFrete?: number;
  /** vOutro — outras despesas acessórias do item. */
  valorOutrasDespesas?: number;
}

export interface Item {
  numero: number;
  produto: Produto;
  icms: Icms;
  ipi?: Ipi;
  pis: PisCofins;
  cofins: PisCofins;
  /** vTotTrib — valor aproximado dos tributos (Lei 12.741/2012), quando informado. */
  valorTotalTributos?: number;
}

export interface Totais {
  /** vBC — base de cálculo do ICMS somada. */
  baseCalculoIcms: number;
  /** vICMS — total do ICMS. */
  valorIcms: number;
  /** vICMSDeson — total do ICMS desonerado. */
  valorIcmsDesonerado?: number;
  /** vBCST — base de cálculo do ICMS ST somada. */
  baseCalculoIcmsSt?: number;
  /** vST — total do ICMS ST. */
  valorIcmsSt?: number;
  /** vProd — total dos produtos/serviços. */
  valorProdutos: number;
  /** vFrete — total do frete. */
  valorFrete?: number;
  /** vSeg — total do seguro. */
  valorSeguro?: number;
  /** vDesc — total do desconto. */
  valorDesconto?: number;
  /** vII — total do imposto de importação. */
  valorImpostoImportacao?: number;
  /** vIPI — total do IPI. */
  valorIpi?: number;
  /** vPIS — total do PIS. */
  valorPis?: number;
  /** vCOFINS — total do COFINS. */
  valorCofins?: number;
  /** vOutro — outras despesas acessórias. */
  valorOutrasDespesas?: number;
  /** vNF — valor total da nota fiscal. */
  valorNotaFiscal: number;
  /** vTotTrib — total aproximado de tributos. */
  valorTotalTributos?: number;
}

export interface Volume {
  quantidade?: number;
  especie?: string;
  marca?: string;
  numeracao?: string;
  pesoLiquido?: number;
  pesoBruto?: number;
}

export interface Transporte {
  modalidadeFrete: ModalidadeFrete;
  transportador?: Pessoa;
  volumes?: Volume[];
}

export interface Duplicata {
  numero: string;
  dataVencimento: string;
  valor: number;
}

export interface Cobranca {
  numeroFatura?: string;
  valorOriginal?: number;
  valorDesconto?: number;
  valorLiquido?: number;
  duplicatas: Duplicata[];
}

export interface Pagamento {
  meio: MeioPagamento;
  indicador?: IndicadorPagamento;
  valor: number;
  /** Presente apenas em pagamentos com cartão (tPag 03/04). */
  cartao?: {
    bandeira?: string;
    autorizacao?: string;
  };
}

export interface Protocolo {
  numero: string;
  dataAutorizacao: string;
  status: string;
  motivo: string;
  ambiente: Ambiente;
  digestValue?: string;
}

export interface NfeDocument {
  chaveAcesso: string;
  versao: string;
  ide: Identificacao;
  emitente: Pessoa;
  destinatario?: Pessoa;
  itens: Item[];
  totais: Totais;
  transporte?: Transporte;
  cobranca?: Cobranca;
  pagamentos: Pagamento[];
  infoAdicional?: string;
  protocolo?: Protocolo;
  avisos: NfeParseWarning[];
}
