declare module 'jspdf' {
  export default class jsPDF {
    constructor(orientation?: string, unit?: string, format?: string);
    
    // Propriedades
    internal: {
      pageSize: {
        width: number;
        height: number;
      };
    };
    
    // Métodos de texto
    setFontSize(size: number): void;
    setFont(family: string, style?: string): void;
    text(text: string, x: number, y: number, options?: { align?: string }): void;
    
    // Métodos de linha
    line(x1: number, y1: number, x2: number, y2: number): void;
    
    // Métodos de página
    addPage(): void;
    getNumberOfPages(): number;
    setPage(page: number): void;
    
    // Métodos de imagem
    addImage(imageData: string, format: string, x: number, y: number, width: number, height: number): void;
    
    // Método de salvamento
    save(filename: string): void;
  }
}

declare module 'html2canvas' {
  interface Html2CanvasOptions {
    backgroundColor?: string;
    scale?: number;
    useCORS?: boolean;
  }
  
  export default function html2canvas(
    element: HTMLElement,
    options?: Html2CanvasOptions
  ): Promise<HTMLCanvasElement>;
}

declare module 'xlsx' {
  export interface WorkSheet {
    [key: string]: unknown;
  }
  
  export interface WorkBook {
    Sheets: { [name: string]: WorkSheet };
    SheetNames: string[];
  }
  
  export const utils: {
    book_new(): WorkBook;
    aoa_to_sheet(data: (string | number)[][]): WorkSheet;
    book_append_sheet(workbook: WorkBook, worksheet: WorkSheet, name: string): void;
  };
  
  export function writeFile(workbook: WorkBook, filename: string): void;
}
