// 5 màn SIÊU KHÓ: nhiều chặng nối nhau, rơi xuống là không lên lại được — sai thứ tự là phải chơi lại.
import { Builder, building, corridorGate, dropHole, shaftLift, type Level } from '../levelKit';

/**
 * Xuống hầm: cần gạt trên tầng thượng vừa mở cửa tầng giữa vừa đóng cửa tầng trệt.
 * Dudu phải gạt bật cho Bubu xuống, đợi Bubu đứng nút giữ cửa, rồi gạt tắt mới được xuống theo.
 */
function xuongHam(): Level {
  const b = building(3);
  b.spawn('dudu', 18, 10).spawn('bubu', 21, 10)
    .pool(9, 11, 3, 'L').lever('l1', 10, 10)
    .gem('fire', 5, 10).gem('ice', 26, 10);
  dropHole(b, 2, 33, 1);
  // Tầng giữa
  corridorGate(b, 1, 29, ['l1', 'p1']);
  dropHole(b, 1, 20, 1);
  b.pool(8, 17, 5, 'I').plate('p1', 4, 16)
    .gem('ice', 10, 16).gem('fire', 24, 16);
  // Tầng trệt
  corridorGate(b, 0, 16, ['l1'], true);
  corridorGate(b, 0, 12, ['p1', 'p2']);
  b.plate('p2', 8, 22)
    .gem('fire', 26, 22).gem('ice', 14, 22)
    .door('dudu', 2, 22).door('bubu', 5, 22);
  return b.build('Xuống hầm', 90, 'expert');
}

/**
 * Tháp đổi chỗ: Dudu ở dưới, nhà ở trên; Bubu ở trên, nhà ở dưới.
 * Bubu xuống tầng giữa đứng nút đưa Dudu lên, rồi gạt cần đưa Dudu lên tiếp —
 * nhưng cần gạt cũng đóng cửa giữa tầng, nên Dudu phải sang thang bên kia trước khi Bubu gạt.
 */
function thapDoiCho(): Level {
  const b = building(3);
  b.spawn('dudu', 30, 22).spawn('bubu', 30, 10);
  shaftLift(b, 36, 2, 0, 1, ['p1']);
  shaftLift(b, 2, 2, 1, 2, ['lX']);
  dropHole(b, 2, 33, 1);
  dropHole(b, 1, 12, 1);
  b.plate('p1', 30, 16).lever('lX', 20, 16);
  corridorGate(b, 1, 15, ['lX'], true);
  corridorGate(b, 2, 6, ['lX']);
  b.gem('fire', 24, 22).gem('ice', 8, 22).gem('fire', 25, 16).gem('ice', 18, 16)
    .gem('fire', 12, 10).gem('ice', 22, 10)
    .door('bubu', 4, 22).door('dudu', 8, 10);
  return b.build('Tháp đổi chỗ', 90, 'expert');
}

/** Ba chặng công tắc liền nhau, mỗi chặng đổi vai: người gạt cần — người đứng nút */
function congTacBa(): Level {
  return new Builder()
    .solid(1, 1, 38, 13)
    .spawn('dudu', 2, 22).spawn('bubu', 3, 22)
    // Chặng 1: Dudu gạt, Bubu giữ nút
    .pool(4, 23, 3, 'L').lever('l1', 5, 22)
    .gate(7, 14, 9, -9, ['l1', 'p1'])
    .pool(9, 23, 2, 'I').plate('p1', 9, 22)
    .gate(12, 14, 9, -9, ['l1'], { invert: true })
    // Chặng 2: Bubu gạt, Dudu giữ nút
    .pool(13, 23, 3, 'I').lever('l2', 14, 22)
    .gate(16, 14, 9, -9, ['l2', 'p2'])
    .pool(18, 23, 2, 'L').plate('p2', 18, 22)
    .gate(21, 14, 9, -9, ['l2'], { invert: true })
    // Chặng 3: Dudu gạt, Bubu giữ nút
    .pool(23, 23, 3, 'L').lever('l3', 24, 22)
    .gate(26, 14, 9, -9, ['l3', 'p3'])
    .pool(28, 23, 2, 'I').plate('p3', 28, 22)
    .gate(31, 14, 9, -9, ['l3'], { invert: true })
    .gem('fire', 5, 19).gem('ice', 9, 19).gem('ice', 14, 19).gem('fire', 18, 19)
    .gem('fire', 24, 19).gem('ice', 28, 19)
    .door('dudu', 33, 22).door('bubu', 36, 22)
    .build('Công tắc ba', 100, 'expert');
}

/** Hai cái bập bênh chồng lên nhau: lên tầng 1 rồi lên tiếp tầng 2 */
function bapBenhDoi(): Level {
  const b = building(3);
  b.spawn('dudu', 16, 22).spawn('bubu', 23, 22);
  shaftLift(b, 3, 2, 0, 1, ['p1', 'p2']);
  shaftLift(b, 35, 2, 0, 1, ['p1', 'p2'], true);
  b.plate('p1', 19, 22).pool(8, 23, 4, 'L').pool(27, 23, 4, 'I');
  shaftLift(b, 30, 2, 1, 2, ['p3', 'p4']);
  shaftLift(b, 8, 2, 1, 2, ['p3', 'p4'], true);
  b.plate('p2', 14, 16).plate('p3', 24, 16).plate('p4', 19, 10)
    .pool(20, 17, 1, 'G')
    .gem('fire', 9, 22).gem('ice', 28, 22).gem('fire', 12, 16).gem('ice', 27, 16)
    .gem('fire', 16, 10).gem('ice', 22, 10)
    .door('dudu', 13, 10).door('bubu', 25, 10);
  return b.build('Bập bênh đôi', 100, 'expert');
}

/**
 * Tổng duyệt: khoá chéo ở tầng trên rồi nhảy xuống tầng dưới.
 * Cần gạt của Dudu phải bật để Bubu xuống được, nhưng phải tắt để Bubu về được nhà.
 */
function tongDuyet(): Level {
  return new Builder()
    .solid(1, 1, 38, 1)
    .solid(1, 11, 38, 3)
    // Tầng trên
    .spawn('dudu', 18, 10).spawn('bubu', 21, 10)
    .gate(13, 7, 4, -4, ['lB'])
    .pool(5, 11, 3, 'L').lever('lD', 6, 10)
    .clear(2, 11, 3, 3)
    .gate(24, 7, 4, -4, ['lD'], { invert: true })
    .pool(26, 11, 4, 'I').lever('lB', 31, 10)
    .gate(33, 7, 4, -4, ['lD'])
    .clear(34, 11, 3, 3)
    // Tầng dưới
    .gate(9, 19, 4, -4, ['pR'])
    .gate(28, 19, 4, -4, ['lD'], { invert: true })
    .plate('pR', 31, 22)
    .solid(13, 20, 2, 1).solid(24, 20, 2, 1)
    .gem('fire', 6, 8).gem('ice', 28, 9).gem('fire', 16, 9).gem('ice', 22, 9)
    .gem('fire', 13, 19).gem('ice', 24, 19).gem('fire', 5, 21).gem('ice', 34, 21)
    .door('dudu', 17, 22).door('bubu', 21, 22)
    .build('Tổng duyệt', 100, 'expert');
}

export const EXPERT: Level[] = [xuongHam(), thapDoiCho(), congTacBa(), bapBenhDoi(), tongDuyet()];
