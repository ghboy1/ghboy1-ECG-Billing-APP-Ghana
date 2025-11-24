// TypeScript type hints for migration and editor intellisense
interface Reading {
  id: string;
  customerName: string;
  meterNumber: string;
  town?: string;
  previousReading: number;
  currentReading: number;
  meterPhoto?: string | null;
  customerPhoto?: string | null;
  readingDate?: string;
  collector?: string;
  status?: string;
  processed?: boolean;
  billGenerated?: boolean;
  amount?: number;
  paid?: boolean;
  units?: number;
}

declare module '*.jpg';
declare module '*.png';
