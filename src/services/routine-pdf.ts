import { visualIllustration } from './visual-model';
import { supersetLabel } from '../types/superset';
import { setMeasurement } from '../types/training';
import { jsPDF } from 'jspdf';
import type { ExerciseSummary } from '../types/exercise';
import { weekdays, type Routine, type RoutineItem } from '../types/routine';

interface PdfRow extends RoutineItem {
  pairLabel?: string;
  exercise: ExerciseSummary;
  image: string;
  imageRatio: number;
  visualNote?: string;
}

interface PdfSection {
  heading: string;
  title: string;
  rows: readonly PdfRow[];
}

const ink = '#F5F7FA';
const accent = '#BDFB45';
const left = 11;
const right = 199;
const tableTop = 51;
const rowHeight = 31.5;
const rowsPerPage = 7;

function pages(rows: readonly PdfRow[]): PdfRow[][] {
  const result: PdfRow[][] = []; let page: PdfRow[] = [];
  for (const row of rows) {
    if (page.length === rowsPerPage || (row.superset === 'first' && page.length === rowsPerPage - 1)) { result.push(page); page = []; }
    page.push(row);
  }
  if(page.length)result.push(page); return result;
}

function buildRoutinePdf(name: string, sections: readonly PdfSection[]): jsPDF {
  const pdf = new jsPDF({ format: 'a4', unit: 'mm', compress: true });
  pdf.setProperties({ title: name, author: 'FitFinder', subject: 'Rutina de entrenamiento' });
  const totalPages = sections.reduce((sum, section) => sum + pages(section.rows).length, 0);

  for (const [sectionIndex, { heading, title, rows }] of sections.entries()) {
    let offset = 0;
    for (const pageRows of pages(rows)) {
      if (sectionIndex > 0 || offset > 0) pdf.addPage();

      pdf.setFillColor('#090B0A');
      pdf.rect(0, 0, 210, 297, 'F');
      pdf.setDrawColor('#202820');
      pdf.setLineWidth(0.18);
      for (let y = 8; y < 292; y += 6) pdf.line(left, y, right, y);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(26);
      pdf.setTextColor(ink);
      pdf.text(heading, left + 5, 23);
      pdf.setDrawColor(accent);
      pdf.setLineWidth(0.45);
      pdf.line(left, 18, left + 3, 20);
      pdf.line(left, 23, left + 3, 23);
      pdf.line(left + 5, 26, left + 59, 26);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.setTextColor(accent);
      pdf.text('FITFINDER', right, 17, { align: 'right' });
      pdf.setFontSize(17);
      pdf.setTextColor(ink);
      const titleLines: string[] = pdf.splitTextToSize(title.toLocaleUpperCase('es'), right - left);
      pdf.text(titleLines, left, 35, { lineHeightFactor: 1.1 });
      if (offset > 0) {
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9);
        pdf.text('Continuación', right, 47, { align: 'right' });
      }

      pdf.setFillColor('#233016');
      pdf.rect(left, tableTop, right - left, 8, 'F');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.setTextColor(ink);
      pdf.text('Ejercicio', 15, tableTop + 5.2);
      pdf.text('Ilustración', 99, tableTop + 5.2, { align: 'center' });
      pdf.text(rows.some(row=>row.superset)?'Rondas / series':'Series', 147, tableTop + 5.2, { align: 'center' });
      pdf.text('Reps / segundos', 180, tableTop + 5.2, { align: 'center' });

      pageRows.forEach((row, index) => {
        const y = tableTop + 8 + index * rowHeight;
        const center = y + rowHeight / 2;
        pdf.setDrawColor('#384438');
        pdf.setLineWidth(0.24);
        pdf.line(left, y + rowHeight, right, y + rowHeight);
        for (const x of [67, 132, 162]) pdf.line(x, y, x, y + rowHeight);

        pdf.setDrawColor(accent);
        pdf.circle(16, center, 3.4);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(8.5);
        pdf.setTextColor(accent);
        pdf.text(row.pairLabel ? `${row.pairLabel}${row.superset==='first'?1:2}` : String(offset + index + 1), 16, center + 1, { align: 'center' });

        if(row.superset){
          pdf.setDrawColor(accent);pdf.line(left,y,left,y+rowHeight);
          if(row.superset==='first'){pdf.line(left,y,right,y);pdf.setFont('helvetica','bold');pdf.setFontSize(8);pdf.text(`Biserie ${row.pairLabel} - ${row.sets} ${row.sets===1?'ronda':'rondas'}`,22,y+4);}
          else pdf.line(left,y+rowHeight,right,y+rowHeight);
        }
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.setTextColor(ink);
        const label: string[] = pdf.splitTextToSize(row.exercise.name, 41);
        const labelTop = center - (label.length - 1) * 2.3;
        pdf.text(label, 22, labelTop, { lineHeightFactor: 1.12 });
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.text(row.superset==='first'?`Sin descanso -> ${row.pairLabel}2`:row.superset==='second'?`Tras ambos: ${row.restSeconds??60} s`:`Pausa ${row.restSeconds ?? 60} s`, 22, y + rowHeight - 3);

        const imageWidth = Math.min(61, (rowHeight - 7) * row.imageRatio);
        const imageHeight = imageWidth / row.imageRatio;
        if(row.image)pdf.addImage(row.image, 'JPEG', 99 - imageWidth / 2, center - imageHeight / 2,
          imageWidth, imageHeight, row.exerciseId);
        if(!row.image){pdf.setFont('helvetica','normal');pdf.setFontSize(9);pdf.setTextColor(ink);pdf.text(['Ilustración','pendiente'],99,center,{align:'center'});}
        pdf.setFont('helvetica','normal');pdf.setFontSize(7);pdf.setTextColor(ink);
        pdf.text(row.visualNote??'Femenina - IA sin revisión',99,y+rowHeight-1.5,{align:'center'});

        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(14);
        pdf.setTextColor(accent);
        pdf.text(String(row.sets), 147, center + 1.7, { align: 'center' });
        pdf.setTextColor(ink);
        if(row.repSide)pdf.setFontSize(10);
        pdf.text(setMeasurement(row), 180, center + 1.7, { align: 'center' });
      });

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.setTextColor(ink);
      pdf.text(`FitFinder  /  ${title === name ? 'Plan de entrenamiento' : name}`, left, 288);
      pdf.text(`${pdf.getNumberOfPages()} / ${totalPages}`, right, 288, { align: 'right' });
      offset += pageRows.length;
    }
  }
  return pdf;
}

async function loadIllustration(path: string): Promise<Pick<PdfRow, 'image' | 'imageRatio'>> {
  if(path==='/images/exercise-pending.svg')return {image:'',imageRatio:1.5};
  path=visualIllustration(path).source;
  // Existing 960px derivatives exceed the final 640px canvas resolution.
  // Only known catalog paths are rewritten; retain the original as a fallback.
  const match = path.match(/^\/images\/anatomia\/([a-z0-9-]+-v1)\.png$/);
  if (match) {
    try { return await decodeIllustration(`/images/anatomia/responsive/${match[1]}-960.webp`); }
    catch { /* Missing, unsupported or undecodable derivative: try the original. */ }
  }
  return decodeIllustration(path);
}

async function decodeIllustration(path: string): Promise<Pick<PdfRow, 'image' | 'imageRatio'>> {
  const response = await fetch(path, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error('No se pudo cargar una ilustración.');
  const bitmap = await createImageBitmap(await response.blob());
  try {
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(640, bitmap.width);
    canvas.height = Math.round(canvas.width * bitmap.height / bitmap.width);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No se pudo preparar la ilustración.');
    context.fillStyle = '#FFFFFF';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return { image: canvas.toDataURL('image/jpeg', 0.88), imageRatio: canvas.width / canvas.height };
  } finally {
    bitmap.close();
  }
}

export async function downloadRoutinePdf(routine: Routine, days: readonly string[], exercises: readonly ExerciseSummary[]): Promise<void> {
  const groups = (routine.groups ?? []).filter(group => group.items.length)
    .sort((a, b) => a.scheduledDate && b.scheduledDate ? a.scheduledDate.localeCompare(b.scheduledDate) : a.scheduledDate ? -1 : b.scheduledDate ? 1 : weekdays.indexOf(a.day) - weekdays.indexOf(b.day));
  const sections: { heading: string; title: string; items: RoutineItem[] }[] = groups.map(group => ({ heading: group.scheduledDate ? `${group.day} ${group.scheduledDate.split('-').reverse().join('/')}` : group.day, title: group.name, items: group.items }));
  if (routine.items.length) {
    const headings = groups.length ? ['Ejercicios sin grupo'] : days;
    sections.push(...headings.map(heading => ({ heading, title: routine.name, items: routine.items })));
  }
  if (!sections.length) throw new Error('Elige un día y añade ejercicios a la rutina.');

  const illustrations = new Map<string, Promise<Pick<PdfRow, 'image' | 'imageRatio'>>>();
  const pdfSections = await Promise.all(sections.map(async ({ heading, title, items }) => {
    const rows = await Promise.all(items.map(async (item,index) => {
      const exercise = exercises.find(entry => entry.id === item.exerciseId);
      if (!exercise) throw new Error('No se encontró un ejercicio de la rutina.');
      const illustration = illustrations.get(exercise.id) ?? loadIllustration(exercise.image);
      illustrations.set(exercise.id, illustration);
      return { ...item, pairLabel:supersetLabel(items,index)||undefined, exercise, visualNote:!exercise.illustration?'Ambos modelos pendientes':visualIllustration(exercise.image).male?'Masculina - piloto IA':visualIllustration(exercise.image).note.includes('pendiente')?'Femenina - alternativa':'Femenina - IA sin revisión', ...await illustration };
    }));
    return { heading, title, rows };
  }));
  const filename = routine.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  buildRoutinePdf(routine.name, pdfSections).save(`fitfinder-${filename || 'rutina'}.pdf`);
}
