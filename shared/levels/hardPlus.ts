// 50 màn KHÓ bổ sung: toà nhà 2–3 tầng với thang máy, cửa trượt, nút bấm, cần gạt.
// Mỗi màn đã được bộ giải kiểm tra: giải được, lời giải dài, và mọi công tắc / cửa / thang máy đều có vai trò.
import { building, corridorGate, dropHole, shaftLift, type Level } from '../levelKit';

/** 1. 2 tầng · 1 thang máy · 1 cửa · lời giải 8 bước */
function m01(): Level {
  const b = building(2);
  shaftLift(b, 13, 2, 0, 1, ['p3', 'p2']);
  b.pool(9, 17, 3, 'L').pool(35, 23, 2, 'L').plate('p1', 35, 22).plate('p2', 32, 16).plate('p3', 28, 22);
  corridorGate(b, 0, 5, ['p1']);
  b.spawn('dudu', 11, 22).spawn('bubu', 2, 22)
    .door('dudu', 5, 16).door('bubu', 36, 16)
    .gem('fire', 38, 15).gem('fire', 2, 15).gem('ice', 36, 15).gem('ice', 28, 21).gem('ice', 12, 15);
  return b.build('Mê cung tầng', 82, 'hard');
}

/** 2. 2 tầng · 2 thang máy · 1 cửa · lời giải 8 bước */
function m02(): Level {
  const b = building(2);
  shaftLift(b, 18, 2, 0, 1, ['p3']);
  shaftLift(b, 32, 2, 0, 1, ['p1'], true);
  b.pool(36, 23, 2, 'L').pool(7, 17, 3, 'L').pool(15, 23, 2, 'L').plate('p1', 11, 16).plate('p2', 23, 22).plate('p3', 4, 22);
  corridorGate(b, 1, 23, ['p2']);
  b.spawn('dudu', 37, 16).spawn('bubu', 21, 16)
    .door('dudu', 29, 16).door('bubu', 14, 16)
    .gem('fire', 2, 21).gem('fire', 11, 15).gem('fire', 27, 21).gem('ice', 1, 21).gem('ice', 35, 21);
  return b.build('Thang máy lười', 82, 'hard');
}

/** 3. 2 tầng · 2 thang máy · 1 cửa · lời giải 8 bước */
function m03(): Level {
  const b = building(2);
  shaftLift(b, 16, 2, 0, 1, ['p1']);
  shaftLift(b, 23, 2, 0, 1, ['p2'], true);
  b.pool(6, 23, 2, 'I').pool(27, 17, 2, 'L').pool(34, 17, 3, 'I').plate('p1', 13, 22).plate('p2', 2, 16).lever('l1', 32, 22);
  corridorGate(b, 1, 8, ['l1']);
  b.spawn('dudu', 20, 22).spawn('bubu', 36, 22)
    .door('dudu', 30, 16).door('bubu', 5, 16)
    .gem('fire', 1, 15).gem('fire', 33, 15).gem('ice', 1, 15).gem('ice', 10, 21);
  return b.build('Nút bấm nhút nhát', 82, 'hard');
}

/** 4. 2 tầng · 1 thang máy · 1 cửa · lời giải 8 bước */
function m04(): Level {
  const b = building(2);
  shaftLift(b, 19, 2, 0, 1, ['p1', 'p2'], true);
  dropHole(b, 1, 36, 2);
  b.pool(30, 17, 3, 'I').pool(4, 23, 3, 'L').pool(15, 23, 2, 'L').plate('p1', 9, 16).plate('p2', 15, 22).lever('l1', 24, 22);
  corridorGate(b, 0, 11, ['l1']);
  b.spawn('dudu', 9, 22).spawn('bubu', 22, 22)
    .door('dudu', 22, 16).door('bubu', 13, 16)
    .gem('fire', 29, 15).gem('fire', 38, 21).gem('fire', 1, 15).gem('ice', 2, 15).gem('ice', 34, 15);
  return b.build('Hành lang lửa', 82, 'hard');
}

/** 5. 2 tầng · 2 thang máy · 1 cửa · lời giải 8 bước */
function m05(): Level {
  const b = building(2);
  shaftLift(b, 2, 2, 0, 1, ['p1']);
  shaftLift(b, 20, 2, 0, 1, ['l1']);
  dropHole(b, 1, 35, 2);
  b.pool(32, 23, 2, 'L').pool(24, 17, 2, 'L').pool(29, 17, 2, 'L').pool(12, 23, 2, 'L').plate('p1', 12, 22).lever('l1', 15, 16);
  corridorGate(b, 0, 6, ['p1']);
  b.spawn('dudu', 26, 22).spawn('bubu', 8, 22)
    .door('dudu', 10, 16).door('bubu', 17, 16)
    .gem('fire', 5, 15).gem('fire', 34, 15).gem('ice', 22, 15).gem('ice', 1, 15).gem('ice', 31, 21);
  return b.build('Hành lang băng', 82, 'hard');
}

/** 6. 3 tầng · 2 thang máy · 1 cửa · lời giải 8 bước */
function m06(): Level {
  const b = building(3);
  shaftLift(b, 28, 2, 0, 1, ['p1'], true);
  shaftLift(b, 36, 2, 1, 2, ['l1', 'p1'], true);
  dropHole(b, 1, 32, 2);
  b.pool(8, 17, 3, 'L').pool(6, 11, 2, 'L').plate('p1', 6, 10).lever('l1', 25, 16);
  corridorGate(b, 0, 33, ['p1']);
  b.spawn('dudu', 12, 22).spawn('bubu', 15, 22)
    .door('dudu', 21, 10).door('bubu', 18, 10)
    .gem('fire', 38, 9).gem('fire', 1, 9).gem('fire', 25, 15).gem('ice', 38, 9).gem('ice', 27, 15).gem('ice', 8, 9);
  return b.build('Giếng sâu', 82, 'hard');
}

/** 7. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m07(): Level {
  const b = building(2);
  shaftLift(b, 19, 2, 0, 1, ['p1']);
  shaftLift(b, 31, 2, 0, 1, ['p1', 'l1']);
  b.pool(5, 17, 3, 'I').pool(36, 23, 2, 'L').pool(22, 17, 2, 'I').plate('p1', 13, 22).lever('l1', 2, 16);
  corridorGate(b, 0, 26, ['l1']);
  b.spawn('dudu', 11, 22).spawn('bubu', 24, 22)
    .door('dudu', 28, 16).door('bubu', 16, 16)
    .gem('fire', 38, 15).gem('fire', 34, 21).gem('fire', 16, 15).gem('ice', 1, 15).gem('ice', 38, 15).gem('ice', 2, 21);
  return b.build('Gác xép', 86, 'hard');
}

/** 8. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m08(): Level {
  const b = building(2);
  shaftLift(b, 16, 2, 0, 1, ['p1']);
  shaftLift(b, 28, 2, 0, 1, ['l1', 'p1']);
  dropHole(b, 1, 23, 2);
  b.pool(3, 23, 2, 'I').pool(31, 23, 3, 'L').pool(19, 17, 3, 'L').pool(36, 17, 2, 'I').plate('p1', 36, 16).lever('l1', 36, 22);
  corridorGate(b, 0, 25, ['p1', 'l1'], true);
  b.spawn('dudu', 7, 22).spawn('bubu', 12, 22)
    .door('dudu', 8, 16).door('bubu', 32, 16)
    .gem('fire', 35, 15).gem('fire', 1, 15).gem('ice', 38, 15).gem('ice', 30, 21);
  return b.build('Tầng hầm bí mật', 86, 'hard');
}

/** 9. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m09(): Level {
  const b = building(2);
  shaftLift(b, 33, 2, 0, 1, ['p1', 'l2']);
  shaftLift(b, 5, 2, 0, 1, ['p1']);
  b.pool(12, 23, 3, 'L').pool(18, 23, 2, 'I').plate('p1', 18, 22).lever('l1', 22, 22).lever('l2', 30, 16);
  corridorGate(b, 1, 12, ['l1']);
  b.spawn('dudu', 8, 22).spawn('bubu', 28, 22)
    .door('dudu', 9, 16).door('bubu', 19, 16)
    .gem('fire', 38, 15).gem('fire', 32, 21).gem('fire', 1, 15).gem('ice', 9, 15).gem('ice', 38, 15).gem('ice', 1, 21);
  return b.build('Cửa sổ trời', 86, 'hard');
}

/** 10. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m10(): Level {
  const b = building(2);
  shaftLift(b, 14, 2, 0, 1, ['p1', 'l2']);
  shaftLift(b, 20, 2, 0, 1, ['l1']);
  dropHole(b, 1, 34, 2);
  b.pool(3, 23, 3, 'I').pool(25, 17, 2, 'I').pool(35, 23, 2, 'I').plate('p1', 31, 16).lever('l1', 10, 22).lever('l2', 10, 16);
  corridorGate(b, 1, 6, ['l2']);
  b.spawn('dudu', 29, 22).spawn('bubu', 27, 22)
    .door('dudu', 2, 16).door('bubu', 28, 16)
    .gem('fire', 1, 15).gem('fire', 24, 15).gem('fire', 6, 21).gem('ice', 2, 15).gem('ice', 32, 15).gem('ice', 6, 21);
  return b.build('Chìa khoá kép', 86, 'hard');
}

/** 11. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m11(): Level {
  const b = building(2);
  shaftLift(b, 21, 2, 0, 1, ['p2']);
  shaftLift(b, 28, 2, 0, 1, ['p1', 'p2']);
  b.pool(31, 23, 3, 'I').plate('p1', 6, 16).plate('p2', 25, 22).lever('l1', 25, 16);
  corridorGate(b, 1, 12, ['l1']);
  b.spawn('dudu', 17, 22).spawn('bubu', 15, 22)
    .door('dudu', 35, 16).door('bubu', 16, 16)
    .gem('fire', 36, 15).gem('fire', 2, 15).gem('ice', 38, 15).gem('ice', 1, 15).gem('ice', 35, 21);
  return b.build('Ca trực đêm', 86, 'hard');
}

/** 12. 3 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m12(): Level {
  const b = building(3);
  shaftLift(b, 15, 2, 0, 1, ['p3', 'p1']);
  shaftLift(b, 32, 2, 1, 2, ['p1']);
  dropHole(b, 1, 35, 2);
  b.pool(32, 23, 2, 'L').plate('p1', 23, 10).plate('p2', 36, 10).plate('p3', 3, 22);
  corridorGate(b, 2, 26, ['p2']);
  b.spawn('dudu', 30, 22).spawn('bubu', 16, 10)
    .door('dudu', 27, 22).door('bubu', 3, 16)
    .gem('fire', 1, 15).gem('fire', 38, 9).gem('fire', 24, 15).gem('ice', 38, 21).gem('ice', 1, 21).gem('ice', 26, 15);
  return b.build('Người giữ cửa', 86, 'hard');
}

/** 13. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m13(): Level {
  const b = building(2);
  shaftLift(b, 31, 2, 0, 1, ['p1']);
  shaftLift(b, 2, 2, 0, 1, ['l2']);
  b.pool(13, 23, 2, 'I').plate('p1', 6, 22).lever('l1', 10, 22).lever('l2', 25, 16);
  corridorGate(b, 0, 23, ['l1']);
  b.spawn('dudu', 17, 22).spawn('bubu', 20, 22)
    .door('dudu', 18, 16).door('bubu', 12, 16)
    .gem('fire', 38, 15).gem('fire', 1, 15).gem('ice', 1, 15).gem('ice', 37, 15).gem('ice', 38, 21);
  return b.build('Đổi ca', 86, 'hard');
}

/** 14. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m14(): Level {
  const b = building(2);
  shaftLift(b, 36, 2, 0, 1, ['p1']);
  shaftLift(b, 6, 2, 0, 1, ['l1']);
  b.pool(23, 23, 3, 'I').pool(13, 23, 2, 'I').plate('p1', 32, 22).lever('l1', 11, 16).lever('l2', 19, 22);
  corridorGate(b, 1, 25, ['l2']);
  b.spawn('dudu', 27, 22).spawn('bubu', 3, 22)
    .door('dudu', 17, 16).door('bubu', 22, 16)
    .gem('fire', 2, 15).gem('fire', 38, 15).gem('ice', 38, 15).gem('ice', 30, 21);
  return b.build('Lên xuống nhịp nhàng', 86, 'hard');
}

/** 15. 2 tầng · 1 thang máy · 1 cửa · lời giải 9 bước */
function m15(): Level {
  const b = building(2);
  shaftLift(b, 17, 2, 0, 1, ['p1', 'l1'], true);
  dropHole(b, 1, 23, 1);
  b.pool(36, 17, 2, 'I').pool(13, 23, 3, 'L').plate('p1', 31, 22).lever('l1', 27, 16);
  corridorGate(b, 1, 30, ['l1']);
  b.spawn('dudu', 34, 22).spawn('bubu', 20, 22)
    .door('dudu', 32, 16).door('bubu', 13, 16)
    .gem('fire', 1, 15).gem('fire', 10, 21).gem('ice', 1, 15).gem('ice', 38, 15);
  return b.build('Tháp canh', 86, 'hard');
}

/** 16. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m16(): Level {
  const b = building(2);
  shaftLift(b, 3, 2, 0, 1, ['l1']);
  shaftLift(b, 25, 2, 0, 1, ['p1'], true);
  b.pool(35, 17, 2, 'L').pool(28, 17, 3, 'L').plate('p1', 13, 16).lever('l1', 19, 22);
  corridorGate(b, 0, 8, ['p1', 'l1']);
  b.spawn('dudu', 29, 22).spawn('bubu', 11, 22)
    .door('dudu', 17, 16).door('bubu', 9, 16)
    .gem('fire', 1, 15).gem('fire', 37, 15).gem('fire', 5, 21).gem('ice', 27, 15).gem('ice', 1, 15).gem('ice', 38, 21);
  return b.build('Lò sưởi', 86, 'hard');
}

/** 17. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m17(): Level {
  const b = building(2);
  shaftLift(b, 4, 2, 0, 1, ['p1']);
  shaftLift(b, 25, 2, 0, 1, ['l1']);
  dropHole(b, 1, 34, 2);
  b.pool(11, 23, 2, 'I').pool(35, 23, 2, 'L').plate('p1', 35, 22).lever('l1', 18, 16);
  corridorGate(b, 1, 13, ['l1'], true);
  b.spawn('dudu', 16, 22).spawn('bubu', 21, 22)
    .door('dudu', 9, 16).door('bubu', 22, 16)
    .gem('fire', 32, 15).gem('fire', 7, 15).gem('ice', 1, 15).gem('ice', 33, 15);
  return b.build('Tủ lạnh khổng lồ', 86, 'hard');
}

/** 18. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m18(): Level {
  const b = building(2);
  shaftLift(b, 28, 2, 0, 1, ['p2']);
  shaftLift(b, 11, 2, 0, 1, ['p1']);
  b.pool(34, 17, 2, 'I').pool(17, 17, 3, 'I').pool(33, 23, 2, 'I').plate('p1', 33, 22).plate('p2', 2, 16).plate('p3', 14, 22);
  corridorGate(b, 0, 6, ['p3', 'p1']);
  b.spawn('dudu', 25, 22).spawn('bubu', 4, 22)
    .door('dudu', 6, 16).door('bubu', 24, 16)
    .gem('fire', 1, 15).gem('fire', 4, 21).gem('fire', 15, 15).gem('ice', 38, 15).gem('ice', 30, 21).gem('ice', 13, 15);
  return b.build('Nhà kho', 86, 'hard');
}

/** 19. 2 tầng · 2 thang máy · 2 cửa · lời giải 9 bước */
function m19(): Level {
  const b = building(2);
  shaftLift(b, 14, 2, 0, 1, ['p1'], true);
  shaftLift(b, 35, 2, 0, 1, ['p3', 'p2']);
  b.pool(32, 17, 2, 'I').pool(8, 23, 2, 'I').pool(4, 17, 3, 'I').plate('p1', 3, 22).plate('p2', 17, 22).plate('p3', 23, 22);
  corridorGate(b, 1, 9, ['p2', 'p1']);
  corridorGate(b, 1, 18, ['p3']);
  b.spawn('dudu', 27, 22).spawn('bubu', 2, 16)
    .door('dudu', 22, 16).door('bubu', 30, 22)
    .gem('fire', 8, 15).gem('fire', 38, 15).gem('ice', 37, 21).gem('ice', 28, 15).gem('ice', 9, 21);
  return b.build('Phòng máy', 86, 'hard');
}

/** 20. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m20(): Level {
  const b = building(2);
  shaftLift(b, 29, 2, 0, 1, ['l1']);
  shaftLift(b, 5, 2, 0, 1, ['p1']);
  dropHole(b, 1, 34, 1);
  b.pool(26, 17, 2, 'L').plate('p1', 17, 16).lever('l1', 14, 22);
  corridorGate(b, 0, 26, ['l1']);
  b.spawn('dudu', 12, 22).spawn('bubu', 22, 22)
    .door('dudu', 11, 16).door('bubu', 21, 16)
    .gem('fire', 37, 15).gem('fire', 1, 15).gem('ice', 1, 15).gem('ice', 37, 15);
  return b.build('Ống khói', 86, 'hard');
}

/** 21. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m21(): Level {
  const b = building(2);
  shaftLift(b, 34, 2, 0, 1, ['p1', 'p2'], true);
  shaftLift(b, 24, 2, 0, 1, ['p1'], true);
  b.pool(3, 23, 2, 'I').pool(11, 23, 2, 'I').plate('p1', 3, 16).plate('p2', 11, 22);
  corridorGate(b, 1, 28, ['p1', 'p2']);
  b.spawn('dudu', 14, 22).spawn('bubu', 8, 22)
    .door('dudu', 17, 16).door('bubu', 11, 16)
    .gem('fire', 38, 15).gem('fire', 2, 15).gem('fire', 33, 21).gem('ice', 38, 15).gem('ice', 1, 15);
  return b.build('Chung cư mini', 86, 'hard');
}

/** 22. 2 tầng · 2 thang máy · 1 cửa · lời giải 9 bước */
function m22(): Level {
  const b = building(2);
  shaftLift(b, 35, 2, 0, 1, ['p1']);
  shaftLift(b, 11, 2, 0, 1, ['p1', 'p2']);
  dropHole(b, 1, 19, 1);
  b.pool(23, 23, 2, 'I').pool(18, 23, 2, 'L').pool(31, 23, 2, 'I').plate('p1', 14, 22).plate('p2', 30, 16).lever('l1', 8, 22);
  corridorGate(b, 1, 27, ['l1']);
  b.spawn('dudu', 5, 22).spawn('bubu', 29, 22)
    .door('dudu', 4, 16).door('bubu', 23, 16)
    .gem('fire', 38, 15).gem('fire', 13, 15).gem('ice', 2, 15).gem('ice', 38, 15);
  return b.build('Thang chở hàng', 86, 'hard');
}

/** 23. 2 tầng · 1 thang máy · 2 cửa · lời giải 10 bước */
function m23(): Level {
  const b = building(2);
  shaftLift(b, 35, 2, 0, 1, ['p1']);
  b.pool(12, 23, 3, 'I').pool(24, 23, 2, 'I').plate('p1', 17, 16);
  corridorGate(b, 0, 31, ['p1']);
  corridorGate(b, 1, 30, ['p1']);
  b.spawn('dudu', 29, 22).spawn('bubu', 28, 16)
    .door('dudu', 13, 16).door('bubu', 19, 22)
    .gem('fire', 2, 15).gem('fire', 38, 15).gem('fire', 20, 15).gem('ice', 2, 21).gem('ice', 38, 21);
  return b.build('Cầu dao tổng', 90, 'hard');
}

/** 24. 3 tầng · 3 thang máy · 1 cửa · lời giải 10 bước */
function m24(): Level {
  const b = building(3);
  shaftLift(b, 15, 2, 0, 1, ['p1'], true);
  shaftLift(b, 8, 2, 1, 2, ['p1']);
  shaftLift(b, 18, 2, 0, 1, ['p1']);
  b.pool(4, 23, 3, 'L').plate('p1', 29, 16);
  corridorGate(b, 1, 24, ['p1'], true);
  b.spawn('dudu', 6, 16).spawn('bubu', 34, 16)
    .door('dudu', 12, 22).door('bubu', 34, 10)
    .gem('fire', 37, 9).gem('fire', 30, 21).gem('fire', 11, 9).gem('ice', 1, 9).gem('ice', 10, 21).gem('ice', 27, 9);
  return b.build('Bàn đạp ngầm', 90, 'hard');
}

/** 25. 2 tầng · 2 thang máy · 1 cửa · lời giải 10 bước */
function m25(): Level {
  const b = building(2);
  shaftLift(b, 35, 2, 0, 1, ['p2']);
  shaftLift(b, 10, 2, 0, 1, ['p1']);
  b.pool(28, 17, 3, 'I').pool(15, 23, 2, 'L').plate('p1', 23, 22).plate('p2', 6, 16);
  corridorGate(b, 1, 18, ['p1']);
  b.spawn('dudu', 29, 22).spawn('bubu', 20, 22)
    .door('dudu', 3, 22).door('bubu', 6, 22)
    .gem('fire', 2, 15).gem('fire', 38, 15).gem('ice', 38, 15).gem('ice', 1, 15).gem('ice', 1, 21);
  return b.build('Ổ khoá ba chiều', 90, 'hard');
}

/** 26. 2 tầng · 1 thang máy · 1 cửa · lời giải 10 bước */
function m26(): Level {
  const b = building(2);
  shaftLift(b, 11, 2, 0, 1, ['l1', 'p1'], true);
  b.pool(22, 17, 3, 'L').pool(34, 17, 2, 'L').pool(2, 17, 2, 'I').plate('p1', 4, 22).lever('l1', 16, 16).lever('l2', 18, 22);
  corridorGate(b, 1, 29, ['l2']);
  b.spawn('dudu', 2, 22).spawn('bubu', 31, 22)
    .door('dudu', 31, 16).door('bubu', 6, 16)
    .gem('fire', 38, 15).gem('fire', 29, 21).gem('fire', 10, 15).gem('ice', 1, 15).gem('ice', 8, 21).gem('ice', 20, 15);
  return b.build('Ván cờ tầng', 90, 'hard');
}

/** 27. 3 tầng · 2 thang máy · 1 cửa · lời giải 10 bước */
function m27(): Level {
  const b = building(3);
  shaftLift(b, 4, 2, 0, 1, ['l1']);
  shaftLift(b, 32, 2, 0, 1, ['p2']);
  dropHole(b, 2, 26, 2);
  dropHole(b, 1, 16, 1);
  b.pool(4, 11, 2, 'I').pool(9, 11, 3, 'I').pool(33, 11, 2, 'L').plate('p1', 33, 10).plate('p2', 8, 16).lever('l1', 23, 22);
  corridorGate(b, 1, 27, ['p1']);
  b.spawn('dudu', 19, 22).spawn('bubu', 16, 22)
    .door('dudu', 17, 10).door('bubu', 21, 10)
    .gem('fire', 38, 9).gem('fire', 2, 15).gem('ice', 1, 9).gem('ice', 38, 15).gem('ice', 29, 9);
  return b.build('Trốn tìm', 90, 'hard');
}

/** 28. 2 tầng · 2 thang máy · 1 cửa · lời giải 10 bước */
function m28(): Level {
  const b = building(2);
  shaftLift(b, 13, 2, 0, 1, ['p1'], true);
  shaftLift(b, 6, 2, 0, 1, ['l1']);
  b.pool(18, 17, 2, 'I').plate('p1', 25, 22).lever('l1', 30, 16);
  corridorGate(b, 1, 24, ['p1']);
  b.spawn('dudu', 34, 22).spawn('bubu', 4, 22)
    .door('dudu', 10, 16).door('bubu', 26, 16)
    .gem('fire', 1, 15).gem('fire', 8, 21).gem('ice', 37, 15).gem('ice', 30, 21);
  return b.build('Kéo co', 90, 'hard');
}

/** 29. 2 tầng · 2 thang máy · 1 cửa · lời giải 10 bước */
function m29(): Level {
  const b = building(2);
  shaftLift(b, 24, 2, 0, 1, ['l1']);
  shaftLift(b, 32, 2, 0, 1, ['p1'], true);
  b.pool(3, 17, 2, 'I').pool(16, 17, 3, 'I').pool(28, 17, 3, 'I').plate('p1', 13, 16).lever('l1', 21, 22).lever('l2', 6, 22);
  corridorGate(b, 0, 28, ['l2']);
  b.spawn('dudu', 11, 22).spawn('bubu', 30, 22)
    .door('dudu', 36, 16).door('bubu', 13, 22)
    .gem('fire', 38, 15).gem('fire', 35, 21).gem('fire', 20, 15).gem('ice', 3, 15).gem('ice', 37, 15);
  return b.build('Đèn xanh đèn đỏ', 90, 'hard');
}

/** 30. 2 tầng · 2 thang máy · 1 cửa · lời giải 10 bước */
function m30(): Level {
  const b = building(2);
  shaftLift(b, 34, 2, 0, 1, ['l1', 'l2']);
  shaftLift(b, 12, 2, 0, 1, ['l2']);
  b.pool(15, 23, 2, 'L').plate('p1', 5, 22).lever('l1', 3, 16).lever('l2', 31, 22);
  corridorGate(b, 1, 31, ['l2', 'p1']);
  b.spawn('dudu', 28, 22).spawn('bubu', 22, 22)
    .door('dudu', 20, 16).door('bubu', 8, 22)
    .gem('fire', 1, 15).gem('fire', 38, 15).gem('ice', 1, 15).gem('ice', 38, 15);
  return b.build('Ngã ba', 90, 'hard');
}

/** 31. 2 tầng · 2 thang máy · 1 cửa · lời giải 10 bước */
function m31(): Level {
  const b = building(2);
  shaftLift(b, 17, 2, 0, 1, ['l1'], true);
  shaftLift(b, 2, 2, 0, 1, ['p1']);
  dropHole(b, 1, 5, 1);
  b.pool(7, 23, 2, 'L').plate('p1', 21, 16).lever('l1', 32, 22).lever('l2', 9, 16);
  corridorGate(b, 0, 10, ['l2']);
  b.spawn('dudu', 25, 22).spawn('bubu', 12, 22)
    .door('dudu', 30, 16).door('bubu', 33, 16)
    .gem('fire', 1, 15).gem('fire', 38, 15).gem('fire', 5, 21).gem('ice', 37, 15).gem('ice', 1, 15);
  return b.build('Con thoi', 90, 'hard');
}

/** 32. 2 tầng · 2 thang máy · 2 cửa · lời giải 10 bước */
function m32(): Level {
  const b = building(2);
  shaftLift(b, 6, 2, 0, 1, ['p2'], true);
  shaftLift(b, 34, 2, 0, 1, ['p1'], true);
  b.pool(2, 23, 3, 'L').pool(21, 23, 2, 'I').plate('p1', 9, 22).plate('p2', 16, 16).lever('l1', 25, 22);
  corridorGate(b, 1, 20, ['p1']);
  corridorGate(b, 1, 23, ['l1']);
  b.spawn('dudu', 27, 22).spawn('bubu', 12, 22)
    .door('dudu', 2, 16).door('bubu', 10, 16)
    .gem('fire', 1, 15).gem('fire', 38, 15).gem('fire', 5, 21).gem('ice', 38, 15).gem('ice', 2, 15);
  return b.build('Bậc thang lửa', 90, 'hard');
}

/** 33. 2 tầng · 2 thang máy · 1 cửa · lời giải 10 bước */
function m33(): Level {
  const b = building(2);
  shaftLift(b, 27, 2, 0, 1, ['p1'], true);
  shaftLift(b, 31, 2, 0, 1, ['l1'], true);
  dropHole(b, 1, 21, 1);
  b.pool(36, 23, 2, 'I').pool(35, 17, 3, 'I').pool(2, 23, 2, 'I').plate('p1', 2, 22).lever('l1', 11, 16).lever('l2', 13, 22);
  corridorGate(b, 1, 7, ['l2']);
  b.spawn('dudu', 6, 22).spawn('bubu', 17, 22)
    .door('dudu', 24, 16).door('bubu', 4, 16)
    .gem('fire', 34, 15).gem('fire', 11, 15).gem('ice', 38, 15).gem('ice', 1, 15);
  return b.build('Hồ băng giữa nhà', 90, 'hard');
}

/** 34. 2 tầng · 2 thang máy · 1 cửa · lời giải 10 bước */
function m34(): Level {
  const b = building(2);
  shaftLift(b, 8, 2, 0, 1, ['p2'], true);
  shaftLift(b, 31, 2, 0, 1, ['p1'], true);
  b.pool(16, 17, 2, 'I').pool(2, 17, 3, 'L').plate('p1', 36, 22).plate('p2', 22, 16).lever('l1', 36, 16);
  corridorGate(b, 0, 25, ['p1', 'l1']);
  b.spawn('dudu', 29, 22).spawn('bubu', 17, 22)
    .door('dudu', 25, 16).door('bubu', 13, 16)
    .gem('fire', 1, 15).gem('fire', 38, 15).gem('fire', 6, 21).gem('ice', 38, 15).gem('ice', 5, 15);
  return b.build('Mái tôn nóng', 90, 'hard');
}

/** 35. 2 tầng · 2 thang máy · 1 cửa · lời giải 11 bước */
function m35(): Level {
  const b = building(2);
  shaftLift(b, 30, 2, 0, 1, ['p1'], true);
  shaftLift(b, 20, 2, 0, 1, ['l1'], true);
  dropHole(b, 1, 13, 1);
  b.pool(5, 17, 3, 'L').pool(25, 23, 2, 'L').plate('p1', 15, 16).lever('l1', 9, 22).lever('l2', 37, 22);
  corridorGate(b, 0, 15, ['l2', 'l1']);
  b.spawn('dudu', 13, 22).spawn('bubu', 18, 22)
    .door('dudu', 25, 16).door('bubu', 33, 16)
    .gem('fire', 36, 15).gem('fire', 1, 15).gem('ice', 37, 15).gem('ice', 9, 15);
  return b.build('Tầng lửng', 94, 'hard');
}

/** 36. 3 tầng · 2 thang máy · 1 cửa · lời giải 11 bước */
function m36(): Level {
  const b = building(3);
  shaftLift(b, 22, 2, 0, 1, ['p1', 'l2']);
  shaftLift(b, 28, 2, 1, 2, ['p2', 'p1'], true);
  dropHole(b, 1, 12, 2);
  dropHole(b, 2, 23, 1);
  b.pool(28, 23, 3, 'L').pool(4, 23, 3, 'L').pool(7, 11, 3, 'L').plate('p1', 33, 22).plate('p2', 17, 10).lever('l1', 9, 16).lever('l2', 37, 16);
  corridorGate(b, 0, 12, ['l1']);
  b.spawn('dudu', 2, 22).spawn('bubu', 25, 22)
    .door('dudu', 31, 10).door('bubu', 36, 10)
    .gem('fire', 37, 9).gem('fire', 36, 21).gem('fire', 2, 9).gem('ice', 12, 9).gem('ice', 37, 15).gem('ice', 1, 15);
  return b.build('Hầm ngục', 94, 'hard');
}

/** 37. 2 tầng · 1 thang máy · 1 cửa · lời giải 11 bước */
function m37(): Level {
  const b = building(2);
  shaftLift(b, 9, 2, 0, 1, ['l2', 'p1']);
  dropHole(b, 1, 18, 1);
  b.pool(28, 23, 3, 'L').pool(5, 23, 3, 'I').plate('p1', 12, 16).lever('l1', 34, 22).lever('l2', 16, 22);
  corridorGate(b, 0, 21, ['l1']);
  b.spawn('dudu', 36, 22).spawn('bubu', 25, 22)
    .door('dudu', 22, 16).door('bubu', 25, 16)
    .gem('fire', 1, 15).gem('fire', 27, 15).gem('fire', 11, 21).gem('ice', 1, 15).gem('ice', 37, 15);
  return b.build('Thang cuốn', 94, 'hard');
}

/** 38. 2 tầng · 2 thang máy · 2 cửa · lời giải 11 bước */
function m38(): Level {
  const b = building(2);
  shaftLift(b, 32, 2, 0, 1, ['p1']);
  shaftLift(b, 14, 2, 0, 1, ['l2']);
  b.pool(10, 17, 3, 'I').pool(18, 23, 3, 'I').pool(3, 23, 3, 'I').plate('p1', 29, 16).lever('l1', 9, 22).lever('l2', 37, 22);
  corridorGate(b, 0, 23, ['l2', 'l1']);
  corridorGate(b, 1, 26, ['l1']);
  b.spawn('dudu', 30, 22).spawn('bubu', 35, 22)
    .door('dudu', 36, 16).door('bubu', 21, 16)
    .gem('fire', 13, 15).gem('fire', 38, 15).gem('fire', 7, 21).gem('ice', 1, 15).gem('ice', 27, 15);
  return b.build('Nút đỏ nút xanh', 94, 'hard');
}

/** 39. 2 tầng · 2 thang máy · 2 cửa · lời giải 12 bước */
function m39(): Level {
  const b = building(2);
  shaftLift(b, 14, 2, 0, 1, ['l2'], true);
  shaftLift(b, 33, 2, 0, 1, ['p1']);
  b.pool(26, 17, 2, 'I').plate('p1', 9, 16).lever('l1', 3, 16).lever('l2', 8, 22);
  corridorGate(b, 0, 29, ['l1']);
  corridorGate(b, 1, 21, ['p1']);
  b.spawn('dudu', 17, 16).spawn('bubu', 12, 22)
    .door('dudu', 30, 16).door('bubu', 24, 22)
    .gem('fire', 37, 21).gem('fire', 1, 21).gem('ice', 38, 15).gem('ice', 1, 15).gem('ice', 32, 21);
  return b.build('Cửa xoay', 98, 'hard');
}

/** 40. 3 tầng · 3 thang máy · 2 cửa · lời giải 12 bước */
function m40(): Level {
  const b = building(3);
  shaftLift(b, 6, 2, 0, 1, ['l1'], true);
  shaftLift(b, 17, 2, 1, 2, ['p1'], true);
  shaftLift(b, 30, 2, 1, 2, ['l1']);
  dropHole(b, 1, 33, 2);
  b.pool(12, 11, 3, 'I').pool(9, 17, 3, 'I').plate('p1', 6, 10).lever('l1', 2, 22);
  corridorGate(b, 2, 23, ['l1', 'p1']);
  corridorGate(b, 0, 26, ['p1'], true);
  b.spawn('dudu', 2, 10).spawn('bubu', 21, 16)
    .door('dudu', 14, 22).door('bubu', 14, 16)
    .gem('fire', 38, 21).gem('fire', 2, 21).gem('fire', 21, 15).gem('ice', 2, 21).gem('ice', 2, 9);
  return b.build('Bẫy chuột', 98, 'hard');
}

/** 41. 2 tầng · 2 thang máy · 1 cửa · lời giải 12 bước */
function m41(): Level {
  const b = building(2);
  shaftLift(b, 16, 2, 0, 1, ['p1'], true);
  shaftLift(b, 25, 2, 0, 1, ['p2'], true);
  dropHole(b, 1, 33, 1);
  b.pool(6, 17, 3, 'I').pool(5, 23, 2, 'L').plate('p1', 3, 16).plate('p2', 5, 22);
  corridorGate(b, 1, 20, ['p1', 'p2']);
  b.spawn('dudu', 29, 22).spawn('bubu', 10, 22)
    .door('dudu', 29, 16).door('bubu', 10, 16)
    .gem('fire', 9, 15).gem('fire', 38, 15).gem('ice', 38, 15).gem('ice', 1, 15).gem('ice', 32, 21);
  return b.build('Lối thoát hiểm', 98, 'hard');
}

/** 42. 2 tầng · 1 thang máy · 1 cửa · lời giải 12 bước */
function m42(): Level {
  const b = building(2);
  shaftLift(b, 25, 2, 0, 1, ['l1', 'p1']);
  dropHole(b, 1, 12, 2);
  b.pool(5, 17, 2, 'L').plate('p1', 29, 16).lever('l1', 36, 22);
  corridorGate(b, 0, 11, ['l1']);
  b.spawn('dudu', 33, 22).spawn('bubu', 5, 22)
    .door('dudu', 33, 16).door('bubu', 18, 16)
    .gem('fire', 14, 15).gem('fire', 1, 21).gem('fire', 37, 15).gem('ice', 38, 15).gem('ice', 30, 21);
  return b.build('Giờ cao điểm', 98, 'hard');
}

/** 43. 2 tầng · 2 thang máy · 1 cửa · lời giải 13 bước */
function m43(): Level {
  const b = building(2);
  shaftLift(b, 32, 2, 0, 1, ['p2'], true);
  shaftLift(b, 14, 2, 0, 1, ['l1', 'p1']);
  dropHole(b, 1, 29, 1);
  b.pool(2, 23, 3, 'I').pool(26, 17, 2, 'I').pool(20, 17, 3, 'I').pool(6, 23, 2, 'L').plate('p1', 36, 22).plate('p2', 6, 22).lever('l1', 10, 16);
  corridorGate(b, 0, 20, ['p1']);
  b.spawn('dudu', 30, 22).spawn('bubu', 23, 22)
    .door('dudu', 6, 16).door('bubu', 2, 16)
    .gem('fire', 1, 15).gem('fire', 7, 21).gem('fire', 18, 15).gem('ice', 1, 15).gem('ice', 38, 15);
  return b.build('Nhường đường', 102, 'hard');
}

/** 44. 2 tầng · 2 thang máy · 2 cửa · lời giải 13 bước */
function m44(): Level {
  const b = building(2);
  shaftLift(b, 35, 2, 0, 1, ['p1']);
  shaftLift(b, 3, 2, 0, 1, ['l1']);
  dropHole(b, 1, 29, 2);
  b.pool(9, 23, 2, 'I').plate('p1', 22, 16).lever('l1', 26, 16);
  corridorGate(b, 0, 27, ['l1']);
  corridorGate(b, 0, 20, ['p1']);
  b.spawn('dudu', 13, 16).spawn('bubu', 29, 22)
    .door('dudu', 32, 16).door('bubu', 17, 22)
    .gem('fire', 38, 21).gem('fire', 2, 21).gem('fire', 34, 15).gem('ice', 1, 15).gem('ice', 37, 15).gem('ice', 6, 21);
  return b.build('Song kiếm hợp bích', 102, 'hard');
}

/** 45. 2 tầng · 2 thang máy · 2 cửa · lời giải 14 bước */
function m45(): Level {
  const b = building(2);
  shaftLift(b, 35, 2, 0, 1, ['p2'], true);
  shaftLift(b, 12, 2, 0, 1, ['l1', 'p1']);
  dropHole(b, 1, 3, 2);
  b.pool(6, 17, 3, 'L').pool(15, 23, 2, 'I').plate('p1', 28, 22).plate('p2', 24, 16).lever('l1', 32, 16);
  corridorGate(b, 1, 29, ['l1', 'p2']);
  corridorGate(b, 1, 19, ['p1']);
  b.spawn('dudu', 4, 22).spawn('bubu', 18, 22)
    .door('dudu', 21, 16).door('bubu', 16, 16)
    .gem('fire', 38, 15).gem('fire', 31, 21).gem('fire', 10, 15).gem('ice', 38, 15).gem('ice', 9, 15);
  return b.build('Tiếp sức', 106, 'hard');
}

/** 46. 2 tầng · 2 thang máy · 2 cửa · lời giải 15 bước */
function m46(): Level {
  const b = building(2);
  shaftLift(b, 17, 2, 0, 1, ['p2']);
  shaftLift(b, 35, 2, 0, 1, ['p3']);
  dropHole(b, 1, 32, 1);
  b.pool(2, 23, 2, 'I').pool(25, 23, 3, 'I').plate('p1', 6, 16).plate('p2', 31, 22).plate('p3', 10, 16).lever('l1', 26, 16);
  corridorGate(b, 1, 14, ['l1'], true);
  corridorGate(b, 1, 29, ['l1', 'p1']);
  b.spawn('dudu', 15, 22).spawn('bubu', 20, 22)
    .door('dudu', 21, 16).door('bubu', 2, 16)
    .gem('fire', 38, 15).gem('fire', 1, 15).gem('fire', 19, 15).gem('ice', 38, 15).gem('ice', 2, 15);
  return b.build('Mở đường', 110, 'hard');
}

/** 47. 2 tầng · 2 thang máy · 1 cửa · lời giải 15 bước */
function m47(): Level {
  const b = building(2);
  shaftLift(b, 19, 2, 0, 1, ['l2'], true);
  shaftLift(b, 9, 2, 0, 1, ['l2', 'l1']);
  b.pool(35, 17, 2, 'L').pool(34, 23, 3, 'L').pool(3, 23, 2, 'I').pool(5, 17, 2, 'I').plate('p1', 5, 16).lever('l1', 28, 16).lever('l2', 30, 22);
  corridorGate(b, 0, 16, ['p1']);
  b.spawn('dudu', 7, 22).spawn('bubu', 27, 22)
    .door('dudu', 16, 16).door('bubu', 12, 16)
    .gem('fire', 37, 15).gem('fire', 14, 15).gem('ice', 1, 15).gem('ice', 34, 15);
  return b.build('Vòng vèo', 110, 'hard');
}

/** 48. 2 tầng · 1 thang máy · 2 cửa · lời giải 15 bước */
function m48(): Level {
  const b = building(2);
  shaftLift(b, 25, 2, 0, 1, ['p1', 'l1']);
  dropHole(b, 1, 30, 2);
  b.pool(34, 23, 3, 'I').pool(4, 17, 2, 'L').plate('p1', 4, 16).lever('l1', 16, 22).lever('l2', 2, 22);
  corridorGate(b, 0, 10, ['l2']);
  corridorGate(b, 1, 19, ['l1', 'l2'], true);
  b.spawn('dudu', 20, 22).spawn('bubu', 5, 22)
    .door('dudu', 11, 16).door('bubu', 21, 16)
    .gem('fire', 1, 15).gem('fire', 29, 15).gem('fire', 2, 21).gem('ice', 27, 15).gem('ice', 36, 21);
  return b.build('Ga tàu điện', 110, 'hard');
}

/** 49. 2 tầng · 2 thang máy · 1 cửa · lời giải 16 bước */
function m49(): Level {
  const b = building(2);
  shaftLift(b, 11, 2, 0, 1, ['p2']);
  shaftLift(b, 25, 2, 0, 1, ['p1']);
  dropHole(b, 1, 17, 1);
  b.pool(6, 17, 3, 'I').plate('p1', 21, 16).plate('p2', 14, 22).plate('p3', 29, 22).lever('l1', 34, 16);
  corridorGate(b, 1, 31, ['l1', 'p3']);
  b.spawn('dudu', 22, 22).spawn('bubu', 9, 22)
    .door('dudu', 14, 16).door('bubu', 36, 16)
    .gem('fire', 38, 15).gem('fire', 9, 15).gem('fire', 3, 21).gem('ice', 38, 15).gem('ice', 1, 15);
  return b.build('Lâu đài cát', 114, 'hard');
}

/** 50. 3 tầng · 3 thang máy · 1 cửa · lời giải 17 bước */
function m50(): Level {
  const b = building(3);
  shaftLift(b, 15, 2, 0, 1, ['p2', 'l1'], true);
  shaftLift(b, 29, 2, 1, 2, ['l1', 'p1']);
  shaftLift(b, 10, 2, 1, 2, ['p1']);
  dropHole(b, 1, 25, 1);
  b.pool(20, 17, 3, 'I').pool(29, 23, 2, 'I').plate('p1', 29, 22).plate('p2', 12, 22).lever('l1', 36, 16).lever('l2', 2, 22);
  corridorGate(b, 0, 26, ['l2']);
  b.spawn('dudu', 22, 22).spawn('bubu', 35, 10)
    .door('dudu', 14, 10).door('bubu', 7, 16)
    .gem('fire', 1, 9).gem('fire', 38, 9).gem('ice', 1, 21).gem('ice', 36, 21).gem('ice', 17, 15);
  return b.build('Tầng thượng', 118, 'hard');
}

export const HARD_PLUS: Level[] = [
  m01(), m02(), m03(), m04(), m05(), m06(), m07(), m08(), m09(), m10(),
  m11(), m12(), m13(), m14(), m15(), m16(), m17(), m18(), m19(), m20(),
  m21(), m22(), m23(), m24(), m25(), m26(), m27(), m28(), m29(), m30(),
  m31(), m32(), m33(), m34(), m35(), m36(), m37(), m38(), m39(), m40(),
  m41(), m42(), m43(), m44(), m45(), m46(), m47(), m48(), m49(), m50(),
];
