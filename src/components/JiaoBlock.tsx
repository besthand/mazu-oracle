import { motion } from 'motion/react';

interface JiaoBlockProps {
  side: 'flat' | 'round';
  tumbling: boolean;
}

export function JiaoBlock({ side, tumbling }: JiaoBlockProps) {
  return (
    <motion.div
      animate={
        tumbling
          ? {
              rotateX: [0, 360, 720],
              rotateY: [0, 360, 720],
              y: [0, -120, 0],
            }
          : {}
      }
      transition={{ duration: 0.8, ease: "easeInOut" }}
      className={`relative w-14 h-28 rounded-full flex items-center justify-center shadow-2xl ${
        side === 'flat'
          ? 'bg-[#dc2626] border-4 border-[#991b1b]' // Flat side: bright red, thick border
          : 'bg-[#7f1d1d] border-2 border-[#450a0a] shadow-inner' // Round side: dark red, inner shadow
      }`}
    >
      {/* Add a slight highlight for the round side to make it look 3D and curved */}
      {side === 'round' && (
        <div className="absolute top-3 right-2 w-3 h-12 bg-white/10 rounded-full blur-[2px]"></div>
      )}
      
      {/* Subtle texture/text indicator */}
      <span className="text-white/30 text-xs font-bold drop-shadow-sm">
        {side === 'flat' ? '平' : '凸'}
      </span>
    </motion.div>
  );
}
