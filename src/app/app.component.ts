import {DatePipe} from '@angular/common';
import {Component, OnInit} from '@angular/core';
import {Cotacao} from './cotacao';
import {CotacaoDolarService} from './cotacaodolar.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit {
  cotacao: Cotacao | null = null;
  cotacoes: Cotacao[] = [];

  today?: string = new Date().toISOString().split('T')[0];

  dataInicial?: string;
  dataFinal?: string;

  fullQuotation: boolean = true;
  partialQuotation: boolean = false;

  constructor(
    private cotacaoDolarService: CotacaoDolarService,
    private dateFormat: DatePipe
  ) {
  }

  ngOnInit() {
    this.populateDateInFields()
    this.loadCotacaoAtual()
  }

  populateDateInFields(): void {
    const year = new Date().getFullYear()
    const month = new Date().getMonth()


    this.dataInicial = this.formatDate(new Date(year, month, 1))
    this.dataFinal = this.formatDate(new Date())
  }

  private formatDate(date: Date): string {

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, '0');

    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  loadCotacaoAtual(): void {
    this.cotacaoDolarService.getCotacaoAtual()
      .subscribe(cotacao => this.cotacao = cotacao)
  }

  canSubmit(): boolean {
    return !!(this.dataInicial && this.dataFinal);
  }


  validateDate(): boolean {
    if (this.dataFinal && this.dataInicial) {
      return this.dataFinal < this.dataInicial;
    }

    return false;
  }

  fullQuote(): void {
    this.fullQuotation = true;
    this.partialQuotation = false;

    this.cotacoes = []
  }

  lowerQuotationThanCurrentQuotation(): void {
    this.fullQuotation = false;
    this.partialQuotation = true;

    this.cotacoes = []
  }

  getCotacao(): void {
    if (this.fullQuotation) {
      this.getCotacaoPorPeriodo()
    } else {
      this.loadCotacaoMenorAtual()
    }
  }

  getCotacaoPorPeriodo(): void {

    const dataInicial: string = this.dateFormat.transform(this.dataInicial, "MM-dd-yyyy") || '';
    const dataFinal: string = this.dateFormat.transform(this.dataFinal, "MM-dd-yyyy") || '';

    if (dataInicial && dataFinal) {
      this.cotacaoDolarService.getCotacaoPorPeriodoFront(dataInicial, dataFinal)
        .subscribe(cotacoes => this.cotacoes = cotacoes?.map(c => {

          c.diferenca = (c?.preco ?? 0) - (this.cotacao?.preco ?? 0);

          return c;
        }))
    }
  }

  clearFilter(): void {
    this.cotacoes = [];

    this.dataInicial = ''
    this.dataFinal = ''
  }

  loadCotacaoMenorAtual(): void {
    const dataInicial: string = this.dateFormat.transform(this.dataInicial, "MM-dd-yyyy") || '';
    const dataFinal: string = this.dateFormat.transform(this.dataFinal, "MM-dd-yyyy") || '';

    if (dataInicial && dataFinal) {
      this.cotacaoDolarService.getCotacoesMenoresAtual(dataInicial, dataFinal)
        .subscribe(cotacoes => this.cotacoes = cotacoes?.map(c => {

          c.diferenca = (c?.preco ?? 0) - (this.cotacao?.preco ?? 0);

          return c;
        }))
    }
  }

}
