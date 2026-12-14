/** Origem da mercadoria — orig (0-8), tabela do Anexo do Convênio ICMS 38/13. */
export type Origem = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8";

/** CST do ICMS para contribuintes do regime normal. */
export type CstIcms =
  | "00"
  | "10"
  | "20"
  | "30"
  | "40"
  | "41"
  | "50"
  | "51"
  | "60"
  | "70"
  | "90";

/** CSOSN do ICMS para optantes do Simples Nacional. */
export type Csosn =
  | "101"
  | "102"
  | "103"
  | "201"
  | "202"
  | "203"
  | "300"
  | "400"
  | "500"
  | "900";

/** Modalidade de determinação da base de cálculo do ICMS (modBC). */
export type ModalidadeBc = "0" | "1" | "2" | "3";

/** Modalidade de determinação da base de cálculo do ICMS-ST (modBCST). */
export type ModalidadeBcSt = "0" | "1" | "2" | "3" | "4" | "5" | "6";

/** CST do PIS/COFINS. */
export type CstPisCofins =
  | "01"
  | "02"
  | "03"
  | "04"
  | "05"
  | "06"
  | "07"
  | "08"
  | "09"
  | "49"
  | "50"
  | "51"
  | "52"
  | "53"
  | "54"
  | "55"
  | "56"
  | "60"
  | "61"
  | "62"
  | "63"
  | "64"
  | "65"
  | "66"
  | "67"
  | "70"
  | "71"
  | "72"
  | "73"
  | "74"
  | "75"
  | "98"
  | "99";

/** CST do IPI. */
export type CstIpi =
  | "00"
  | "01"
  | "02"
  | "03"
  | "04"
  | "05"
  | "49"
  | "50"
  | "51"
  | "52"
  | "53"
  | "54"
  | "55"
  | "99";

/** Modalidade de frete (modFrete). */
export type ModalidadeFrete = "0" | "1" | "2" | "3" | "4" | "9";

/** Indicador de forma de pagamento (indPag), presente em versões < 4.0. */
export type IndicadorPagamento = "0" | "1" | "2";

/** Meio de pagamento (tPag). */
export type MeioPagamento =
  | "01"
  | "02"
  | "03"
  | "04"
  | "05"
  | "10"
  | "11"
  | "12"
  | "13"
  | "14"
  | "15"
  | "16"
  | "17"
  | "18"
  | "19"
  | "90"
  | "99";

/** Modelo do documento fiscal suportado. */
export type ModeloDocumento = "55" | "65";

/** Ambiente de emissão (tpAmb): 1 = produção, 2 = homologação. */
export type Ambiente = "1" | "2";

/** Finalidade de emissão (finNFe). */
export type FinalidadeEmissao = "1" | "2" | "3" | "4";

/** Indicador de presença do comprador (indPres). */
export type IndicadorPresenca = "0" | "1" | "2" | "3" | "4" | "5" | "9";
