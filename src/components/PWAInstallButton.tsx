import React, { useState } from 'react';
import { Download, CheckCircle2, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { downloadAndroidProjectZip } from '../utils/downloadZip';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [downloadingZip, setDownloadingZip] = useState(false);

  if (isInstalled) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 whitespace-nowrap shrink-0">
        <CheckCircle2 className="h-4 w-4" />
        التطبيق مثبّت
      </span>
    );
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuideModal(true);
    }
  };

  const handleDownloadZip = async () => {
    setDownloadingZip(true);
    const ok = await downloadAndroidProjectZip();
    setDownloadingZip(false);
    if (!ok) {
      window.open('/kitchen-fever-android-project.zip', '_blank', 'noopener');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 font-bold text-[#1A120E] shadow-md transition hover:bg-amber-400 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-sm'
        }`}
      >
        <Download className="h-4 w-4" />
        <span>{isInstallable ? 'تثبيت ولعب أوفلاين' : 'تنزيل التطبيق'}</span>
      </button>

      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl border border-amber-500/30 bg-[#251A14] p-6 text-[#FAF5EE] shadow-2xl">
            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="absolute left-4 top-4 rounded-lg p-1.5 text-stone-400 hover:bg-white/10 hover:text-white cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/20 text-amber-400">
                <Smartphone className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  تنزيل لعبة حمى المطبخ على جهازك
                </h3>
                <p className="text-xs text-stone-300">
                  جاهزة للعب بدون إنترنت بعد التثبيت
                </p>
              </div>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 rounded-xl bg-black/30 p-4 text-sm text-stone-200">
                <li>1. اضغط على زر <strong>المشاركة (Share)</strong> في شريط متصفح Safari.</li>
                <li>2. مرّر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.</li>
                <li>3. اضغط <strong>إضافة</strong> وستعمل اللعبة كتطبيق مستقل بدون إنترنت.</li>
              </ol>
            ) : (
              <ol className="space-y-2.5 rounded-xl bg-black/30 p-4 text-sm text-stone-200">
                <li>1. افتح قائمة المتصفح (أو أيقونة التثبيت في شريط العنوان أعلى المتصفح).</li>
                <li>2. اختر <strong>تثبيت التطبيق / Install حمى المطبخ</strong> (أو Add to Home Screen على أندرويد).</li>
                <li>3. يتم حفظ جميع مراحل ومطاعم اللعبة تلقائياً لتعمل فوراً حتى بدون اتصال بالإنترنت.</li>
              </ol>
            )}

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={downloadingZip}
                onClick={handleDownloadZip}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 py-2.5 text-sm font-bold text-amber-200 hover:bg-amber-500/25 cursor-pointer disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                <span>
                  {downloadingZip
                    ? 'جاري تجهيز التحميل...'
                    : 'تحميل ملفات المشروع لبناء APK (ZIP)'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="w-full rounded-xl bg-amber-500 py-2.5 font-bold text-[#1A120E] hover:bg-amber-400 cursor-pointer"
              >
                حسناً، فهمت
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
