// 10 màn DỄ: làm quen từng thứ một — hồ, nút bấm, cần gạt, thang máy, cầu.
import { Builder, type Level } from '../levelKit';

/** Hồ của ai người nấy đi, cần gạt mở cửa */
function khoiDong(): Level {
  return new Builder()
    .solid(1, 18, 28, 1)
    .solid(29, 21, 2, 2)
    .pool(9, 23, 3, 'L')
    .pool(16, 23, 3, 'I')
    .spawn('dudu', 2, 22)
    .spawn('bubu', 4, 22)
    .gem('fire', 10, 22).gem('ice', 10, 20).gem('ice', 17, 22).gem('fire', 17, 20)
    .pool(14, 18, 2, 'G')
    .solid(11, 13, 28, 1)
    .solid(9, 16, 2, 2)
    .gem('fire', 22, 17).gem('ice', 5, 17)
    .lever('l1', 16, 12)
    .gate(26, 9, 4, -4, ['l1'], { speed: 3 })
    .solid(31, 11, 2, 2)
    .solid(1, 8, 30, 1)
    .gem('fire', 21, 12).gem('ice', 23, 12)
    .pool(14, 8, 2, 'L')
    .pool(18, 8, 2, 'I')
    .gem('fire', 6, 7).gem('ice', 9, 7)
    .door('dudu', 27, 7)
    .door('bubu', 29, 7)
    .build('Khởi động', 45, 'easy');
}

/** Hai người leo bậc thang, ai lội hồ nấy, nhảy qua hồ của người kia */
function haiNgaDuong(): Level {
  return new Builder()
    .spawn('dudu', 2, 22).spawn('bubu', 4, 22)
    .pool(8, 23, 3, 'L').pool(13, 23, 3, 'I').pool(19, 23, 2, 'G')
    .gem('fire', 9, 22).gem('ice', 14, 22)
    .solid(28, 20, 3, 1).gem('ice', 29, 18)
    .solid(33, 17, 5, 1).gem('fire', 35, 15)
    .solid(18, 14, 14, 1)
    .pool(27, 14, 2, 'L').pool(23, 14, 2, 'I')
    .gem('fire', 27, 12).gem('ice', 23, 12)
    .door('dudu', 19, 13).door('bubu', 21, 13)
    .build('Hai ngả đường', 35, 'easy');
}

/** Một người đứng nút giữ cửa, người kia qua rồi đứng nút bên kia giữ cửa lại */
function giuCuaGiup(): Level {
  return new Builder()
    .solid(1, 1, 38, 17)
    .spawn('dudu', 3, 22).spawn('bubu', 5, 22)
    .pool(8, 23, 2, 'L').pool(15, 23, 2, 'I')
    .gem('fire', 8, 22).gem('ice', 15, 22)
    .plate('p1', 11, 22)
    .gate(20, 18, 5, -5, ['p1', 'p2'])
    .plate('p2', 25, 22)
    .pool(29, 23, 1, 'G')
    .gem('fire', 23, 20).gem('ice', 29, 20)
    .door('dudu', 32, 22).door('bubu', 35, 22)
    .build('Giữ cửa giùm', 35, 'easy');
}

/** Leo zíc zắc, mỗi tầng một loại hồ */
function bacThangHo(): Level {
  return new Builder()
    .spawn('dudu', 2, 22).spawn('bubu', 4, 22)
    .pool(6, 23, 3, 'L').pool(12, 23, 3, 'I').pool(18, 23, 2, 'G')
    .gem('fire', 7, 22).gem('ice', 13, 22)
    .solid(26, 20, 12, 1).pool(30, 20, 2, 'L').gem('fire', 31, 19)
    .solid(14, 17, 10, 1).pool(18, 17, 2, 'G').gem('ice', 19, 15)
    .solid(2, 14, 10, 1).pool(5, 14, 2, 'I').gem('ice', 6, 13)
    .solid(14, 11, 12, 1).pool(17, 11, 2, 'L').pool(21, 11, 2, 'I')
    .gem('fire', 18, 10).gem('ice', 22, 10)
    .solid(28, 8, 10, 1).gem('fire', 33, 7)
    .door('dudu', 30, 7).door('bubu', 34, 7)
    .build('Bậc thang hồ', 45, 'easy');
}

/** Một người đứng nút giữ thang máy cho người kia */
function thangMay(): Level {
  return new Builder()
    .spawn('dudu', 2, 22)
    .spawn('bubu', 4, 22)
    .pool(7, 23, 2, 'L')
    .pool(29, 23, 2, 'I')
    .solid(11, 20, 3, 1).gem('fire', 12, 19)
    .solid(17, 20, 3, 1).gem('ice', 18, 19)
    .plate('p1', 24, 22)
    .lift(34, 22, 3, -14, ['p1', 'p2'])
    .gem('ice', 35, 15).gem('fire', 36, 12)
    .solid(1, 8, 33, 1)
    .plate('p2', 20, 7)
    .pool(12, 8, 2, 'G')
    .gem('fire', 10, 7).gem('ice', 16, 7)
    .door('dudu', 3, 7)
    .door('bubu', 6, 7)
    .build('Thang máy', 60, 'easy');
}

/** Dudu ở bên băng, Bubu ở bên lửa: phải đổi chỗ cho nhau (Dudu đi tầng trên, Bubu đi tầng dưới) */
function doiCho(): Level {
  return new Builder()
    .spawn('bubu', 3, 22).spawn('dudu', 34, 22)
    .pool(13, 23, 8, 'I')
    .solid(5, 17, 27, 1)
    .pool(10, 17, 8, 'L')
    .solid(33, 20, 3, 1)
    .gem('ice', 16, 22).gem('ice', 8, 21).gem('ice', 25, 21)
    .gem('fire', 13, 16).gem('fire', 34, 19).gem('fire', 22, 15)
    .door('dudu', 1, 22).door('bubu', 36, 22)
    .build('Đổi chỗ', 35, 'easy');
}

/** Gạt cần cho thang máy chở bạn lên, rồi bạn đứng nút trên cao kéo mình lên */
function canGatThangMay(): Level {
  return new Builder()
    .spawn('dudu', 3, 22).spawn('bubu', 6, 22)
    .pool(10, 23, 2, 'L').pool(15, 23, 2, 'I')
    .gem('fire', 10, 22).gem('ice', 15, 22)
    .lever('l1', 22, 22)
    .solid(1, 10, 29, 1)
    .lift(30, 23, 3, -13, ['l1', 'p1'])
    .gem('ice', 35, 21).gem('fire', 31, 15)
    .plate('p1', 25, 9)
    .pool(12, 10, 2, 'L').pool(17, 10, 2, 'I')
    .gem('fire', 12, 8).gem('ice', 17, 8)
    .door('dudu', 3, 9).door('bubu', 7, 9)
    .build('Cần gạt thang máy', 50, 'easy');
}

/** Hồ độc rộng: đứng nút thì cầu nổi lên */
function cauTam(): Level {
  return new Builder()
    .solid(1, 1, 38, 12)
    .spawn('dudu', 3, 22).spawn('bubu', 5, 22)
    .pool(15, 23, 8, 'G')
    .plate('p1', 10, 22)
    .lift(15, 24, 8, -2, ['p1', 'p2'])
    .plate('p2', 26, 22)
    .solid(7, 19, 3, 1).gem('fire', 8, 18)
    .solid(29, 19, 3, 1).gem('ice', 30, 18)
    .gem('fire', 17, 19).gem('ice', 20, 19)
    .door('dudu', 32, 22).door('bubu', 35, 22)
    .build('Cầu tạm', 40, 'easy');
}

/** Mỗi người bị nhốt một bên, cần gạt bên này mở cửa cho người bên kia */
function haiBenCanGat(): Level {
  return new Builder()
    .solid(1, 1, 38, 13)
    .spawn('dudu', 4, 22).spawn('bubu', 35, 22)
    .lever('l1', 9, 22)
    .lever('l2', 30, 22)
    .gate(13, 14, 9, -9, ['l2'])
    .gate(26, 14, 9, -9, ['l1'])
    .solid(2, 19, 3, 1).gem('fire', 3, 18)
    .solid(9, 20, 3, 1).gem('ice', 10, 19)
    .solid(35, 19, 3, 1).gem('ice', 36, 18)
    .solid(28, 20, 3, 1).gem('fire', 29, 19)
    .pool(19, 23, 1, 'G')
    .door('dudu', 16, 22).door('bubu', 21, 22)
    .build('Hai bên cần gạt', 40, 'easy');
}

/** Kim tự tháp: Dudu leo bên lửa, Bubu leo bên băng, gặp nhau trên đỉnh */
function kimTuThap(): Level {
  return new Builder()
    .spawn('dudu', 19, 22).spawn('bubu', 21, 22)
    .pool(12, 23, 4, 'L').pool(25, 23, 4, 'I')
    .gem('fire', 13, 22).gem('ice', 26, 22)
    .solid(2, 20, 4, 1).solid(6, 17, 4, 1).solid(2, 14, 4, 1).solid(7, 11, 10, 1)
    .solid(34, 20, 4, 1).solid(30, 17, 4, 1).solid(34, 14, 4, 1).solid(23, 11, 10, 1)
    .solid(17, 8, 6, 1)
    .pool(10, 11, 2, 'L').pool(27, 11, 2, 'I')
    .gem('fire', 8, 15).gem('ice', 31, 15).gem('fire', 10, 9).gem('ice', 28, 9)
    .gem('fire', 19, 6).gem('ice', 20, 6)
    .door('dudu', 17, 7).door('bubu', 21, 7)
    .build('Kim tự tháp', 40, 'easy');
}

export const EASY: Level[] = [
  khoiDong(), haiNgaDuong(), giuCuaGiup(), bacThangHo(), thangMay(),
  doiCho(), canGatThangMay(), cauTam(), haiBenCanGat(), kimTuThap(),
];
