// 19 màn SIÊU KHÓ bổ sung: toà nhà 3–4 tầng, nhiều công tắc, cửa trượt, thang máy đan vào nhau.
// Mỗi màn đã được bộ giải kiểm tra: giải được, lời giải dài, và mọi công tắc / cửa / thang máy đều có vai trò.
import { building, corridorGate, dropHole, shaftLift, type Level } from '../levelKit';

/** 1. 3 tầng · 3 thang máy · 3 cửa · lời giải 16 bước */
function m01(): Level {
  const b = building(3);
  shaftLift(b, 6, 2, 0, 1, ['l1'], true);
  shaftLift(b, 17, 2, 1, 2, ['p1'], true);
  shaftLift(b, 30, 2, 1, 2, ['l1']);
  dropHole(b, 1, 33, 2);
  b.pool(9, 11, 3, 'I').plate('p1', 6, 10).lever('l1', 2, 22);
  corridorGate(b, 2, 26, ['l1', 'p1']);
  corridorGate(b, 0, 26, ['p1'], true);
  corridorGate(b, 0, 19, ['p1']);
  b.spawn('dudu', 2, 10).spawn('bubu', 14, 16)
    .door('dudu', 12, 22).door('bubu', 15, 22)
    .gem('fire', 38, 21).gem('fire', 3, 21).gem('ice', 38, 21).gem('ice', 36, 9).gem('ice', 2, 21);
  return b.build('Ma trận', 124, 'expert');
}

/** 2. 3 tầng · 3 thang máy · 1 cửa · lời giải 16 bước */
function m02(): Level {
  const b = building(3);
  shaftLift(b, 28, 2, 0, 1, ['p5x11']);
  shaftLift(b, 12, 2, 0, 1, ['l3x61', 'p4x66']);
  shaftLift(b, 9, 2, 1, 2, ['p4x66']);
  b.plate('p4x66', 35, 16).plate('p4x8', 32, 22).plate('p5x11', 22, 16).lever('l3x61', 18, 22);
  corridorGate(b, 1, 19, ['p4x8']);
  b.spawn('dudu', 25, 22).spawn('bubu', 9, 22)
    .door('dudu', 15, 10).door('bubu', 31, 16)
    .gem('fire', 3, 9).gem('fire', 37, 9).gem('fire', 14, 15).gem('ice', 38, 9).gem('ice', 2, 9);
  return b.build('Pháo đài băng', 124, 'expert');
}

/** 3. 4 tầng · 3 thang máy · 1 cửa · lời giải 16 bước */
function m03(): Level {
  const b = building(4);
  shaftLift(b, 4, 2, 0, 1, ['l1'], true);
  shaftLift(b, 32, 2, 0, 1, ['p2']);
  shaftLift(b, 29, 2, 2, 3, ['l2x85'], true);
  dropHole(b, 2, 26, 2);
  dropHole(b, 3, 4, 2);
  b.pool(24, 23, 2, 'L').plate('p2', 8, 16).lever('l1', 20, 22).lever('l2x85', 19, 16);
  corridorGate(b, 1, 27, ['l2x85']);
  b.spawn('dudu', 13, 4).spawn('bubu', 17, 22)
    .door('dudu', 22, 4).door('bubu', 21, 10)
    .gem('fire', 37, 21).gem('fire', 1, 15).gem('ice', 38, 3).gem('ice', 1, 9).gem('ice', 36, 15);
  return b.build('Núi lửa ngủ', 124, 'expert');
}

/** 4. 3 tầng · 3 thang máy · 3 cửa · lời giải 16 bước */
function m04(): Level {
  const b = building(3);
  shaftLift(b, 8, 2, 0, 1, ['l1', 'p1']);
  shaftLift(b, 31, 2, 0, 1, ['p1'], true);
  shaftLift(b, 4, 2, 1, 2, ['l1']);
  b.plate('p1', 36, 22).lever('l1', 37, 16);
  corridorGate(b, 0, 25, ['p1', 'l1']);
  corridorGate(b, 0, 22, ['p1'], true);
  corridorGate(b, 0, 18, ['l1'], true);
  b.spawn('dudu', 29, 22).spawn('bubu', 2, 22)
    .door('dudu', 26, 16).door('bubu', 13, 10)
    .gem('fire', 2, 9).gem('fire', 37, 9).gem('ice', 38, 9).gem('ice', 1, 9);
  return b.build('Thang máy ma', 124, 'expert');
}

/** 5. 3 tầng · 2 thang máy · 3 cửa · lời giải 16 bước */
function m05(): Level {
  const b = building(3);
  shaftLift(b, 22, 2, 0, 1, ['p1', 'l2']);
  shaftLift(b, 28, 2, 1, 2, ['p2', 'p1']);
  dropHole(b, 1, 12, 2);
  b.plate('p1', 32, 22).plate('p2', 20, 10).lever('l1', 8, 16).lever('l2', 37, 16);
  corridorGate(b, 0, 12, ['l1', 'p2']);
  corridorGate(b, 0, 37, ['p2', 'p1']);
  corridorGate(b, 2, 12, ['l1', 'p2']);
  b.spawn('dudu', 6, 22).spawn('bubu', 25, 22)
    .door('dudu', 8, 10).door('bubu', 36, 10)
    .gem('fire', 38, 9).gem('fire', 4, 9).gem('ice', 2, 9).gem('ice', 38, 9).gem('ice', 14, 15);
  return b.build('Mê cung bốn tầng', 124, 'expert');
}

/** 6. 4 tầng · 3 thang máy · 1 cửa · lời giải 16 bước */
function m06(): Level {
  const b = building(4);
  shaftLift(b, 25, 2, 0, 1, ['l1', 'p1']);
  shaftLift(b, 21, 2, 1, 2, ['p1'], true);
  shaftLift(b, 10, 2, 2, 3, ['p1'], true);
  b.plate('p1', 29, 16).lever('l1', 36, 22);
  corridorGate(b, 0, 16, ['l1']);
  b.spawn('dudu', 29, 22).spawn('bubu', 7, 22)
    .door('dudu', 33, 16).door('bubu', 18, 4)
    .gem('fire', 1, 3).gem('fire', 36, 9).gem('fire', 5, 15).gem('ice', 37, 3).gem('ice', 32, 15);
  return b.build('Tháp đồng hồ', 124, 'expert');
}

/** 7. 3 tầng · 3 thang máy · 3 cửa · lời giải 17 bước */
function m07(): Level {
  const b = building(3);
  shaftLift(b, 28, 2, 0, 1, ['p1'], true);
  shaftLift(b, 12, 2, 0, 1, ['l1'], true);
  shaftLift(b, 32, 2, 1, 2, ['l4x45']);
  b.plate('p1', 25, 16).lever('l1', 36, 22).lever('l2', 25, 22).lever('l4x98', 6, 22).lever('l4x45', 5, 16);
  corridorGate(b, 1, 22, ['l1', 'l2']);
  corridorGate(b, 2, 19, ['l4x98']);
  corridorGate(b, 2, 26, ['l4x45', 'p1'], true);
  b.spawn('dudu', 33, 22).spawn('bubu', 16, 22)
    .door('dudu', 11, 10).door('bubu', 9, 16)
    .gem('fire', 1, 9).gem('fire', 37, 9).gem('fire', 18, 15).gem('ice', 38, 9).gem('ice', 2, 9);
  return b.build('Hầm mỏ', 128, 'expert');
}

/** 8. 4 tầng · 4 thang máy · 1 cửa · lời giải 17 bước */
function m08(): Level {
  const b = building(4);
  shaftLift(b, 15, 2, 0, 1, ['p1'], true);
  shaftLift(b, 8, 2, 1, 2, ['p1']);
  shaftLift(b, 18, 2, 0, 1, ['l1x86']);
  shaftLift(b, 15, 2, 2, 3, ['p1', 'l1x86'], true);
  dropHole(b, 1, 27, 1);
  b.plate('p1', 29, 16).lever('l1x86', 34, 22);
  corridorGate(b, 1, 24, ['p1']);
  b.spawn('dudu', 19, 10).spawn('bubu', 32, 16)
    .door('dudu', 8, 22).door('bubu', 28, 4)
    .gem('fire', 38, 21).gem('fire', 38, 3).gem('fire', 1, 21).gem('ice', 1, 3).gem('ice', 1, 21).gem('ice', 38, 3);
  return b.build('Lò luyện', 128, 'expert');
}

/** 9. 3 tầng · 2 thang máy · 1 cửa · lời giải 17 bước */
function m09(): Level {
  const b = building(3);
  shaftLift(b, 22, 2, 0, 1, ['l1']);
  shaftLift(b, 28, 2, 1, 2, ['p2', 'p1']);
  dropHole(b, 1, 12, 2);
  b.pool(28, 23, 3, 'L').plate('p1', 33, 22).plate('p2', 17, 10).lever('l1', 9, 16);
  corridorGate(b, 0, 12, ['l1']);
  b.spawn('dudu', 2, 22).spawn('bubu', 25, 22)
    .door('dudu', 3, 10).door('bubu', 34, 10)
    .gem('fire', 37, 9).gem('fire', 37, 21).gem('fire', 20, 15).gem('ice', 2, 9).gem('ice', 36, 9).gem('ice', 14, 15);
  return b.build('Kho đông lạnh', 128, 'expert');
}

/** 10. 3 tầng · 3 thang máy · 1 cửa · lời giải 17 bước */
function m10(): Level {
  const b = building(3);
  shaftLift(b, 3, 2, 0, 1, ['l2x27']);
  shaftLift(b, 25, 2, 0, 1, ['p1', 'l2x27'], true);
  shaftLift(b, 31, 2, 1, 2, ['p1', 'l1']);
  dropHole(b, 2, 25, 1);
  dropHole(b, 1, 21, 2);
  b.pool(10, 11, 3, 'L').plate('p1', 13, 16).lever('l1', 19, 22).lever('l2x27', 31, 22);
  corridorGate(b, 2, 18, ['l1']);
  b.spawn('dudu', 29, 16).spawn('bubu', 2, 10)
    .door('dudu', 22, 10).door('bubu', 6, 16)
    .gem('fire', 1, 9).gem('fire', 7, 21).gem('fire', 38, 9).gem('ice', 37, 21).gem('ice', 20, 15).gem('ice', 1, 21);
  return b.build('Cung điện băng', 128, 'expert');
}

/** 11. 4 tầng · 4 thang máy · 2 cửa · lời giải 17 bước */
function m11(): Level {
  const b = building(4);
  shaftLift(b, 34, 2, 0, 1, ['p1', 'p2'], true);
  shaftLift(b, 24, 2, 0, 1, ['p2'], true);
  shaftLift(b, 9, 2, 1, 2, ['p1']);
  shaftLift(b, 13, 2, 2, 3, ['p1']);
  b.plate('p1', 3, 16).plate('p2', 11, 22);
  corridorGate(b, 1, 21, ['p1', 'p2']);
  corridorGate(b, 0, 20, ['p1']);
  b.spawn('dudu', 15, 22).spawn('bubu', 31, 22)
    .door('dudu', 6, 16).door('bubu', 4, 4)
    .gem('fire', 38, 3).gem('fire', 2, 9).gem('ice', 1, 3).gem('ice', 7, 15);
  return b.build('Địa ngục lửa', 128, 'expert');
}

/** 12. 3 tầng · 3 thang máy · 1 cửa · lời giải 17 bước */
function m12(): Level {
  const b = building(3);
  shaftLift(b, 35, 2, 0, 1, ['l4x74'], true);
  shaftLift(b, 10, 2, 0, 1, ['l3x7'], true);
  shaftLift(b, 21, 2, 1, 2, ['l3x7'], true);
  b.lever('l3x7', 32, 16).lever('l4x96', 37, 10).lever('l4x74', 25, 16);
  corridorGate(b, 1, 28, ['l4x96']);
  b.spawn('dudu', 4, 16).spawn('bubu', 24, 22)
    .door('dudu', 29, 22).door('bubu', 12, 10)
    .gem('fire', 38, 9).gem('fire', 29, 21).gem('ice', 1, 9).gem('ice', 38, 9).gem('ice', 14, 15);
  return b.build('Vòng xoáy', 128, 'expert');
}

/** 13. 4 tầng · 3 thang máy · 1 cửa · lời giải 17 bước */
function m13(): Level {
  const b = building(4);
  shaftLift(b, 34, 2, 0, 1, ['l4x31'], true);
  shaftLift(b, 31, 2, 1, 2, ['l4x75'], true);
  shaftLift(b, 7, 2, 2, 3, ['l4x82']);
  dropHole(b, 1, 5, 1);
  b.lever('l4x31', 3, 22).lever('l4x82', 15, 22).lever('l4x75', 31, 22);
  corridorGate(b, 0, 19, ['l4x82']);
  b.spawn('dudu', 22, 22).spawn('bubu', 17, 10)
    .door('dudu', 22, 4).door('bubu', 11, 22)
    .gem('fire', 1, 3).gem('fire', 37, 9).gem('ice', 38, 21).gem('ice', 38, 3).gem('ice', 1, 21);
  return b.build('Cao ốc', 128, 'expert');
}

/** 14. 3 tầng · 2 thang máy · 1 cửa · lời giải 17 bước */
function m14(): Level {
  const b = building(3);
  shaftLift(b, 22, 2, 0, 1, ['l3x26', 'l1'], true);
  shaftLift(b, 28, 2, 1, 2, ['p2', 'p1'], true);
  dropHole(b, 1, 12, 2);
  b.plate('p1', 33, 22).plate('p2', 18, 10).lever('l1', 9, 16).lever('l3x26', 30, 22);
  corridorGate(b, 0, 12, ['l1'], true);
  b.spawn('dudu', 2, 22).spawn('bubu', 25, 22)
    .door('dudu', 31, 10).door('bubu', 36, 10)
    .gem('fire', 38, 9).gem('fire', 1, 9).gem('ice', 1, 9).gem('ice', 38, 9).gem('ice', 12, 15);
  return b.build('Nhà ga ngầm', 128, 'expert');
}

/** 15. 3 tầng · 3 thang máy · 1 cửa · lời giải 18 bước */
function m15(): Level {
  const b = building(3);
  shaftLift(b, 15, 2, 0, 1, ['p2', 'l1'], true);
  shaftLift(b, 29, 2, 1, 2, ['l1', 'p1']);
  shaftLift(b, 10, 2, 1, 2, ['p1']);
  b.pool(20, 17, 3, 'I').plate('p1', 29, 22).plate('p2', 12, 22).lever('l1', 36, 16).lever('l2', 2, 22);
  corridorGate(b, 0, 26, ['l2']);
  b.spawn('dudu', 22, 22).spawn('bubu', 35, 10)
    .door('dudu', 14, 10).door('bubu', 7, 16)
    .gem('fire', 3, 9).gem('fire', 38, 9).gem('fire', 12, 15).gem('ice', 1, 21).gem('ice', 18, 15);
  return b.build('Bánh răng', 132, 'expert');
}

/** 16. 3 tầng · 3 thang máy · 2 cửa · lời giải 18 bước */
function m16(): Level {
  const b = building(3);
  shaftLift(b, 28, 2, 0, 1, ['l1x99', 'l3x26']);
  shaftLift(b, 8, 2, 0, 1, ['l3x26'], true);
  shaftLift(b, 5, 2, 1, 2, ['l1x99']);
  dropHole(b, 2, 22, 1);
  b.pool(20, 17, 3, 'L').plate('p2', 35, 22).lever('l1x99', 5, 22).lever('l3x26', 33, 10);
  corridorGate(b, 1, 14, ['p2']);
  corridorGate(b, 2, 29, ['l3x26', 'l1x99'], true);
  b.spawn('dudu', 34, 16).spawn('bubu', 24, 16)
    .door('dudu', 22, 22).door('bubu', 18, 10)
    .gem('fire', 1, 9).gem('fire', 10, 21).gem('ice', 2, 9).gem('ice', 1, 21);
  return b.build('Khoá mật mã', 132, 'expert');
}

/** 17. 3 tầng · 2 thang máy · 1 cửa · lời giải 19 bước */
function m17(): Level {
  const b = building(3);
  shaftLift(b, 4, 2, 0, 1, ['l2x23'], true);
  shaftLift(b, 32, 2, 0, 1, ['l3x24']);
  dropHole(b, 2, 26, 2);
  dropHole(b, 2, 34, 1);
  b.lever('l2x23', 14, 22).lever('l2x70', 19, 16).lever('l3x24', 36, 16);
  corridorGate(b, 1, 27, ['l2x70', 'l2x23']);
  b.spawn('dudu', 19, 22).spawn('bubu', 30, 22)
    .door('dudu', 15, 10).door('bubu', 21, 10)
    .gem('fire', 38, 9).gem('fire', 1, 15).gem('ice', 3, 9).gem('ice', 37, 9);
  return b.build('Phòng thí nghiệm', 136, 'expert');
}

/** 18. 3 tầng · 3 thang máy · 1 cửa · lời giải 19 bước */
function m18(): Level {
  const b = building(3);
  shaftLift(b, 34, 2, 0, 1, ['p1'], true);
  shaftLift(b, 12, 2, 0, 1, ['l4x12']);
  shaftLift(b, 24, 2, 1, 2, ['p1', 'l1']);
  dropHole(b, 1, 22, 1);
  b.pool(16, 23, 2, 'L').pool(17, 17, 3, 'I').plate('p1', 2, 22).lever('l1', 5, 16).lever('l3x69', 9, 16).lever('l4x12', 35, 10);
  corridorGate(b, 1, 30, ['l3x69']);
  b.spawn('dudu', 28, 22).spawn('bubu', 11, 10)
    .door('dudu', 20, 10).door('bubu', 22, 22)
    .gem('fire', 1, 9).gem('fire', 38, 9).gem('ice', 38, 21).gem('ice', 1, 21);
  return b.build('Nút thắt', 136, 'expert');
}

/** 19. 4 tầng · 4 thang máy · 4 cửa · lời giải 21 bước */
function m19(): Level {
  const b = building(4);
  shaftLift(b, 15, 2, 0, 1, ['p1'], true);
  shaftLift(b, 8, 2, 1, 2, ['p1', 'l1x83'], true);
  shaftLift(b, 18, 2, 0, 1, ['p1']);
  shaftLift(b, 36, 2, 2, 3, ['l1x83'], true);
  b.plate('p1', 29, 16).lever('l1x83', 35, 16);
  corridorGate(b, 1, 24, ['p1'], true);
  corridorGate(b, 2, 12, ['p1']);
  corridorGate(b, 2, 21, ['p1'], true);
  corridorGate(b, 2, 24, ['p1']);
  b.spawn('dudu', 6, 16).spawn('bubu', 21, 16)
    .door('dudu', 12, 22).door('bubu', 2, 4)
    .gem('fire', 38, 3).gem('fire', 38, 21).gem('ice', 1, 3).gem('ice', 1, 21).gem('ice', 38, 3);
  return b.build('Ván cờ cân não', 144, 'expert');
}

export const EXPERT_PLUS: Level[] = [
  m01(), m02(), m03(), m04(), m05(), m06(), m07(), m08(), m09(), m10(),
  m11(), m12(), m13(), m14(), m15(), m16(), m17(), m18(), m19(),
];
