// 5 màn KHÓ: khó ở cách nghĩ — thứ tự gạt cần, ai đứng nút, ai đi trước. Nhảy không khó.
import { Builder, building, dropHole, shaftLift, type Level } from '../levelKit';

/**
 * Cần gạt mở cửa này nhưng đóng cửa kia (cửa đảo ngược).
 * Chặng 1: Dudu gạt cần, Bubu đứng nút giữ cửa. Chặng 2: đổi vai.
 */
function congTacDoi(): Level {
  return new Builder()
    .solid(1, 1, 38, 13)
    .spawn('dudu', 2, 22).spawn('bubu', 3, 22)
    // Chặng 1
    .pool(4, 23, 3, 'L').lever('lA', 5, 22)
    .gate(8, 14, 9, -9, ['lA', 'p1'])
    .pool(11, 23, 2, 'I').plate('p1', 11, 22)
    .gate(15, 14, 9, -9, ['lA'], { invert: true })
    // Chặng 2
    .pool(18, 23, 3, 'I').lever('lC', 19, 22)
    .gate(23, 14, 9, -9, ['lC', 'p2'])
    .pool(26, 23, 2, 'L').plate('p2', 26, 22)
    .gate(30, 14, 9, -9, ['lC'], { invert: true })
    .gem('fire', 5, 19).gem('ice', 11, 19).gem('ice', 19, 19).gem('fire', 26, 19)
    .gem('fire', 13, 19).gem('ice', 28, 19)
    .door('dudu', 32, 22).door('bubu', 35, 22)
    .build('Công tắc đôi', 70, 'hard');
}

/** Bập bênh: cùng một nút làm thang máy bên này lên, thang máy bên kia xuống */
function bapBenh(): Level {
  const b = building(2);
  b.spawn('dudu', 16, 22).spawn('bubu', 22, 22);
  shaftLift(b, 3, 2, 0, 1, ['p1', 'p2']);
  shaftLift(b, 35, 2, 0, 1, ['p1', 'p2'], true);
  b.plate('p1', 19, 22).plate('p2', 19, 16)
    .pool(8, 23, 4, 'L').pool(27, 23, 4, 'I')
    .gem('fire', 9, 22).gem('ice', 28, 22).gem('fire', 13, 16).gem('ice', 25, 16)
    .door('dudu', 8, 16).door('bubu', 29, 16);
  return b.build('Bập bênh', 70, 'hard');
}

/** Dudu ở tầng trên, Bubu ở tầng dưới, cửa thì ngược lại: Dudu phải ở lại tầng giữa đưa Bubu lên rồi mới xuống */
function doiTang(): Level {
  const b = building(3);
  b.spawn('dudu', 6, 10).spawn('bubu', 31, 22);
  dropHole(b, 2, 18, 1);
  shaftLift(b, 36, 2, 0, 1, ['p1']);
  shaftLift(b, 2, 2, 1, 2, ['p2']);
  b.plate('p1', 27, 16).plate('p2', 8, 16);
  dropHole(b, 1, 13, 1);
  b.gem('fire', 12, 10).gem('ice', 26, 10).gem('fire', 22, 16).gem('ice', 16, 16)
    .gem('fire', 8, 22).gem('ice', 26, 22)
    .door('dudu', 4, 22).door('bubu', 33, 10);
  return b.build('Đổi tầng', 75, 'hard');
}

/** Một cần gạt, hai thang máy ngược chiều nhau: thang của Bubu lên thì thang của Dudu xuống */
function motCanHaiThang(): Level {
  const b = building(2);
  b.spawn('dudu', 18, 22).spawn('bubu', 21, 22);
  shaftLift(b, 4, 2, 0, 1, ['l1', 'p2']);
  shaftLift(b, 34, 2, 0, 1, ['l1'], true);
  b.pool(11, 23, 3, 'L').lever('l1', 12, 22)
    .pool(27, 23, 3, 'I')
    .plate('p2', 24, 16)
    .gem('fire', 12, 21).gem('ice', 28, 22).gem('fire', 7, 16).gem('ice', 31, 16)
    .door('dudu', 10, 16).door('bubu', 28, 16);
  return b.build('Một cần hai thang', 75, 'hard');
}

/**
 * Khoá chéo: cần gạt của Bubu mở cửa vào nhà Dudu, cần gạt trong nhà Dudu mở cửa về nhà Bubu.
 * Gạt sai thứ tự là Bubu bị nhốt ngoài.
 */
function khoaCheo(): Level {
  return new Builder()
    .solid(1, 1, 38, 13)
    .door('dudu', 2, 22).lever('lD', 5, 22)
    .gate(8, 14, 9, -9, ['lB'])
    .spawn('dudu', 14, 22).spawn('bubu', 17, 22)
    .solid(11, 20, 3, 1).solid(16, 17, 3, 1)
    .gate(23, 14, 9, -9, ['lD'], { invert: true })
    .pool(25, 23, 4, 'I')
    .lever('lB', 30, 22)
    .gate(32, 14, 9, -9, ['lD'])
    .gate(34, 14, 9, -9, ['lB'], { invert: true })
    .gem('fire', 4, 19).gem('fire', 12, 19).gem('ice', 17, 16).gem('ice', 27, 21)
    .gem('fire', 16, 20).gem('ice', 30, 19)
    .door('bubu', 36, 22)
    .build('Khoá chéo', 60, 'hard');
}

export const HARD: Level[] = [congTacDoi(), bapBenh(), doiTang(), motCanHaiThang(), khoaCheo()];
