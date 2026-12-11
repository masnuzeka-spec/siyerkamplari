import { getDayLabel, showToast } from './utils.js';

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapLines(ctx, text, maxWidth) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function downloadCanvas(canvas, filename) {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }, 'image/png');
}

// Bölüm Ders ve Hatıra Kartı (PNG) — Temiz ve duasız tasarım
export async function downloadLessonCard(episode) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Arka plan: Derin gece-zümrüt
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#0D2B2C');
  grad.addColorStop(1, '#091E20');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Altın çift çerçeve
  ctx.strokeStyle = 'rgba(216, 168, 78, 0.72)';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.strokeStyle = 'rgba(216, 168, 78, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(50, 50, W - 100, H - 100);

  // Logo
  const logo = await loadImage('./assets/images/logo.png');
  if (logo) {
    ctx.drawImage(logo, W / 2 - 84, 72, 168, 168);
  }

  // Gün rozeti
  ctx.fillStyle = '#E0B25A';
  ctx.font = '700 24px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`EFENDİMİZ’İN (SAS) RAMAZANLARI  •  ${getDayLabel(episode.day).toUpperCase()}`, W / 2, 286);

  // Konu Başlığı
  ctx.fillStyle = '#FAF4E6';
  ctx.font = '700 52px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(episode.tema, W / 2, 356);

  // Alt Başlık
  ctx.fillStyle = '#D7CEBB';
  ctx.font = '500 25px Manrope, sans-serif';
  const titleLines = wrapLines(ctx, episode.title, W - 180);
  let y = 406;
  for (const line of titleLines.slice(0, 2)) {
    ctx.fillText(line, W / 2, y);
    y += 34;
  }

  // Ayırıcı ince çizgi
  ctx.strokeStyle = 'rgba(216, 168, 78, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(140, y + 14);
  ctx.lineTo(W - 140, y + 14);
  ctx.stroke();

  // Ders Maddeleri
  y += 66;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#E0B25A';
  ctx.font = '700 22px Manrope, sans-serif';
  ctx.fillText('HAYATIMIZA TAŞIYACAĞIMIZ DERSLER', 100, y);
  y += 42;

  episode.lessons.forEach((lesson, idx) => {
    // Numara dairesi
    ctx.fillStyle = 'rgba(224, 178, 90, 0.22)';
    ctx.beginPath();
    ctx.arc(118, y - 8, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F7E7C4';
    ctx.font = '800 18px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(idx + 1), 118, y - 2);

    // Ders metni
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F3EFE4';
    ctx.font = '500 24px Manrope, sans-serif';
    const lines = wrapLines(ctx, lesson, W - 260);
    for (const l of lines) {
      ctx.fillText(l, 152, y);
      y += 34;
    }
    y += 22;
  });

  // Günün Ameli Kutusu
  const boxY = Math.max(y + 10, 1020);
  ctx.fillStyle = 'rgba(224, 178, 90, 0.14)';
  ctx.fillRect(92, boxY, W - 184, 165);
  ctx.strokeStyle = 'rgba(224, 178, 90, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(92, boxY, W - 184, 165);

  ctx.fillStyle = '#E0B25A';
  ctx.font = '800 20px Manrope, sans-serif';
  ctx.fillText('GÜNÜN RAMAZAN AMELİ', 120, boxY + 40);

  ctx.fillStyle = '#FAF4E6';
  ctx.font = '500 22px Manrope, sans-serif';
  const actLines = wrapLines(ctx, episode.dailyAction, W - 240);
  let ay = boxY + 78;
  for (const l of actLines.slice(0, 3)) {
    ctx.fillText(l, 120, ay);
    ay += 31;
  }

  // Alt bilgi (Sadece uygulama ve bölüm adı)
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(215, 206, 187, 0.8)';
  ctx.font = '600 20px Manrope, sans-serif';
  ctx.fillText(`Efendimiz’in (sas) Ramazanları  •  Siyer Kampları`, W / 2, H - 72);

  downloadCanvas(canvas, `efendimizin-ramazanlari-gun-${episode.day}.png`);
  showToast('Ders kartı PNG olarak indirildi');
}

// İsimli Ramazan Kampı Tamamlama Belgesi (PNG)
export async function downloadCertificate(participantName, stats) {
  const name = String(participantName || '').trim() || 'Değerli Katılımcı';
  const W = 1400;
  const H = 990;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Sıcak kitap kağıdı zemin
  ctx.fillStyle = '#F7F1E3';
  ctx.fillRect(0, 0, W, H);

  // Zümrüt & Altın çerçeve
  ctx.strokeStyle = '#0F4A42';
  ctx.lineWidth = 14;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = '#B8862B';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  const logo = await loadImage('./assets/images/logo.png');
  if (logo) {
    ctx.drawImage(logo, W / 2 - 80, 82, 160, 160);
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0F4A42';
  ctx.font = '700 24px Manrope, sans-serif';
  ctx.fillText('SİYER KAMPLARI  •  EFENDİMİZ’İN (SAS) RAMAZANLARI', W / 2, 288);

  ctx.fillStyle = '#221C16';
  ctx.font = '700 66px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Başarı ve Katılım Belgesi', W / 2, 366);

  ctx.fillStyle = '#53483B';
  ctx.font = '500 24px Manrope, sans-serif';
  ctx.fillText('Bu belge, 31 Günlük Efendimiz’in (sas) Ramazanları Kampı’na göstermiş olduğu', W / 2, 434);
  ctx.fillText('gayret ve katılım sebebiyle takdim edilmiştir:', W / 2, 470);

  // Katılımcı Adı
  ctx.fillStyle = '#0F4A42';
  ctx.font = '700 64px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(name, W / 2, 568);

  ctx.strokeStyle = '#B8862B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 260, 592);
  ctx.lineTo(W / 2 + 260, 592);
  ctx.stroke();

  // İstatistikler
  ctx.fillStyle = '#3B3228';
  ctx.font = '600 24px Manrope, sans-serif';
  ctx.fillText(
    `Tamamlanan Bölüm: ${stats.readCount} / 31   •   Doğru Test Sorusu: ${stats.solvedCorrect} / 155`,
    W / 2,
    662
  );

  const today = new Date().toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  ctx.fillStyle = '#6D5F4F';
  ctx.font = '500 21px Manrope, sans-serif';
  ctx.fillText(`Düzenlenme Tarihi: ${today}`, W / 2, 740);

  ctx.fillStyle = '#0F4A42';
  ctx.font = '700 22px Manrope, sans-serif';
  ctx.fillText('Efendimiz’in (sas) Ramazanları • Siyer Kampları', W / 2, H - 96);

  downloadCanvas(canvas, `efendimizin-ramazanlari-belge.png`);
  showToast('Katılım belgesi PNG olarak indirildi');
}
