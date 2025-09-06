import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';
import { formatCurrency, formatDate, formatMesAno } from './formatters';
import type { 
  Competencia, 
  Receita, 
  Despesa, 
  Meta, 
  ResumoCompetencia,
  DashboardData 
} from '@/types/finance';

interface RelatorioData {
  competencia: Competencia;
  resumo: ResumoCompetencia;
  receitas: Receita[];
  despesas: Despesa[];
  metas: Meta[];
  dashboardData?: DashboardData;
}

// Interface para jsPDF com métodos adicionais
interface ExtendedJsPDF extends jsPDF {
  getNumberOfPages(): number;
}

export class ReportGenerator {
  
  // Gerar relatório em PDF
  static async gerarRelatorioPDF(data: RelatorioData): Promise<void> {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      
      // Título
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('Relatório Financeiro', pageWidth / 2, 20, { align: 'center' });
      
      // Período
      doc.setFontSize(14);
      doc.setFont('helvetica', 'normal');
      const periodoText = formatMesAno(data.competencia.mes, data.competencia.ano);
      doc.text(periodoText, pageWidth / 2, 30, { align: 'center' });
      
      // Linha separadora
      doc.line(20, 35, pageWidth - 20, 35);
      
      let yPosition = 50;
      
      // Resumo Financeiro
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Resumo Financeiro', 20, yPosition);
      yPosition += 15;
      
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      
      const resumoLines = [
        `Total Receitas: ${formatCurrency(data.resumo.totalReceitas)}`,
        `Total Despesas: ${formatCurrency(data.resumo.totalDespesas)}`,
        `Saldo do Mês: ${formatCurrency(data.resumo.saldoMes)}`,
        `Receitas Recebidas: ${data.resumo.receitasRecebidas}`,
        `Despesas Pagas: ${data.resumo.despesasPagas}`,
        `Pendências: ${data.resumo.totalPendencias}`,
      ];
      
      resumoLines.forEach(line => {
        doc.text(line, 20, yPosition);
        yPosition += 8;
      });
      
      yPosition += 10;
      
      // Receitas
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Receitas', 20, yPosition);
      yPosition += 15;
      
      if (data.receitas.length > 0) {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        
        // Cabeçalho da tabela
        doc.setFont('helvetica', 'bold');
        doc.text('Descrição', 20, yPosition);
        doc.text('Valor', 120, yPosition);
        doc.text('Status', 160, yPosition);
        yPosition += 8;
        
        doc.setFont('helvetica', 'normal');
        data.receitas.forEach(receita => {
          if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
          }
          
          doc.text(receita.descricao.substring(0, 35), 20, yPosition);
          doc.text(formatCurrency(receita.valor), 120, yPosition);
          doc.text(receita.status, 160, yPosition);
          yPosition += 6;
        });
      }
      
      yPosition += 10;
      
      // Despesas
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.text('Despesas', 20, yPosition);
      yPosition += 15;
      
      if (data.despesas.length > 0) {
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        
        // Cabeçalho da tabela
        doc.setFont('helvetica', 'bold');
        doc.text('Descrição', 20, yPosition);
        doc.text('Valor', 120, yPosition);
        doc.text('Status', 160, yPosition);
        yPosition += 8;
        
        doc.setFont('helvetica', 'normal');
        data.despesas.forEach(despesa => {
          if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
          }
          
          doc.text(despesa.descricao.substring(0, 35), 20, yPosition);
          doc.text(formatCurrency(despesa.valor), 120, yPosition);
          doc.text(despesa.status, 160, yPosition);
          yPosition += 6;
        });
      }
      
      // Rodapé
      const totalPages = (doc as ExtendedJsPDF).getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(
          `Gerado em ${formatDate(new Date())} - Página ${i} de ${totalPages}`,
          pageWidth / 2,
          doc.internal.pageSize.height - 10,
          { align: 'center' }
        );
      }
      
      // Download
      const filename = `relatorio-${data.competencia.ano}-${String(data.competencia.mes).padStart(2, '0')}.pdf`;
      doc.save(filename);
      
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      throw new Error('Falha ao gerar relatório PDF');
    }
  }

  // Gerar relatório em Excel
  static gerarRelatorioExcel(data: RelatorioData): void {
    try {
      const workbook = XLSX.utils.book_new();
      
      // Planilha de Resumo
      const resumoData = [
        ['Relatório Financeiro'],
        ['Período', formatMesAno(data.competencia.mes, data.competencia.ano)],
        [],
        ['RESUMO FINANCEIRO'],
        ['Total Receitas', data.resumo.totalReceitas],
        ['Total Despesas', data.resumo.totalDespesas],
        ['Saldo do Mês', data.resumo.saldoMes],
        ['Receitas Recebidas', data.resumo.receitasRecebidas],
        ['Despesas Pagas', data.resumo.despesasPagas],
        ['Total Pendências', data.resumo.totalPendencias],
      ];
      
      const resumoSheet = XLSX.utils.aoa_to_sheet(resumoData);
      XLSX.utils.book_append_sheet(workbook, resumoSheet, 'Resumo');
      
      // Planilha de Receitas
      const receitasData = [
        ['RECEITAS'],
        ['Descrição', 'Valor', 'Data Prevista', 'Data Recebimento', 'Status'],
        ...data.receitas.map(receita => [
          receita.descricao,
          receita.valor,
          receita.dataPrevistaRecebimento,
          receita.dataRecebimento || '',
          receita.status
        ])
      ];
      
      const receitasSheet = XLSX.utils.aoa_to_sheet(receitasData);
      XLSX.utils.book_append_sheet(workbook, receitasSheet, 'Receitas');
      
      // Planilha de Despesas
      const despesasData = [
        ['DESPESAS'],
        ['Descrição', 'Valor', 'Vencimento', 'Data Pagamento', 'Status'],
        ...data.despesas.map(despesa => [
          despesa.descricao,
          despesa.valor,
          despesa.vencimento,
          despesa.dataPagamento || '',
          despesa.status
        ])
      ];
      
      const despesasSheet = XLSX.utils.aoa_to_sheet(despesasData);
      XLSX.utils.book_append_sheet(workbook, despesasSheet, 'Despesas');
      
      // Planilha de Metas (se houver)
      if (data.metas.length > 0) {
        const metasData = [
          ['METAS'],
          ['Título', 'Valor Alvo', 'Acumulado', 'Progresso (%)', 'Status'],
          ...data.metas.map(meta => [
            meta.titulo,
            meta.valorAlvo,
            meta.acumulado,
            ((meta.acumulado / meta.valorAlvo) * 100).toFixed(2),
            meta.status
          ])
        ];
        
        const metasSheet = XLSX.utils.aoa_to_sheet(metasData);
        XLSX.utils.book_append_sheet(workbook, metasSheet, 'Metas');
      }
      
      // Download
      const filename = `relatorio-${data.competencia.ano}-${String(data.competencia.mes).padStart(2, '0')}.xlsx`;
      XLSX.writeFile(workbook, filename);
      
    } catch (error) {
      console.error('Erro ao gerar Excel:', error);
      throw new Error('Falha ao gerar relatório Excel');
    }
  }

  // Gerar gráfico como imagem
  static async gerarGraficoImagem(elementId: string): Promise<string> {
    try {
      const element = document.getElementById(elementId);
      if (!element) {
        throw new Error('Elemento não encontrado');
      }
      
      const canvas = await html2canvas(element, {
        backgroundColor: 'white',
        scale: 2,
        useCORS: true,
      });
      
      return canvas.toDataURL('image/png');
    } catch (error) {
      console.error('Erro ao gerar imagem do gráfico:', error);
      throw new Error('Falha ao gerar imagem do gráfico');
    }
  }

  // Gerar relatório completo com gráficos
  static async gerarRelatorioCompletoComGraficos(
    data: RelatorioData, 
    graficosIds: string[] = []
  ): Promise<void> {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      
      // Adicionar conteúdo básico do relatório
      await this.adicionarConteudoBasico(doc, data, pageWidth);
      
      // Adicionar gráficos se fornecidos
      if (graficosIds.length > 0) {
        for (const graficoId of graficosIds) {
          try {
            const imagemGrafico = await this.gerarGraficoImagem(graficoId);
            doc.addPage();
            doc.addImage(imagemGrafico, 'PNG', 10, 20, pageWidth - 20, 150);
          } catch (error) {
            console.warn(`Erro ao adicionar gráfico ${graficoId}:`, error);
          }
        }
      }
      
      // Download
      const filename = `relatorio-completo-${data.competencia.ano}-${String(data.competencia.mes).padStart(2, '0')}.pdf`;
      doc.save(filename);
      
    } catch (error) {
      console.error('Erro ao gerar relatório completo:', error);
      throw new Error('Falha ao gerar relatório completo');
    }
  }

  private static async adicionarConteudoBasico(
    doc: jsPDF, 
    data: RelatorioData, 
    pageWidth: number
  ): Promise<void> {
    // Título
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Relatório Financeiro Completo', pageWidth / 2, 20, { align: 'center' });
    
    // Período
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    const periodoText = formatMesAno(data.competencia.mes, data.competencia.ano);
    doc.text(periodoText, pageWidth / 2, 30, { align: 'center' });
    
    // Linha separadora
    doc.line(20, 35, pageWidth - 20, 35);
    
    let yPosition = 50;
    
    // Resumo
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Resumo Executivo', 20, yPosition);
    yPosition += 15;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    
    const linhasResumo = [
      `Total de Receitas: ${formatCurrency(data.resumo.totalReceitas)}`,
      `Total de Despesas: ${formatCurrency(data.resumo.totalDespesas)}`,
      `Saldo do Período: ${formatCurrency(data.resumo.saldoMes)}`,
      `Taxa de Realização: ${((data.resumo.receitasRecebidas + data.resumo.despesasPagas) / (data.receitas.length + data.despesas.length) * 100).toFixed(1)}%`,
    ];
    
    linhasResumo.forEach(linha => {
      doc.text(linha, 20, yPosition);
      yPosition += 8;
    });
  }

  // Exportar dados para CSV
  static exportarCSV(data: RelatorioData, tipo: 'receitas' | 'despesas' | 'completo'): void {
    try {
      let csvContent = '';
      let filename = '';
      
      if (tipo === 'receitas') {
        csvContent = this.gerarCSVReceitas(data.receitas);
        filename = `receitas-${data.competencia.ano}-${String(data.competencia.mes).padStart(2, '0')}.csv`;
      } else if (tipo === 'despesas') {
        csvContent = this.gerarCSVDespesas(data.despesas);
        filename = `despesas-${data.competencia.ano}-${String(data.competencia.mes).padStart(2, '0')}.csv`;
      } else {
        csvContent = this.gerarCSVCompleto(data);
        filename = `financeiro-completo-${data.competencia.ano}-${String(data.competencia.mes).padStart(2, '0')}.csv`;
      }
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      
    } catch (error) {
      console.error('Erro ao exportar CSV:', error);
      throw new Error('Falha ao exportar arquivo CSV');
    }
  }

  private static gerarCSVReceitas(receitas: Receita[]): string {
    const headers = ['Descrição', 'Valor', 'Data Prevista', 'Data Recebimento', 'Status'];
    const rows = receitas.map(receita => [
      receita.descricao,
      receita.valor.toString(),
      receita.dataPrevistaRecebimento,
      receita.dataRecebimento || '',
      receita.status
    ]);
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  private static gerarCSVDespesas(despesas: Despesa[]): string {
    const headers = ['Descrição', 'Valor', 'Vencimento', 'Data Pagamento', 'Status'];
    const rows = despesas.map(despesa => [
      despesa.descricao,
      despesa.valor.toString(),
      despesa.vencimento,
      despesa.dataPagamento || '',
      despesa.status
    ]);
    
    return [headers, ...rows].map(row => row.join(',')).join('\n');
  }

  private static gerarCSVCompleto(data: RelatorioData): string {
    const resumoSection = [
      ['RESUMO FINANCEIRO'],
      ['Total Receitas', data.resumo.totalReceitas.toString()],
      ['Total Despesas', data.resumo.totalDespesas.toString()],
      ['Saldo', data.resumo.saldoMes.toString()],
      [''],
      ['RECEITAS'],
      ['Descrição', 'Valor', 'Data Prevista', 'Data Recebimento', 'Status'],
      ...data.receitas.map(r => [r.descricao, r.valor.toString(), r.dataPrevistaRecebimento, r.dataRecebimento || '', r.status]),
      [''],
      ['DESPESAS'],
      ['Descrição', 'Valor', 'Vencimento', 'Data Pagamento', 'Status'],
      ...data.despesas.map(d => [d.descricao, d.valor.toString(), d.vencimento, d.dataPagamento || '', d.status])
    ];
    
    return resumoSection.map(row => row.join(',')).join('\n');
  }
}
