import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { Document, Page, StyleSheet, Text, View, renderToBuffer } from '@react-pdf/renderer';

const colors = {
  brand: '#dc2626',
  brandDark: '#991b1b',
  brandSoft: '#fee2e2',
  ink: '#0f172a',
  muted: '#475569',
  line: '#e2e8f0',
  panel: '#f8fafc',
  white: '#ffffff',
  success: '#065f46',
  successSoft: '#d1fae5',
  dark: '#111827',
  darkSoft: '#1f2937',
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 28,
    paddingHorizontal: 30,
    backgroundColor: colors.white,
    color: colors.ink,
    fontFamily: 'Helvetica',
    fontSize: 10.5,
    lineHeight: 1.45,
  },
  hero: {
    marginBottom: 16,
    padding: 18,
    borderRadius: 16,
    backgroundColor: colors.dark,
  },
  heroPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#7f1d1d',
    marginBottom: 10,
  },
  heroPillText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: colors.white,
    fontSize: 24,
    fontWeight: 800,
    marginBottom: 4,
  },
  heroSubtitle: {
    color: '#cbd5e1',
    fontSize: 10.5,
  },
  gridTwo: {
    flexDirection: 'row',
    marginHorizontal: -6,
    marginBottom: 14,
  },
  col: {
    flex: 1,
    paddingHorizontal: 6,
  },
  card: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.white,
    minHeight: 120,
  },
  sectionTitle: {
    fontSize: 12.5,
    fontWeight: 800,
    marginBottom: 8,
    color: colors.dark,
  },
  paragraph: {
    color: colors.muted,
    fontSize: 10,
  },
  listItem: {
    color: colors.muted,
    fontSize: 10,
    marginBottom: 4,
  },
  participantsBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  participantChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: colors.brandSoft,
    color: colors.brandDark,
    fontSize: 9.5,
    fontWeight: 700,
    marginRight: 6,
    marginBottom: 6,
  },
  flowCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    marginBottom: 12,
  },
  flowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  flowStep: {
    flexGrow: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    color: colors.dark,
    fontSize: 9.5,
  },
  flowArrow: {
    marginHorizontal: 6,
    color: colors.brand,
    fontSize: 12,
    fontWeight: 700,
  },
  pageTitle: {
    fontSize: 17,
    fontWeight: 800,
    color: colors.dark,
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 10,
    color: colors.muted,
    marginBottom: 14,
  },
  wireframeBlock: {
    marginBottom: 18,
  },
  wireframeLabel: {
    fontSize: 11,
    fontWeight: 800,
    color: colors.dark,
    marginBottom: 8,
  },
  deviceDesktop: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    overflow: 'hidden',
  },
  deviceHeader: {
    backgroundColor: colors.dark,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  navPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#334155',
    color: colors.white,
    fontSize: 8.5,
    fontWeight: 700,
    marginRight: 6,
  },
  navPillActive: {
    backgroundColor: colors.brand,
  },
  headerTitle: {
    color: colors.white,
    fontSize: 13,
    fontWeight: 800,
    marginBottom: 6,
  },
  headerSubtitle: {
    color: '#cbd5e1',
    fontSize: 8.8,
    marginBottom: 8,
  },
  desktopBody: {
    padding: 12,
  },
  desktopColumns: {
    flexDirection: 'row',
    marginHorizontal: -6,
  },
  desktopLeft: {
    width: '56%',
    paddingHorizontal: 6,
  },
  desktopRight: {
    width: '44%',
    paddingHorizontal: 6,
  },
  panel: {
    borderWidth: 1,
    borderColor: '#d7dee7',
    borderRadius: 12,
    backgroundColor: colors.white,
    padding: 10,
    marginBottom: 10,
  },
  panelDark: {
    backgroundColor: colors.dark,
    borderColor: colors.dark,
  },
  panelTitle: {
    fontSize: 9.8,
    fontWeight: 800,
    color: colors.dark,
    marginBottom: 6,
  },
  panelTitleDark: {
    color: colors.white,
  },
  panelHint: {
    fontSize: 8.7,
    color: colors.muted,
    marginBottom: 8,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  productCard: {
    width: '48%',
    marginHorizontal: '1%',
    marginBottom: 8,
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d7dee7',
    backgroundColor: colors.white,
  },
  productName: {
    fontSize: 9.4,
    fontWeight: 800,
    color: colors.dark,
    marginBottom: 3,
  },
  tinyText: {
    fontSize: 7.8,
    color: colors.muted,
    marginBottom: 5,
  },
  priceText: {
    fontSize: 10,
    fontWeight: 800,
    color: colors.brand,
    marginBottom: 5,
  },
  actionPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: colors.brandSoft,
    color: colors.brandDark,
    fontSize: 7.8,
    fontWeight: 700,
  },
  cartItem: {
    borderWidth: 1,
    borderColor: '#d7dee7',
    borderRadius: 10,
    padding: 8,
    marginBottom: 8,
    backgroundColor: '#fffdfd',
  },
  cartTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qtyBox: {
    borderWidth: 1,
    borderColor: '#d7dee7',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 7.8,
    color: colors.dark,
  },
  summaryLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  summaryText: {
    color: '#cbd5e1',
    fontSize: 8.5,
  },
  summaryStrong: {
    color: colors.white,
    fontSize: 10,
    fontWeight: 800,
  },
  totalWrap: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: colors.darkSoft,
    marginBottom: 8,
  },
  totalBig: {
    color: '#fca5a5',
    fontSize: 16,
    fontWeight: 800,
  },
  successBox: {
    borderRadius: 10,
    backgroundColor: '#052e2b',
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 8,
  },
  successText: {
    color: '#d1fae5',
    fontSize: 8.2,
  },
  primaryButton: {
    borderRadius: 12,
    backgroundColor: colors.brand,
    paddingVertical: 10,
    textAlign: 'center',
    color: colors.white,
    fontSize: 9,
    fontWeight: 800,
  },
  formBox: {
    borderWidth: 1,
    borderColor: '#d7dee7',
    borderRadius: 10,
    padding: 8,
    marginBottom: 7,
    backgroundColor: colors.white,
  },
  inputLabel: {
    fontSize: 7.6,
    color: colors.muted,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  inputField: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 7,
    color: colors.dark,
    fontSize: 8.5,
    backgroundColor: '#ffffff',
  },
  editBanner: {
    borderRadius: 10,
    backgroundColor: colors.brandSoft,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
  },
  editBannerText: {
    color: colors.brandDark,
    fontSize: 8.2,
    fontWeight: 700,
  },
  mobileFrame: {
    width: 190,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 18,
    backgroundColor: '#f8fafc',
    overflow: 'hidden',
  },
  mobileTopBar: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: colors.dark,
  },
  mobileBody: {
    padding: 10,
  },
  mobileCard: {
    borderWidth: 1,
    borderColor: '#d7dee7',
    borderRadius: 10,
    backgroundColor: colors.white,
    padding: 8,
    marginBottom: 8,
  },
  footerNote: {
    marginTop: 8,
    color: colors.muted,
    fontSize: 8.8,
  },
});

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function DesktopPDVWireframe() {
  return (
    <View style={styles.deviceDesktop}>
      <View style={styles.deviceHeader}>
        <Text style={styles.headerTitle}>Rei do Dog</Text>
        <Text style={styles.headerSubtitle}>
          Cadastre lanches com nomes de raças reais e finalize vendas com troco.
        </Text>
        <View style={{ flexDirection: 'row' }}>
          <Text style={[styles.navPill, styles.navPillActive]}>PDV</Text>
          <Text style={styles.navPill}>Cadastro de lanches</Text>
        </View>
      </View>

      <View style={styles.desktopBody}>
        <View style={styles.desktopColumns}>
          <View style={styles.desktopLeft}>
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Escolha os lanches</Text>
              <Text style={styles.panelHint}>Toque em um item para adicionar ao carrinho.</Text>
              <View style={styles.productGrid}>
                {[
                  ['Beagle', 'Tradicional', 'R$ 18,90'],
                  ['Husky', 'Especial', 'R$ 22,50'],
                  ['Dachshund', 'Especial', 'R$ 20,00'],
                  ['Pug', 'Tradicional', 'R$ 16,90'],
                ].map(([name, category, price]) => (
                  <View key={name} style={styles.productCard}>
                    <Text style={styles.productName}>{name}</Text>
                    <Text style={styles.tinyText}>{category} • descrição resumida</Text>
                    <Text style={styles.priceText}>{price}</Text>
                    <Text style={styles.actionPill}>Adicionar</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.desktopRight}>
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Carrinho</Text>
              <Text style={styles.panelHint}>Revise os itens antes de finalizar.</Text>

              <View style={styles.cartItem}>
                <View style={styles.cartTop}>
                  <Text style={styles.productName}>Beagle</Text>
                  <Text style={styles.priceText}>R$ 37,80</Text>
                </View>
                <Text style={styles.tinyText}>R$ 18,90 por unidade</Text>
                <View style={styles.qtyRow}>
                  <Text style={styles.qtyBox}>- 2 +</Text>
                  <Text style={styles.actionPill}>Remover</Text>
                </View>
              </View>

              <View style={styles.cartItem}>
                <View style={styles.cartTop}>
                  <Text style={styles.productName}>Husky</Text>
                  <Text style={styles.priceText}>R$ 22,50</Text>
                </View>
                <Text style={styles.tinyText}>R$ 22,50 por unidade</Text>
                <View style={styles.qtyRow}>
                  <Text style={styles.qtyBox}>- 1 +</Text>
                  <Text style={styles.actionPill}>Remover</Text>
                </View>
              </View>
            </View>

            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Pagamento</Text>
              <Text style={styles.actionPill}>Dinheiro</Text>
              <Text style={[styles.tinyText, { marginTop: 6 }]}>Valor recebido • R$ 60,00</Text>
              <View style={styles.successBox}>
                <Text style={styles.successText}>Troco previsto: R$ 19,70</Text>
              </View>
            </View>

            <View style={[styles.panel, styles.panelDark]}>
              <Text style={[styles.panelTitle, styles.panelTitleDark]}>Resumo da venda</Text>
              <View style={styles.summaryLine}>
                <Text style={styles.summaryText}>Subtotal</Text>
                <Text style={styles.summaryStrong}>R$ 40,30</Text>
              </View>
              <View style={styles.totalWrap}>
                <View style={styles.summaryLine}>
                  <Text style={styles.summaryText}>Total</Text>
                  <Text style={styles.totalBig}>R$ 40,30</Text>
                </View>
              </View>
              <View style={styles.summaryLine}>
                <Text style={styles.summaryText}>Troco</Text>
                <Text style={styles.summaryStrong}>R$ 19,70</Text>
              </View>
              <View style={styles.successBox}>
                <Text style={styles.successText}>Venda registrada com sucesso no banco local.</Text>
              </View>
              <Text style={styles.primaryButton}>FINALIZAR VENDA</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

function DesktopCadastroWireframe() {
  return (
    <View style={styles.deviceDesktop}>
      <View style={styles.deviceHeader}>
        <Text style={styles.headerTitle}>Rei do Dog</Text>
        <Text style={styles.headerSubtitle}>Cadastro de lanches com edição e ativação para o PDV.</Text>
        <View style={{ flexDirection: 'row' }}>
          <Text style={styles.navPill}>PDV</Text>
          <Text style={[styles.navPill, styles.navPillActive]}>Cadastro de lanches</Text>
        </View>
      </View>

      <View style={styles.desktopBody}>
        <View style={styles.desktopColumns}>
          <View style={{ width: '44%', paddingHorizontal: 6 }}>
            <View style={styles.editBanner}>
              <Text style={styles.editBannerText}>Você está editando Beagle. Salve as alterações ou cancele.</Text>
            </View>
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Atualizar lanche</Text>
              <View style={styles.formBox}>
                <Text style={styles.inputLabel}>Nome do lanche</Text>
                <Text style={styles.inputField}>Beagle</Text>
              </View>
              <View style={styles.formBox}>
                <Text style={styles.inputLabel}>Categoria</Text>
                <Text style={styles.inputField}>Tradicional</Text>
              </View>
              <View style={styles.formBox}>
                <Text style={styles.inputLabel}>Descrição</Text>
                <Text style={styles.inputField}>Pão, salsicha, molho da casa e batata palha.</Text>
              </View>
              <View style={styles.formBox}>
                <Text style={styles.inputLabel}>Preço</Text>
                <Text style={styles.inputField}>R$ 18,90</Text>
              </View>
              <Text style={[styles.actionPill, { marginBottom: 8 }]}>Produto ativo no PDV</Text>
              <Text style={styles.primaryButton}>SALVAR ALTERAÇÕES</Text>
            </View>
          </View>

          <View style={{ width: '56%', paddingHorizontal: 6 }}>
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Produtos cadastrados</Text>
              <Text style={styles.panelHint}>Busca, filtros e status de ativos/inativos.</Text>
              {[
                ['Beagle', 'Ativo', 'Tradicional', 'R$ 18,90', true],
                ['Husky', 'Ativo', 'Especial', 'R$ 22,50', false],
                ['Pug', 'Inativo', 'Tradicional', 'R$ 16,90', false],
              ].map(([name, status, category, price, editing], index) => (
                <View
                  key={`${name}-${index}`}
                  style={
                    editing
                      ? [styles.cartItem, { backgroundColor: colors.brandSoft, borderColor: '#fca5a5' }]
                      : styles.cartItem
                  }
                >
                  <View style={styles.cartTop}>
                    <Text style={styles.productName}>{name}</Text>
                    <Text style={styles.priceText}>{price}</Text>
                  </View>
                  <Text style={styles.tinyText}>{category} • descrição resumida</Text>
                  <View style={styles.qtyRow}>
                    <Text style={styles.actionPill}>{status}</Text>
                    <Text style={styles.qtyBox}>{editing ? 'Em edição' : 'Editar / Ativar'}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

function MobileWireframe() {
  return (
    <View style={styles.mobileFrame}>
      <View style={styles.mobileTopBar}>
        <Text style={{ color: colors.white, fontSize: 12, fontWeight: 800, marginBottom: 6 }}>Rei do Dog</Text>
        <View style={{ flexDirection: 'row' }}>
          <Text style={[styles.navPill, styles.navPillActive, { fontSize: 7.8, paddingVertical: 4 }]}>PDV</Text>
          <Text style={[styles.navPill, { fontSize: 7.8, paddingVertical: 4 }]}>Cadastro</Text>
        </View>
      </View>
      <View style={styles.mobileBody}>
        <View style={styles.mobileCard}>
          <Text style={styles.panelTitle}>Escolha os lanches</Text>
          <Text style={styles.productName}>Beagle</Text>
          <Text style={styles.tinyText}>Tradicional • descrição resumida</Text>
          <View style={styles.qtyRow}>
            <Text style={styles.priceText}>R$ 18,90</Text>
            <Text style={styles.actionPill}>Adicionar</Text>
          </View>
        </View>

        <View style={styles.mobileCard}>
          <Text style={styles.panelTitle}>Carrinho</Text>
          <Text style={styles.productName}>Beagle</Text>
          <Text style={styles.tinyText}>Subtotal: R$ 37,80</Text>
          <Text style={styles.qtyBox}>- 2 +</Text>
        </View>

        <View style={styles.mobileCard}>
          <Text style={styles.panelTitle}>Pagamento</Text>
          <Text style={styles.actionPill}>Dinheiro</Text>
          <Text style={[styles.tinyText, { marginTop: 6 }]}>Valor recebido • R$ 50,00</Text>
          <Text style={[styles.tinyText, { color: colors.success }]}>Troco previsto: R$ 9,70</Text>
        </View>

        <View style={[styles.mobileCard, { backgroundColor: colors.dark, borderColor: colors.dark }] }>
          <Text style={[styles.panelTitle, styles.panelTitleDark]}>Resumo</Text>
          <View style={styles.summaryLine}>
            <Text style={styles.summaryText}>Total</Text>
            <Text style={styles.summaryStrong}>R$ 40,30</Text>
          </View>
          <Text style={styles.primaryButton}>FINALIZAR VENDA</Text>
        </View>
      </View>
    </View>
  );
}

function ProjectSummaryDocument() {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.hero}>
          <View style={styles.heroPill}>
            <Text style={styles.heroPillText}>Projeto acadêmico</Text>
          </View>
          <Text style={styles.heroTitle}>Rei do Dog</Text>
          <Text style={styles.heroSubtitle}>
            Aplicação web de PDV para alimentos com cadastro de lanches, operação de venda e persistência em banco relacional local.
          </Text>
        </View>

        <View style={styles.gridTwo}>
          <View style={styles.col}>
            <SectionCard title="Participantes">
              <View style={styles.participantsBox}>
                <Text style={styles.participantChip}>Rodolfo</Text>
                <Text style={styles.participantChip}>Arthur Saccomori</Text>
                <Text style={styles.participantChip}>Vinicius Campos</Text>
              </View>
            </SectionCard>
          </View>
          <View style={styles.col}>
            <SectionCard title="Descrição do app">
              <Text style={styles.paragraph}>
                O sistema permite cadastrar lanches com nomes de raças de cachorro, consultar o cardápio ativo,
                montar o carrinho, calcular total e troco e registrar a venda no banco de dados.
              </Text>
            </SectionCard>
          </View>
        </View>

        <View style={styles.gridTwo}>
          <View style={styles.col}>
            <SectionCard title="Funcionalidades principais">
              <Text style={styles.listItem}>• Cadastro com nome, preço, categoria e descrição</Text>
              <Text style={styles.listItem}>• Edição e ativação/desativação de produtos</Text>
              <Text style={styles.listItem}>• Seleção de itens no PDV e montagem do carrinho</Text>
              <Text style={styles.listItem}>• Cálculo automático do total da venda</Text>
              <Text style={styles.listItem}>• Cálculo de troco para pagamento em dinheiro</Text>
              <Text style={styles.listItem}>• Pagamentos fictícios: dinheiro, cartão e PIX</Text>
              <Text style={styles.listItem}>• Persistência em banco local</Text>
            </SectionCard>
          </View>
          <View style={styles.col}>
            <SectionCard title="Componentes do projeto">
              <Text style={styles.listItem}>• AppShell com navegação entre PDV e cadastro</Text>
              <Text style={styles.listItem}>• ProductSelector para seleção rápida de lanches</Text>
              <Text style={styles.listItem}>• CartPanel para itens, quantidade e subtotal</Text>
              <Text style={styles.listItem}>• PaymentMethodSelector para pagamento e troco</Text>
              <Text style={styles.listItem}>• TotalsCard para fechamento da venda</Text>
              <Text style={styles.listItem}>• ProductForm e ProductList para gestão dos produtos</Text>
            </SectionCard>
          </View>
        </View>

        <View style={styles.flowCard}>
          <Text style={styles.sectionTitle}>Fluxograma resumido</Text>
          <View style={styles.flowRow}>
            <Text style={styles.flowStep}>Cadastro do lanche</Text>
            <Text style={styles.flowArrow}>→</Text>
            <Text style={styles.flowStep}>Salvar no banco local</Text>
          </View>
          <View style={styles.flowRow}>
            <Text style={styles.flowStep}>Produto ativo aparece no PDV</Text>
            <Text style={styles.flowArrow}>→</Text>
            <Text style={styles.flowStep}>Operador monta o carrinho</Text>
          </View>
          <View style={styles.flowRow}>
            <Text style={styles.flowStep}>Sistema calcula total e troco</Text>
            <Text style={styles.flowArrow}>→</Text>
            <Text style={styles.flowStep}>Venda é registrada</Text>
          </View>
        </View>

        <Text style={styles.footerNote}>
          O wireframe das telas foi incluído nas próximas páginas para ilustrar a estrutura da interface desenvolvida.
        </Text>
      </Page>

      <Page size="A4" style={styles.page}>
        <Text style={styles.pageTitle}>Wireframe — Tela principal do PDV</Text>
        <Text style={styles.pageSubtitle}>
          Estrutura da operação de venda em desktop, com seleção de produtos à esquerda e painel operacional à direita.
        </Text>

        <View style={styles.wireframeBlock}>
          <Text style={styles.wireframeLabel}>Versão desktop</Text>
          <DesktopPDVWireframe />
        </View>
      </Page>

      <Page size="A4" style={styles.page}>
        <Text style={styles.pageTitle}>Wireframe — Cadastro e versão mobile</Text>
        <Text style={styles.pageSubtitle}>
          A terceira página mostra o fluxo de cadastro em desktop e a adaptação do PDV para telas menores.
        </Text>

        <View style={styles.wireframeBlock}>
          <Text style={styles.wireframeLabel}>Cadastro de lanches</Text>
          <DesktopCadastroWireframe />
        </View>

        <View style={styles.wireframeBlock}>
          <Text style={styles.wireframeLabel}>Versão mobile do PDV</Text>
          <MobileWireframe />
        </View>
      </Page>
    </Document>
  );
}

async function main() {
  const outputDir = path.resolve('pdf');
  const outputFile = path.join(outputDir, 'Rei-do-Dog-resumo.pdf');

  fs.mkdirSync(outputDir, { recursive: true });

  const buffer = await renderToBuffer(<ProjectSummaryDocument />);
  fs.writeFileSync(outputFile, buffer);

  console.log(`PDF gerado em: ${outputFile}`);
}

main().catch((error) => {
  console.error('Falha ao gerar o PDF:', error);
  process.exit(1);
});
