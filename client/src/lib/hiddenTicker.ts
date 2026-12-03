// Khi tab / cửa sổ bị ẩn (chuyển tab, cửa sổ bị che), trình duyệt dừng requestAnimationFrame
// và làm chậm setInterval còn 1 lần/giây. Đồng hồ chạy trong Web Worker thì không bị dừng,
// nên dùng nó để nhân vật vẫn được mô phỏng (rơi, đi theo thang máy) và vẫn gửi vị trí cho người kia.

const TICK_MS = 33;

function startWorker(onTick: () => void): (() => void) | null {
  try {
    const src = `setInterval(() => postMessage(0), ${TICK_MS});`;
    const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
    const worker = new Worker(url);
    URL.revokeObjectURL(url);
    worker.onmessage = onTick;
    return () => worker.terminate();
  } catch {
    return null; // trình duyệt chặn Worker → dùng setInterval (chậm hơn nhưng vẫn chạy)
  }
}

/** Gọi `tick` đều đặn, chỉ trong lúc trang đang bị ẩn. Trả về hàm dừng. */
export function whileHidden(tick: () => void): () => void {
  const onTick = () => {
    if (document.hidden) tick();
  };
  const stopWorker = startWorker(onTick);
  if (stopWorker) return stopWorker;
  const id = setInterval(onTick, TICK_MS);
  return () => clearInterval(id);
}
