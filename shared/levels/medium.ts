// 10 màn TRUNG BÌNH: phối hợp 2 người — giữ nút cho nhau, chở nhau bằng thang máy, đổi vai.
import { Builder, building, corridorGate, dropHole, type Level } from '../levelKit';

/** Dudu đứng nút mở cửa cho Bubu, Bubu gạt cần mở đường cho Dudu */
function cuaBiMat(): Level {
  return new Builder()
    .solid(1, 1, 38, 13)
    .solid(1, 18, 32, 1)
    .solid(33, 21, 2, 2)
    .spawn('dudu', 2, 22)
    .spawn('bubu', 2, 17)
    .pool(5, 23, 6, 'L')
    .pool(5, 18, 6, 'I')
    .plate('p1', 14, 22)
    .gate(20, 14, 4, -4, ['p1'])
    .lever('l1', 26, 17)
    .gate(18, 19, 4, 4, ['l1'], { speed: 3 })
    .gem('fire', 7, 22).gem('fire', 12, 21).gem('fire', 22, 22).gem('fire', 30, 21)
    .gem('ice', 7, 17).gem('ice', 13, 16).gem('ice', 16, 17).gem('ice', 23, 16)
    .door('dudu', 24, 17)
    .door('bubu', 28, 17)
    .build('Cửa bí mật', 60, 'medium');
}

/** Ba cửa nối tiếp: hai người thay nhau đứng nút, "chuyền" nhau qua từng cửa */
function chuyenTay(): Level {
  return new Builder()
    .solid(1, 1, 38, 15)
    .spawn('dudu', 2, 22).spawn('bubu', 4, 22)
    .plate('p1', 6, 22)
    .gate(10, 16, 7, -7, ['p1', 'p2'])
    .pool(12, 23, 1, 'L')
    .plate('p2', 14, 22)
    .gate(18, 16, 7, -7, ['p2', 'p3'])
    .pool(20, 23, 1, 'I')
    .plate('p3', 22, 22)
    .gate(26, 16, 7, -7, ['p3', 'p4'])
    .pool(28, 23, 1, 'G')
    .plate('p4', 30, 22)
    .gem('fire', 12, 22).gem('ice', 20, 22).gem('fire', 24, 19).gem('ice', 8, 19)
    .door('dudu', 33, 22).door('bubu', 36, 22)
    .build('Chuyền tay', 50, 'medium');
}

/** Bạn đứng nút dưới chở mình lên, rồi mình đứng nút trên kéo bạn lên */
function thangMayChoBan(): Level {
  return new Builder()
    .spawn('dudu', 3, 22).spawn('bubu', 5, 22)
    .pool(12, 23, 1, 'G')
    .gem('fire', 12, 20).gem('ice', 24, 20)
    .solid(1, 12, 30, 2)
    .plate('p1', 20, 22)
    .lift(32, 23, 3, -11, ['p1', 'p2'])
    .gem('ice', 33, 17)
    .plate('p2', 26, 11)
    .pool(18, 12, 4, 'L').gem('fire', 19, 11)
    .gem('fire', 11, 10)
    .door('dudu', 8, 11)
    .solid(35, 12, 4, 2)
    .pool(35, 12, 2, 'I').gem('ice', 35, 11)
    .door('bubu', 37, 11)
    .build('Chở nhau lên', 60, 'medium');
}

/** Cần gạt nằm sau cánh cửa: Bubu đi đường hầm nước băng vòng qua, gạt cần mở cửa cho Dudu */
function benKiaCanhCua(): Level {
  return new Builder()
    .solid(1, 1, 38, 10)
    .solid(1, 14, 38, 3)
    .clear(1, 14, 4, 3)
    .solid(3, 20, 2, 1)
    .solid(1, 17, 2, 1)
    .pool(10, 14, 16, 'I')
    .clear(33, 14, 2, 3)
    .spawn('dudu', 7, 22).spawn('bubu', 9, 22)
    .gate(25, 17, 6, 6, ['l1'])
    .lever('l1', 30, 22)
    .gem('fire', 2, 15).gem('fire', 14, 22).gem('fire', 28, 21)
    .gem('ice', 15, 13).gem('ice', 22, 12).gem('ice', 33, 18)
    .door('dudu', 35, 22).door('bubu', 37, 22)
    .build('Bên kia cánh cửa', 50, 'medium');
}

/** Cần gạt mở cửa này nhưng đóng cửa kia: Bubu phải ra ngoài trước khi Dudu gạt cần */
function cuaSap(): Level {
  return new Builder()
    .solid(1, 1, 38, 13)
    .spawn('dudu', 2, 22).spawn('bubu', 13, 22)
    .door('dudu', 5, 22)
    .pool(8, 23, 5, 'L')
    .lever('l1', 10, 22)
    .gate(15, 14, 9, -9, ['l1'], { invert: true })
    .solid(18, 20, 3, 1).solid(23, 17, 3, 1)
    .gate(28, 14, 9, -9, ['l1'])
    .gem('fire', 10, 19).gem('fire', 24, 15).gem('fire', 3, 19)
    .gem('ice', 19, 19).gem('ice', 31, 21).gem('ice', 13, 19)
    .door('bubu', 33, 22)
    .build('Cửa sập', 45, 'medium');
}

/** Đổi vai: nút của Bubu mở cửa cho Dudu, cần gạt của Dudu mở cửa cho Bubu */
function doiVai(): Level {
  return new Builder()
    .spawn('dudu', 16, 22).spawn('bubu', 23, 22)
    .solid(18, 20, 4, 1)
    .solid(4, 17, 14, 1).solid(22, 17, 14, 1)
    .pool(8, 23, 5, 'I').plate('p1', 3, 22)
    .pool(27, 23, 5, 'L').lever('l1', 35, 22)
    .gate(12, 13, 4, -4, ['p1'])
    .gate(27, 13, 4, -4, ['l1'])
    .gem('ice', 10, 22).gem('fire', 29, 22).gem('ice', 5, 21).gem('fire', 34, 21)
    .gem('fire', 15, 15).gem('ice', 24, 15)
    .door('dudu', 6, 16).door('bubu', 32, 16)
    .build('Đổi vai', 60, 'medium');
}

/** Thang máy "ngược": bình thường ở trên, đứng nút thì nó đi xuống */
function thangMayNguoc(): Level {
  return new Builder()
    .spawn('dudu', 3, 22).spawn('bubu', 6, 22)
    .pool(11, 23, 2, 'L').pool(16, 23, 2, 'I')
    .gem('fire', 11, 22).gem('ice', 16, 22)
    .solid(1, 10, 30, 2)
    .lift(32, 23, 3, -13, ['p1', 'p2'], { invert: true })
    .plate('p1', 24, 22)
    .plate('p2', 26, 9)
    .gem('fire', 33, 15).gem('ice', 36, 20)
    .pool(14, 10, 2, 'L').pool(19, 10, 2, 'I')
    .gem('fire', 14, 8).gem('ice', 19, 8)
    .door('dudu', 4, 9).door('bubu', 8, 9)
    .build('Thang máy ngược', 60, 'medium');
}

/** Cầu qua hồ độc chỉ nổi khi có người đứng nút; cần gạt bên kia mở cửa về nhà cho Dudu */
function cauVaCong(): Level {
  return new Builder()
    .solid(1, 1, 38, 11)
    .spawn('dudu', 9, 22).spawn('bubu', 11, 22)
    .gate(6, 12, 11, -11, ['l1'])
    .door('dudu', 2, 22)
    .plate('p1', 14, 22)
    .pool(17, 23, 9, 'G')
    .lift(17, 24, 9, -2, ['p1', 'p2'])
    .plate('p2', 29, 22)
    .lever('l1', 35, 22)
    .solid(30, 20, 3, 1)
    .gem('fire', 20, 19).gem('ice', 23, 19).gem('fire', 4, 20).gem('ice', 31, 19)
    .door('bubu', 32, 22)
    .build('Cầu và cổng', 55, 'medium');
}

/** Hai thang máy, mỗi người giữ nút cho người kia */
function haiThangMay(): Level {
  return new Builder()
    .spawn('dudu', 18, 22)
    .spawn('bubu', 21, 22)
    .pool(8, 23, 3, 'L')
    .pool(25, 23, 3, 'I')
    .gem('fire', 9, 22).gem('ice', 26, 22)
    .solid(13, 20, 3, 1).gem('fire', 14, 19)
    .solid(22, 20, 2, 1).gem('ice', 22, 19)
    .plate('pA', 30, 22)
    .lift(2, 22, 3, -14, ['pA'])
    .lift(35, 22, 3, -14, ['pB'])
    .gem('ice', 3, 15).gem('fire', 36, 15)
    .solid(5, 8, 30, 1)
    .plate('pB', 7, 7)
    .pool(12, 8, 2, 'G')
    .pool(18, 8, 2, 'L')
    .pool(22, 8, 2, 'I')
    .gem('fire', 13, 6).gem('ice', 19, 7).gem('fire', 23, 7)
    .door('dudu', 25, 7)
    .door('bubu', 28, 7)
    .build('Hai thang máy', 75, 'medium');
}

/** Toà nhà 3 tầng, chỉ rơi xuống được: Dudu phải nhớ gạt cần trước khi nhảy xuống tầng dưới */
function motChieu(): Level {
  const b = building(3);
  b.spawn('dudu', 18, 10).spawn('bubu', 21, 10)
    .pool(10, 11, 5, 'L').pool(25, 11, 5, 'I')
    .gem('fire', 12, 10).gem('ice', 27, 10);
  dropHole(b, 2, 5);
  dropHole(b, 2, 33);
  // Tầng giữa: tường ngăn đôi
  b.solid(20, 14, 1, 3)
    .lever('l1', 12, 16).gem('fire', 15, 16)
    .plate('p1', 26, 16).gem('ice', 30, 16);
  dropHole(b, 1, 2);
  dropHole(b, 1, 36);
  // Tầng trệt: cửa ra
  corridorGate(b, 0, 9, ['p1']);
  corridorGate(b, 0, 30, ['l1']);
  b.gem('fire', 6, 22).gem('ice', 33, 22)
    .door('dudu', 14, 22).door('bubu', 24, 22);
  return b.build('Một chiều', 60, 'medium');
}

export const MEDIUM: Level[] = [
  chuyenTay(), cuaBiMat(), thangMayChoBan(), benKiaCanhCua(), cuaSap(),
  doiVai(), haiThangMay(), thangMayNguoc(), cauVaCong(), motChieu(),
];
